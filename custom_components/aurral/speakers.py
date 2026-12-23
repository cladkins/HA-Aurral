"""Play an Aurral queue on a Home Assistant media player.

Home Assistant speakers play one URL at a time, so this module owns the queue:
it hands the speaker one signed stream URL per track, watches the speaker's
state, and starts the next track when one ends. It also keeps Aurral's saved
play queue and listening history in step.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import timedelta
import logging
import random
import time
from typing import Any
from urllib.parse import quote, urlencode

from homeassistant.components.http.auth import async_sign_path
from homeassistant.components.media_player import (
    ATTR_MEDIA_CONTENT_ID,
    ATTR_MEDIA_CONTENT_TYPE,
    ATTR_MEDIA_ENQUEUE,
    ATTR_MEDIA_EXTRA,
    DOMAIN as MEDIA_PLAYER_DOMAIN,
    MediaPlayerEnqueue,
    MediaPlayerEntityFeature,
    MediaType,
)
from homeassistant.const import ATTR_ENTITY_ID, ATTR_SUPPORTED_FEATURES, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, State, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.helpers.network import NoURLAvailableError, get_url

from .api import STREAM_FORMATS, AurralClient, AurralError, InvalidInput, library_stream_path, validate_library_id
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

URL_LIFETIME = timedelta(hours=12)
END_MARGIN_SECONDS = 8.0
# A saved position this close to the start is not worth a seek.
RESUME_MIN_SECONDS = 5
# Moving to another speaker this early in a song starts the song over.
TRANSFER_MIN_SECONDS = 2
# Some speakers never report the end of a song. They stay "playing" and loop the
# song or carry on with a queue of their own. Three checks catch that.
# One: near the end, the speaker reports a position back at the start.
RESTART_WINDOW_SECONDS = 5
RESTART_POSITION_SECONDS = 5
# Two: near the end, a speaker that named our stream as what it plays names
# something else. Music Assistant does this when its own autoplay picks a song.
STREAM_MARK = "/api/aurral/stream"
# Three, as a last resort: the song has run this long past its length.
OVERRUN_SECONDS = 10
# A radio queue asks for more songs when this few are left, counting the current one.
RADIO_REFILL_AT = 3
START_GRACE_SECONDS = 6.0
PLAY_COUNTS_AFTER = 0.5
MAX_QUEUE = 1000
ENDED_STATES = {"idle", "off", "standby", "paused"}


@dataclass(frozen=True)
class QueueTrack:
    """One track in the speaker queue: a library track or a playlist track.

    A library track has album_id and track_id. A playlist track that is not in
    the library has job_id, and admin says which key its audio needs.
    """

    album_id: int | None
    track_id: int | None
    title: str
    artist: str
    album: str
    duration: float | None
    job_id: str | None = None
    admin: bool = False

    @property
    def in_library(self) -> bool:
        return self.album_id is not None and self.track_id is not None

    @property
    def stream_path(self) -> str | None:
        """The Aurral stream path, without /api. None for a track only the admin key can read."""
        if self.in_library:
            return library_stream_path(self.album_id, self.track_id)
        if self.job_id is not None and not self.admin:
            return f"/playlists/stream/{quote(self.job_id, safe='')}"
        return None

    @property
    def artwork(self) -> str | None:
        return f"/library/albums/{self.album_id}/cover" if self.album_id is not None else None

    @classmethod
    def from_saved(cls, raw: Any) -> QueueTrack | None:
        """Build a track from an entry of Aurral's saved play queue."""
        if not isinstance(raw, dict):
            return None
        try:
            album_id = validate_library_id(raw.get("libraryAlbumId"))
            track_id = validate_library_id(raw.get("libraryTrackId"))
        except InvalidInput:
            return None
        duration = raw.get("durationMs")

        def text(key: str, fallback: str) -> str:
            value = raw.get(key)
            return value[:300] if isinstance(value, str) and value else fallback

        return cls(
            album_id=album_id,
            track_id=track_id,
            title=text("title", "Unknown track"),
            artist=text("artist", "Unknown artist"),
            album=text("album", "Unknown album"),
            duration=duration / 1000
            if isinstance(duration, (int, float)) and not isinstance(duration, bool) and duration > 0
            else None,
        )


