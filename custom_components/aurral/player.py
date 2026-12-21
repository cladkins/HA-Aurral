"""Live player channel over Aurral's websocket.

Aurral does not document this channel. Every message is validated before use,
and anything unexpected is dropped, so a changed server degrades to "no live
player" and never to bad state. The websocket needs a session token: an API
key is refused by design.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
import logging
import random
import time
from typing import Any
from urllib.parse import quote
import uuid

import aiohttp

from .api import AurralAuthError, AurralClient, AurralError, redact
from .const import DEVICE_NAME, PLAYER_CONNECT_CHANNEL, PLAYER_CONNECT_VERSION

_LOGGER = logging.getLogger(__name__)

SUBSCRIPTIONS = [PLAYER_CONNECT_CHANNEL, "play-queue", "library"]
COMMAND_TIMEOUT = 8.0
BACKOFF_START = 1.0
BACKOFF_MAX = 60.0
STABLE_AFTER = 30.0
MAX_MESSAGE_BYTES = 2 * 1024 * 1024
MAX_QUEUE = 1000
UNAUTHORIZED_CLOSE_CODES = {4401, 4403}


class PlayerError(AurralError):
    """A player command did not go through."""


def _text(value: Any, limit: int = 1000) -> str | None:
    return value[:limit] if isinstance(value, str) and value else None


def _number(value: Any, low: float = 0.0, high: float = 1e9) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    number = float(value)
    return number if low <= number <= high else None


def _library_id(value: Any) -> int | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, int) and value > 0:
        return value
    if isinstance(value, str) and value.isdigit() and len(value) <= 12:
        return int(value)
    return None


@dataclass(frozen=True)
class Track:
    """One queue entry as a player reports it."""

    entry_id: str
    track_id: str
    title: str
    artist: str
    album: str
    artwork: str | None
    duration: float | None
    album_id: int | None
    library_track_id: int | None
    is_preview: bool

    @classmethod
    def parse(cls, raw: Any) -> Track | None:
        if not isinstance(raw, dict):
            return None
        entry_id, track_id = _text(raw.get("entryId"), 128), _text(raw.get("id"), 128)
        if entry_id is None or track_id is None:
            return None
        duration_ms = _number(raw.get("durationMs"))
        return cls(
            entry_id=entry_id,
            track_id=track_id,
            title=_text(raw.get("title"), 300) or "",
            artist=_text(raw.get("artist"), 300) or "",
            album=_text(raw.get("album"), 300) or "",
            artwork=_text(raw.get("artwork")),
            duration=duration_ms / 1000 if duration_ms else None,
            album_id=_library_id(raw.get("libraryAlbumId")),
            library_track_id=_library_id(raw.get("libraryTrackId")),
            is_preview=raw.get("isPreview") is True,
        )


@dataclass(frozen=True)
class PlayerState:
    """A validated snapshot of one player."""

    track: Track | None
    is_playing: bool
    position: float
    duration: float
    volume: float
    muted: bool
    can_set_volume: bool
    shuffle: bool
    repeat: str
    queue: tuple[Track, ...]
    received_at: float
    revision: int = 0
    order: tuple[int, ...] = ()
    current_index: int = -1
    window_start: int = 0

    @property
    def play_order(self) -> tuple[Track, ...]:
        """The queue window in the order it plays. Empty when the order is unknown."""
        return tuple(self.queue[i] for i in self.order)

    @classmethod
    def parse(cls, raw: Any, previous: PlayerState | None, now: float) -> PlayerState | None:
        if not isinstance(raw, dict):
            return None
        flags = [raw.get(key) for key in ("isPlaying", "muted", "canSetVolume", "isShuffleEnabled")]
        position, duration = _number(raw.get("position")), _number(raw.get("duration"))
        volume = _number(raw.get("volume"), 0.0, 1.0)
        repeat = raw.get("repeatMode")
        if (
            not all(isinstance(flag, bool) for flag in flags)
            or position is None
            or duration is None
            or volume is None
            or repeat not in ("off", "all", "one")
        ):
            return None
        current = raw.get("currentTrack")
        track = Track.parse(current)
        if current is not None and track is None:
            return None
        revision, current_index = raw.get("revision"), raw.get("currentIndex")
        window_start = raw.get("windowStart", previous.window_start if previous else 0)
        if not all(
            isinstance(value, int) and not isinstance(value, bool)
            for value in (revision, current_index, window_start)
        ) or revision < 0 or current_index < -1 or window_start < 0:
            return None
        queue = previous.queue if previous else ()
        order = previous.order if previous else ()
        if raw.get("queueIncluded") is True:
            entries = raw.get("queue")
            if not isinstance(entries, list) or len(entries) > MAX_QUEUE:
                return None
            parsed = [Track.parse(item) for item in entries]
            queue = tuple(item for item in parsed if item is not None)
            raw_order = raw.get("playbackOrder")
            # The play order indexes the queue. Trust it only when every entry parsed
            # and every index is in range. Otherwise there is no reliable order.
            order = ()
            if (
                len(queue) == len(parsed)
                and isinstance(raw_order, list)
                and len(raw_order) <= MAX_QUEUE
                and all(
                    isinstance(i, int) and not isinstance(i, bool) and 0 <= i < len(queue)
                    for i in raw_order
                )
            ):
                order = tuple(raw_order)
        return cls(
            track=track,
            is_playing=flags[0],
            position=position,
            duration=duration,
            volume=volume,
            muted=flags[1],
            can_set_volume=flags[2],
            shuffle=flags[3],
            repeat=repeat,
            queue=queue,
            received_at=now,
            revision=revision,
            order=order,
            current_index=current_index,
            window_start=window_start,
        )


@dataclass(frozen=True)
class Device:
    """Another player signed in to the same Aurral account."""

    client_id: str
    name: str
    is_playing: bool
    has_queue: bool

    @classmethod
    def parse(cls, raw: Any) -> Device | None:
        if not isinstance(raw, dict):
            return None
        client_id, name = _text(raw.get("clientId"), 128), _text(raw.get("name"), 120)
        if client_id is None or name is None:
            return None
        return cls(client_id, name, raw.get("isPlaying") is True, raw.get("hasQueue") is True)


@dataclass
class PlayerConnection:
    """Keeps one websocket open and tracks the player it follows."""

    client: AurralClient
    session: aiohttp.ClientSession
    username: str
    password: str
    on_update: Callable[[], None]
    on_auth_failed: Callable[[], None]
    on_server_event: Callable[[str], None] = lambda _type: None

    connected: bool = field(default=False, init=False)
    devices: tuple[Device, ...] = field(default=(), init=False)
    state: PlayerState | None = field(default=None, init=False)
    preferred_device: str | None = field(default=None, init=False)
    last_error: str | None = field(default=None, init=False)
    dropped_messages: int = field(default=0, init=False)

    _token: str | None = field(default=None, init=False, repr=False)
    _ws: aiohttp.ClientWebSocketResponse | None = field(default=None, init=False, repr=False)
    _self_id: str | None = field(default=None, init=False)
    _target_id: str | None = field(default=None, init=False)
    _pending: dict[str, asyncio.Future[dict[str, Any]]] = field(default_factory=dict, init=False)
    _writer_id: str = field(default_factory=lambda: f"ha-{uuid.uuid4().hex}", init=False)

    @property
    def target(self) -> Device | None:
        return next((d for d in self.devices if d.client_id == self._target_id), None)

    async def run(self) -> None:
        """Connect, follow the player, and reconnect with backoff until cancelled."""
        delay = BACKOFF_START
        try:
            while True:
                started = time.monotonic()
                try:
                    await self._connect_once()
                except AurralAuthError:
                    self.last_error = "auth"
                    self._reset()
                    self.on_auth_failed()
                    return
                except (AurralError, aiohttp.ClientError, asyncio.TimeoutError, OSError) as err:
                    self.last_error = type(err).__name__
                    _LOGGER.debug(
                        "Aurral player channel dropped: %s",
                        redact(err, self._token, self.password),
                    )
                self._reset()
                if time.monotonic() - started > STABLE_AFTER:
                    delay = BACKOFF_START
                await asyncio.sleep(delay + random.uniform(0, delay / 4))
                delay = min(delay * 2, BACKOFF_MAX)
        finally:
            self._reset()
            await self._sign_out()

    async def _sign_out(self) -> None:
        token, self._token = self._token, None
        if not token:
            return
        try:
            await asyncio.shield(self.client.logout(token))
        except (AurralError, asyncio.CancelledError):
            pass

    def _reset(self) -> None:
        was_connected = self.connected
        self.connected = False
        self._ws = None
        self._self_id = self._target_id = None
        self.devices = ()
        self.state = None
        for future in self._pending.values():
            if not future.done():
                future.set_exception(PlayerError("disconnected"))
        self._pending.clear()
        if was_connected:
            self.on_update()

    async def _connect_once(self) -> None:
        if self._token is None:
            self._token = await self.client.login(self.username, self.password)
        url = f"{self.client.websocket_url}?token={quote(self._token, safe='')}"
        async with self.session.ws_connect(
            url, heartbeat=30, max_msg_size=MAX_MESSAGE_BYTES, timeout=aiohttp.ClientWSTimeout(ws_close=10)
        ) as ws:
            self._ws = ws
            await ws.send_json({"type": "subscribe", "channels": SUBSCRIPTIONS})
            await ws.send_json(
                {
                    "type": "player_hello",
                    "version": PLAYER_CONNECT_VERSION,
                    "writerId": self._writer_id,
                    "name": DEVICE_NAME,
                    "kind": "web",
                    "canSetVolume": False,
                    "outputLabel": None,
                }
            )
            async for message in ws:
                if message.type is not aiohttp.WSMsgType.TEXT:
                    continue
                try:
                    payload = message.json()
                except ValueError:
                    self.dropped_messages += 1
                    continue
                if isinstance(payload, dict):
                    await self._handle(payload)
            if ws.close_code in UNAUTHORIZED_CLOSE_CODES:
                # The session ended. Sign in again on the next attempt.
                self._token = None

    async def _handle(self, msg: dict[str, Any]) -> None:
        kind = msg.get("type")
        if kind == "connected":
            self.connected = True
            self.last_error = None
            self.on_update()
        elif kind == "player_roster":
            await self._handle_roster(msg)
        elif kind == "player_state":
            if msg.get("fromClientId") != self._target_id:
                return
            state = PlayerState.parse(msg.get("state"), self.state, time.time())
            if state is None:
                self.dropped_messages += 1
                return
            self.state = state
            self.on_update()
        elif kind == "player_command_result":
            future = self._pending.pop(str(msg.get("requestId")), None)
            if future and not future.done():
                future.set_result(msg)
        elif kind == "player_detached":
            if msg.get("targetClientId") == self._target_id:
                self._target_id = None
                self.state = None
                self.on_update()
        elif kind in ("play_queue_changed", "library_downloads_changed", "library_scan_completed"):
            self.on_server_event(kind)

    async def _handle_roster(self, msg: dict[str, Any]) -> None:
        self_id, raw = _text(msg.get("selfClientId"), 128), msg.get("devices")
        if self_id is None or not isinstance(raw, list):
            self.dropped_messages += 1
            return
        self._self_id = self_id
        parsed = (Device.parse(item) for item in raw[:50])
        self.devices = tuple(d for d in parsed if d is not None and d.client_id != self_id)
        await self._choose_target()
        self.on_update()

    async def _choose_target(self) -> None:
        current = self.target
        pinned = next((d for d in self.devices if d.name == self.preferred_device), None)
        if pinned is not None:
            choice = pinned
        elif current is not None and (current.is_playing or not any(d.is_playing for d in self.devices)):
            choice = current
        else:
            ranked = sorted(self.devices, key=lambda d: (not d.is_playing, not d.has_queue))
            choice = ranked[0] if ranked else None
        new_id = choice.client_id if choice else None
        if new_id == self._target_id:
            return
        self._target_id = new_id
        self.state = None
        if self._ws is not None and not self._ws.closed:
            await self._ws.send_json({"type": "player_attach", "targetClientId": new_id})

    async def select_device(self, name: str) -> None:
        """Follow the named device from now on."""
        if not any(d.name == name for d in self.devices):
            raise PlayerError("unknown_device")
        self.preferred_device = name
        await self._choose_target()
        self.on_update()

    async def command(self, command: dict[str, Any]) -> dict[str, Any]:
        """Send one command to the followed player and wait for its answer."""
        ws, target = self._ws, self._target_id
        if ws is None or ws.closed or not self.connected:
            raise PlayerError("not_connected")
        if target is None:
            raise PlayerError("no_player")
        request_id = uuid.uuid4().hex
        future: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._pending[request_id] = future
        try:
            await ws.send_json(
                {
                    "type": "player_command",
                    "requestId": request_id,
                    "targetClientId": target,
                    "command": command,
                }
            )
            async with asyncio.timeout(COMMAND_TIMEOUT):
                result = await future
        except (asyncio.TimeoutError, aiohttp.ClientError, ConnectionError) as err:
            raise PlayerError("timeout") from err
        finally:
            self._pending.pop(request_id, None)
        if result.get("ok") is not True:
            raise PlayerError(_text(result.get("error"), 200) or "refused")
        return result