class SpeakerSession:
    """The queue and playback state for one Aurral account on HA speakers."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry_id: str,
        client: AurralClient,
        stream_format: str,
        on_update: Callable[[], None],
    ) -> None:
        self.hass = hass
        self.entry_id = entry_id
        self.client = client
        self.stream_format = stream_format if stream_format in STREAM_FORMATS else "original"
        self._on_update = on_update
        self.target: str | None = None
        self.queue: list[QueueTrack] = []
        self.index = 0
        self.active = False
        self.shuffle = False
        self.repeat = "off"
        self.revision = 0
        self._unsub: CALLBACK_TYPE | None = None
        self._started = False
        self._playing_since: float | None = None
        self._played = 0.0
        self._counted = False
        self._grace_until = 0.0
        self._order: dict[int, int] = {}
        # Where Aurral's saved queue left off, and the seek still owed to the speaker.
        self._resume_at = 0.0
        self._seek_to = 0.0
        # A radio station that tops up the queue, and whether a top-up is running.
        self._carry_counted = False
        self._end_timer: CALLBACK_TYPE | None = None
        self._position_stamp: Any = None
        # True once the speaker has named our stream as what it plays, for the current song.
        self._named_ours = False
        self.station: Callable[[list[int]], Awaitable[list[QueueTrack]]] | None = None
        self._refilling = False

    # ----- state -------------------------------------------------------------

    @property
    def current(self) -> QueueTrack | None:
        return self.queue[self.index] if 0 <= self.index < len(self.queue) else None

    @property
    def target_state(self) -> State | None:
        return self.hass.states.get(self.target) if self.target else None

    def target_supports(self, feature: MediaPlayerEntityFeature) -> bool:
        state = self.target_state
        return bool(state and int(state.attributes.get(ATTR_SUPPORTED_FEATURES, 0)) & feature)

    @property
    def elapsed(self) -> float:
        """Seconds of the current track heard so far, by our own clock."""
        running = time.monotonic() - self._playing_since if self._playing_since is not None else 0.0
        return self._played + running

    # ----- target ------------------------------------------------------------

    async def async_set_target(self, entity_id: str | None) -> None:
        """Follow a speaker, or none. Playback on the old speaker stops.

        Between two speakers the music moves: the new speaker takes over the
        current song at the same position. Paused music stays paused, and the
        next Play resumes it on the new speaker.
        """
        if entity_id == self.target:
            return
        old_state = self.target_state
        # A song still loading on the old speaker moves too. It starts from the top.
        moving = bool(self.target and entity_id and self.active and self.current)
        was_paused = moving and old_state is not None and old_state.state == "paused"
        position = self.elapsed if moving else 0.0
        if self.target and self.active:
            # The old speaker's stop must not read as the end of the track.
            self._count_play_if_due()
            await self._call("media_stop", quiet=True)
        # A play already counted on the old speaker is not counted again on the new one.
        self._carry_counted = moving and self._counted
        if self._unsub:
            self._unsub()
            self._unsub = None
        self.target = entity_id
        self.active = False
        self._reset_clock()
        if entity_id:
            self._unsub = async_track_state_change_event(self.hass, [entity_id], self._target_changed)
        if not moving:
            self._on_update()
            return
        track = self.current
        if track is not None and track.duration and position > track.duration - END_MARGIN_SECONDS:
            position = 0.0  # The song was all but over. Start it again on the new speaker.
        if position < TRANSFER_MIN_SECONDS:
            position = 0.0
        if was_paused:
            self._resume_at = position
            self._on_update()
            return
        try:
            await self._play_index(self.index, resume_at=position)
        except HomeAssistantError:
            # The new speaker refused. Keep the place, so Play can try again.
            self._resume_at = position
            self._on_update()
            raise

    async def async_save_position(self) -> None:
        """Save the queue and position while a track is on, so a restart can resume."""
        if self.active and self._started:
            await self._save_queue()

    async def async_close(self) -> None:
        await self.async_save_position()
        self._disarm_end_timer()
        if self._unsub:
            self._unsub()
            self._unsub = None

    # ----- queue -------------------------------------------------------------

    async def async_enqueue(
        self,
        tracks: list[QueueTrack],
        mode: str,
        station: Callable[[list[int]], Awaitable[list[QueueTrack]]] | None = None,
    ) -> None:
        """Apply a play request: replace, play, next, or add.

        A new queue takes the station that came with it, or none. Adding to a
        queue keeps whatever station the queue already has.
        """
        if not self.target:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
        if not tracks:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
        if mode in ("next", "add") and self.queue:
            at = self.index + 1 if mode == "next" else len(self.queue)
            self.queue[at:at] = tracks
            del self.queue[MAX_QUEUE:]
            self._remember_order()
            await self._save_queue()
            self._on_update()
            if not self.active:
                await self._play_index(self.index if self.current else 0)
            return
        self.queue = tracks[:MAX_QUEUE]
        self.index = 0
        self.station = station
        self._remember_order()
        if self.shuffle:
            self._shuffle_upcoming()
        await self._play_index(0)

    async def _refill(self) -> None:
        """Ask the radio station for more songs when the queue is nearly done."""
        station = self.station
        if station is None or self._refilling or len(self.queue) >= MAX_QUEUE:
            return
        self._refilling = True
        try:
            have = [track.track_id for track in self.queue if track.track_id is not None]
            fresh = await station(have)
        except (AurralError, InvalidInput) as err:
            _LOGGER.debug("Aurral radio refill failed: %s", type(err).__name__)
            return
        finally:
            self._refilling = False
        if self.station is not station:
            return  # The queue was replaced while the request ran.
        if not fresh:
            self.station = None  # The Library has nothing new for this station.
            return
        self.queue.extend(fresh[: MAX_QUEUE - len(self.queue)])
        self._remember_order()
        if self.shuffle:
            self._shuffle_upcoming()
        await self._save_queue()
        self._on_update()

    def set_shuffle(self, enabled: bool) -> None:
        """Shuffle or restore the tracks after the current one."""
        self.shuffle = bool(enabled)
        if self.shuffle:
            self._shuffle_upcoming()
        else:
            # Back to album order: by album, then by the order the library gave.
            upcoming = self.queue[self.index + 1 :]
            upcoming.sort(key=lambda track: self._order.get(id(track), 0))
            self.queue[self.index + 1 :] = upcoming
            self.revision += 1
        self._on_update()
        self.hass.async_create_task(self._save_queue(), eager_start=False)

    def set_repeat(self, mode: str) -> None:
        self.repeat = mode if mode in ("off", "all", "one") else "off"
        self._on_update()

    def _remember_order(self) -> None:
        self.revision += 1
        self._order = {id(track): position for position, track in enumerate(self.queue)}

    def _shuffle_upcoming(self) -> None:
        self.revision += 1
        upcoming = self.queue[self.index + 1 :]
        random.shuffle(upcoming)
        self.queue[self.index + 1 :] = upcoming

    def load_saved(self, saved: dict[str, Any] | None) -> bool:
        """Adopt Aurral's saved queue when ours is empty. Return True if loaded."""
        if self.queue or not saved:
            return bool(self.queue)
        raw, index = saved.get("tracks"), saved.get("currentIndex")
        if not isinstance(raw, list):
            return False
        tracks: list[QueueTrack] = []
        current = 0
        for position, item in enumerate(raw[:MAX_QUEUE]):
            track = QueueTrack.from_saved(item)
            if track is None:
                continue
            if position == index:
                current = len(tracks)
            tracks.append(track)
        self.queue, self.index = tracks, current
        self._resume_at = self._resume_point(saved.get("positionMs"))
        self._remember_order()
        if self.shuffle:
            self._shuffle_upcoming()
        return bool(tracks)

    def _resume_point(self, position_ms: Any) -> float:
        """Seconds into the current track to resume at. Zero means start over."""
        track = self.current
        if track is None or isinstance(position_ms, bool) or not isinstance(position_ms, (int, float)):
            return 0.0
        seconds = position_ms / 1000
        if seconds < RESUME_MIN_SECONDS:
            return 0.0
        # Close to the end there is nothing worth resuming.
        if track.duration and seconds > track.duration - END_MARGIN_SECONDS - RESUME_MIN_SECONDS:
            return 0.0
        return float(seconds)

    # ----- transport ---------------------------------------------------------

    async def async_play(self) -> None:
        if not self.target:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
        if self.active and self._started:
            await self._call("media_play")
            return
        if not self.current:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
        await self._play_index(self.index, resume_at=self._resume_at)

    async def async_pause(self) -> None:
        await self._call("media_pause")
        await self._save_queue()

    @property
    def has_next(self) -> bool:
        """Whether a skip has somewhere to go."""
        return self.index + 1 < len(self.queue) or (self.repeat == "all" and bool(self.queue))

    async def async_next(self) -> None:
        if not self.has_next:
            # Nothing to skip to. Stopping the music here reads as a broken button.
            return
        self._count_play_if_due()
        await self._play_index(self.index + 1 if self.index + 1 < len(self.queue) else 0)

    async def async_previous(self) -> None:
        self._count_play_if_due()
        restart = self.elapsed > 5 or self.index == 0
        await self._play_index(self.index if restart else self.index - 1)

    async def async_jump(self, index: int) -> None:
        """Play the queue entry at this position."""
        if not 0 <= index < len(self.queue):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="queue_changed")
        self._count_play_if_due()
        await self._play_index(index)

    async def async_remove(self, index: int) -> None:
        """Take one entry out of the queue."""
        if not 0 <= index < len(self.queue):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="queue_changed")
        was_current = index == self.index
        del self.queue[index]
        self.revision += 1
        if index < self.index:
            self.index -= 1
        if was_current and self.active:
            if self.index < len(self.queue):
                await self._play_index(self.index)
            else:
                self.index = max(0, len(self.queue) - 1)
                await self._finish()
        elif was_current:
            self.index = min(self.index, max(0, len(self.queue) - 1))
        await self._save_queue()
        self._on_update()

    async def async_seek(self, position: float) -> None:
        await self._call("media_seek", seek_position=max(0.0, float(position)))
        self._played = max(0.0, float(position))
        if self._playing_since is not None:
            self._playing_since = time.monotonic()
            self._arm_end_timer()

    async def async_set_volume(self, volume: float) -> None:
        await self._call("volume_set", volume_level=min(1.0, max(0.0, float(volume))))

    async def async_mute(self, mute: bool) -> None:
        await self._call("volume_mute", is_volume_muted=bool(mute))

    # ----- internals ---------------------------------------------------------

    def _reset_clock(self) -> None:
        self._started = False
        self._playing_since = None
        self._played = 0.0
        self._counted = False
        self._position_stamp = None
        self._named_ours = False
        self._disarm_end_timer()

    @property
    def duration(self) -> float | None:
        """Length of the current song: from Aurral, or else as the speaker reports it."""
        track = self.current
        if track is None:
            return None
        if track.duration:
            return track.duration
        state = self.target_state
        reported = state.attributes.get("media_duration") if state else None
        if isinstance(reported, (int, float)) and not isinstance(reported, bool) and reported > 0:
            return float(reported)
        return None

    def _disarm_end_timer(self) -> None:
        if self._end_timer is not None:
            self._end_timer()
            self._end_timer = None

    def _arm_end_timer(self) -> None:
        """Wake up a while after the song should have ended, in case the speaker never says so."""
        self._disarm_end_timer()
        duration = self.duration
        if duration is None or not self.active or self._playing_since is None:
            return
        delay = max(1.0, duration - self.elapsed + OVERRUN_SECONDS)
        self._end_timer = async_call_later(self.hass, delay, self._overrun)

    @callback
    def _overrun(self, _now: Any) -> None:
        self._disarm_end_timer()
        duration = self.duration
        if not self.active or not self._started or duration is None or self._playing_since is None:
            return
        if self.elapsed < duration:
            self._arm_end_timer()  # A seek or a pause moved the end. Wait again.
            return
        _LOGGER.debug("Aurral: %s did not report the end of the song, moving on", self.target)
        self._count_play_if_due(ended=True)
        self.hass.async_create_task(self._advance(), eager_start=False)

    def _restarted(self, state: State) -> bool:
        """True when a playing speaker reports the start of a song at the time ours should end."""
        stamp = state.attributes.get("media_position_updated_at")
        fresh = stamp is not None and stamp != self._position_stamp
        first = self._position_stamp is None
        self._position_stamp = stamp
        duration = self.duration
        position = state.attributes.get("media_position")
        if not fresh or first or duration is None or isinstance(position, bool) or not isinstance(position, (int, float)):
            return False
        return position < RESTART_POSITION_SECONDS and self.elapsed >= duration - RESTART_WINDOW_SECONDS

    def _plays_its_own(self, state: State) -> bool:
        """True when a speaker that named our stream now names something else as what it plays.

        Only a speaker that reports our stream address back is judged this way. Many
        speakers report no content ID, or one of their own for every stream.
        """
        content = state.attributes.get(ATTR_MEDIA_CONTENT_ID)
        if not isinstance(content, str) or not content:
            return False
        if STREAM_MARK in content:
            self._named_ours = True
            return False
        return self._named_ours

    def _near_end(self) -> bool:
        duration = self.duration
        return duration is not None and self.elapsed >= duration - END_MARGIN_SECONDS

    def _signed(self, path: str) -> str:
        try:
            base = get_url(self.hass, allow_cloud=False, prefer_external=False)
        except NoURLAvailableError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_ha_url") from err
        return base + async_sign_path(self.hass, path, URL_LIFETIME, use_content_user=True)

    def stream_url(self, track: QueueTrack) -> str:
        """A signed, expiring Home Assistant URL for the track. No Aurral secret is in it."""
        entry = quote(self.entry_id, safe="")
        if track.in_library:
            path = f"/api/aurral/stream/{entry}/{track.album_id}/{track.track_id}"
        else:
            path = f"/api/aurral/stream_job/{entry}/{quote(track.job_id or '', safe='')}"
        if self.stream_format != "original":
            path += "?" + urlencode({"format": self.stream_format})
        return self._signed(path)

    def artwork_url(self, track: QueueTrack) -> str | None:
        if track.artwork is None:
            return None
        query = urlencode({"path": track.artwork})
        return self._signed(f"/api/aurral/image/{quote(self.entry_id, safe='')}?{query}")

    async def _play_index(self, index: int, resume_at: float = 0.0) -> None:
        self.index = index
        track = self.current
        # The saved position belongs to one track, once.
        self._resume_at = 0.0
        if track is None or not self.target:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
        self._reset_clock()
        if resume_at > 0:
            self._counted = self._carry_counted
        self._carry_counted = False
        can_seek = self.target_supports(MediaPlayerEntityFeature.SEEK)
        self._seek_to = resume_at if resume_at > 0 and can_seek else 0.0
        self.active = True
        # A speaker often reports idle for a moment while it loads the next URL.
        self._grace_until = time.monotonic() + START_GRACE_SECONDS
        artwork = self.artwork_url(track)
        await self._call(
            "play_media",
            **{
                ATTR_MEDIA_CONTENT_ID: self.stream_url(track),
                ATTR_MEDIA_CONTENT_TYPE: MediaType.MUSIC,
                # A speaker with a queue of its own drops it, so nothing of its own plays after our song.
                **(
                    {ATTR_MEDIA_ENQUEUE: MediaPlayerEnqueue.REPLACE}
                    if self.target_supports(MediaPlayerEntityFeature.MEDIA_ENQUEUE)
                    else {}
                ),
                ATTR_MEDIA_EXTRA: {
                    "title": track.title,
                    **({"thumb": artwork} if artwork else {}),
                    "metadata": {
                        "metadataType": 3,
                        "title": track.title,
                        "artist": track.artist,
                        "albumName": track.album,
                        **({"images": [{"url": artwork}]} if artwork else {}),
                    },
                },
            },
        )
        self._on_update()
        self.hass.async_create_task(self._report_start(track), eager_start=False)
        if self.station is not None and index >= len(self.queue) - RADIO_REFILL_AT:
            self.hass.async_create_task(self._refill(), eager_start=False)

    async def _finish(self) -> None:
        """The queue ran out, or playback was stopped."""
        if self.active:
            await self._call("media_stop", quiet=True)
        self.active = False
        self._reset_clock()
        self._on_update()

    async def _call(self, service: str, quiet: bool = False, **data: Any) -> None:
        if not self.target:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_speaker")
        try:
            await self.hass.services.async_call(
                MEDIA_PLAYER_DOMAIN, service, {ATTR_ENTITY_ID: self.target, **data}, blocking=True
            )
        except HomeAssistantError:
            if not quiet:
                raise
        except Exception as err:  # noqa: BLE001 - a speaker integration failed
            if quiet:
                return
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="speaker_failed") from err

    def _fields(self, track: QueueTrack) -> dict[str, Any]:
        return {
            "trackId": str(track.track_id if track.track_id is not None else track.job_id),
            "title": track.title,
            "artist": track.artist,
            "album": track.album,
            "albumId": track.album_id,
            "durationMs": int(track.duration * 1000) if track.duration else None,
        }

    async def _report_start(self, track: QueueTrack) -> None:
        await self._save_queue()
        try:
            fields = self._fields(track)
            if track.stream_path:
                fields["streamPath"] = track.stream_path
            await self.client.now_playing(fields)
        except AurralError as err:
            _LOGGER.debug("Aurral now playing update failed: %s", type(err).__name__)

    async def _save_queue(self) -> None:
        if not self.queue:
            return
        state = self.target_state
        name = state.name if state else "speaker"
        try:
            # Aurral's saved queue belongs to this account, so it can only hold tracks
            # this account can read. Tracks that need the admin key are left out.
            paths: list[str] = []
            current = 0
            for position, track in enumerate(self.queue):
                if track.stream_path is None:
                    continue
                if position <= self.index:
                    current = len(paths)
                paths.append(track.stream_path)
            if not paths:
                return
            await self.client.save_play_queue(
                paths,
                current,
                int(self.elapsed * 1000),
                f"Home Assistant: {name}",
            )
        except (AurralError, InvalidInput) as err:
            _LOGGER.debug("Aurral play queue save failed: %s", type(err).__name__)

    def _count_play_if_due(self, ended: bool = False) -> None:
        """Record a play once, after half the track or at its natural end."""
        track = self.current
        if track is None or self._counted or not self._started:
            return
        enough = ended or (track.duration and self.elapsed >= track.duration * PLAY_COUNTS_AFTER)
        if not enough:
            return
        self._counted = True
        fields = {**self._fields(track), "playedAt": int(time.time() * 1000), "source": "home-assistant"}

        async def send() -> None:
            try:
                await self.client.record_play(fields)
            except AurralError as err:
                _LOGGER.debug("Aurral play record failed: %s", type(err).__name__)

        self.hass.async_create_task(send(), eager_start=False)

    @callback
    def _target_changed(self, event: Event[EventStateChangedData]) -> None:
        new = event.data["new_state"]
        if not self.active or new is None:
            self._on_update()
            return
        now = time.monotonic()
        if new.state in ("playing", "buffering"):
            its_own = self._plays_its_own(new)
            if new.state == "playing":
                self._started = True
                if self._playing_since is None:
                    self._playing_since = now
                if self._seek_to:
                    # The speaker has the stream now, so it can take the seek.
                    position, self._seek_to = self._seek_to, 0.0
                    self.hass.async_create_task(self._resume(position), eager_start=False)
                elif now >= self._grace_until and (self._restarted(new) or (its_own and self._near_end())):
                    # Still "playing", but back at the start or on a song of the speaker's
                    # own choosing: our song ended without an idle.
                    self._count_play_if_due(ended=True)
                    self.hass.async_create_task(self._advance(), eager_start=False)
                    self._on_update()
                    return
                if self._end_timer is None:
                    self._arm_end_timer()
        else:
            self._disarm_end_timer()
            if self._playing_since is not None:
                self._played += now - self._playing_since
                self._playing_since = None
            if now < self._grace_until:
                pass
            elif self._started and new.state in ENDED_STATES and self._track_finished(new):
                self._count_play_if_due(ended=True)
                self.hass.async_create_task(self._advance(), eager_start=False)
            elif self._started and new.state in ("idle", "off", "standby", STATE_UNAVAILABLE, STATE_UNKNOWN):
                # Stopped from the speaker itself, mid-track. Keep the queue, stop driving.
                self._count_play_if_due()
                self.active = False
                self._reset_clock()
        self._on_update()

    async def _resume(self, position: float) -> None:
        try:
            await self.async_seek(position)
        except HomeAssistantError as err:
            _LOGGER.debug("Aurral could not resume at %.0f s on %s: %s", position, self.target, type(err).__name__)
            return
        self._on_update()

    def _track_finished(self, state: State) -> bool:
        track = self.current
        if track is None:
            return False
        duration = self.duration
        if not duration:
            return state.state != "paused"
        return self.elapsed >= duration - END_MARGIN_SECONDS

    async def _advance(self) -> None:
        try:
            if self.repeat == "one" and self.current:
                await self._play_index(self.index)
            elif self.index + 1 < len(self.queue):
                await self._play_index(self.index + 1)
            elif self.repeat == "all" and self.queue:
                await self._play_index(0)
            else:
                self.active = False
                self._reset_clock()
                self._on_update()
        except HomeAssistantError as err:
            _LOGGER.warning("Aurral could not start the next track on %s: %s", self.target, err)
            self.active = False
            self._on_update()
