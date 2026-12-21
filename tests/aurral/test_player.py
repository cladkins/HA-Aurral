"""Live player channel tests against a fake websocket server."""

from __future__ import annotations

import asyncio
from typing import Any

import aiohttp
import pytest

from custom_components.aurral import player as player_module
from custom_components.aurral.api import AurralClient
from custom_components.aurral.player import PlayerConnection, PlayerError, PlayerState

from .conftest import API_KEY, PASSWORD, USERNAME, FakeAurral, player_state, wait_for


class Harness:
    def __init__(self, aurral: FakeAurral, session: aiohttp.ClientSession, password: str = PASSWORD) -> None:
        self.updates = 0
        self.auth_failed = False
        self.events: list[str] = []
        self.player = PlayerConnection(
            client=AurralClient(session, aurral.url, API_KEY),
            session=session,
            username=USERNAME,
            password=password,
            on_update=self._update,
            on_auth_failed=self._auth_failed,
            on_server_event=self.events.append,
        )
        self.task = asyncio.create_task(self.player.run())

    def _update(self) -> None:
        self.updates += 1

    def _auth_failed(self) -> None:
        self.auth_failed = True

    async def stop(self) -> None:
        self.task.cancel()
        await asyncio.gather(self.task, return_exceptions=True)


@pytest.fixture
async def harness(aurral: FakeAurral, monkeypatch: pytest.MonkeyPatch) -> Any:
    monkeypatch.setattr(player_module, "BACKOFF_START", 0.01)
    async with aiohttp.ClientSession() as session:
        made: list[Harness] = []

        def make(password: str = PASSWORD) -> Harness:
            made.append(Harness(aurral, session, password))
            return made[-1]

        yield make
        for item in made:
            await item.stop()


async def test_follows_playing_device_and_reads_state(aurral: FakeAurral, harness: Any) -> None:
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    state = h.player.state
    assert h.player.connected and h.player.target.name == "Firefox on Mac"
    assert [d.name for d in h.player.devices] == ["Firefox on Mac"], "our own device is filtered out"
    assert (state.track.title, state.track.artist, state.track.album) == ("Dandelion", "Oliver Hazard", "The Flood")
    assert state.is_playing and state.position == 54.3 and state.volume == 0.7 and len(state.queue) == 2
    assert state.track.album_id == 57 and state.track.library_track_id == 119


async def test_commands_round_trip(aurral: FakeAurral, harness: Any) -> None:
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    for command in ({"type": "pause"}, {"type": "seek", "position": 30}, {"type": "set_volume", "volume": 0.4}):
        assert (await h.player.command(command))["ok"] is True
    assert [c["command"]["type"] for c in aurral.commands] == ["pause", "seek", "set_volume"]
    assert all(c["targetClientId"] == "browser-1" for c in aurral.commands)
    aurral.command_ok = False
    with pytest.raises(PlayerError, match="nope"):
        await h.player.command({"type": "next"})


async def test_state_without_queue_keeps_old_queue_and_bad_state_is_dropped(aurral: FakeAurral, harness: Any) -> None:
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    await aurral.push({"type": "player_state", "fromClientId": "browser-1",
                       "state": player_state(queueIncluded=False, queue=None, isPlaying=False, position=60)})
    await wait_for(lambda: h.player.state.position == 60)
    assert len(h.player.state.queue) == 2 and h.player.state.is_playing is False
    for bad in (player_state(volume=7), player_state(isPlaying="yes"), player_state(repeatMode="x"),
                player_state(currentTrack={"title": 5}), "nonsense", player_state(position=-1)):
        await aurral.push({"type": "player_state", "fromClientId": "browser-1", "state": bad})
    await aurral.push({"type": "player_state", "fromClientId": "someone-else", "state": player_state(position=99)})
    await aurral.push({"type": "play_queue_changed", "channel": "play-queue", "changed": 1, "changedBy": "x"})
    await wait_for(lambda: h.events == ["play_queue_changed"])
    assert h.player.state.position == 60 and h.player.dropped_messages == 6


async def test_no_player_and_detach(aurral: FakeAurral, harness: Any) -> None:
    aurral.devices = []
    h = harness()
    await wait_for(lambda: h.player.connected and h.updates >= 2)
    assert h.player.target is None and h.player.state is None
    with pytest.raises(PlayerError, match="no_player"):
        await h.player.command({"type": "play"})
    aurral.devices = [{"clientId": "b2", "name": "Tablet", "isPlaying": False, "hasQueue": True}]
    await aurral.send_roster()
    await wait_for(lambda: h.player.state is not None)
    assert h.player.target.name == "Tablet"
    await aurral.push({"type": "player_detached", "targetClientId": "b2", "reason": "offline"})
    await wait_for(lambda: h.player.state is None)


async def test_select_device(aurral: FakeAurral, harness: Any) -> None:
    aurral.devices.append({"clientId": "b2", "name": "Tablet", "isPlaying": False, "hasQueue": False})
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    await h.player.select_device("Tablet")
    assert h.player.target.name == "Tablet"
    with pytest.raises(PlayerError):
        await h.player.select_device("Nope")


async def test_reconnects_and_signs_in_again_after_4401(aurral: FakeAurral, harness: Any) -> None:
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    aurral.tokens.clear()
    await aurral.sockets[0].close(code=4401, message=b"Signed out")
    await wait_for(lambda: not h.player.connected)
    with pytest.raises(PlayerError, match="not_connected"):
        await h.player.command({"type": "play"})
    await wait_for(lambda: h.player.state is not None and aurral.logins == 2)
    assert h.auth_failed is False


async def test_wrong_password_triggers_reauth_and_stops(aurral: FakeAurral, harness: Any) -> None:
    h = harness("wrong password")
    await wait_for(lambda: h.auth_failed)
    await wait_for(h.task.done)
    assert aurral.logins == 0 and h.player.last_error == "auth"


async def test_signs_out_on_stop(aurral: FakeAurral, harness: Any) -> None:
    h = harness()
    await wait_for(lambda: h.player.state is not None)
    await h.stop()
    assert aurral.logouts == 1 and not aurral.tokens


def test_state_parse_is_strict() -> None:
    assert PlayerState.parse(player_state(), None, 1.0) is not None
    assert PlayerState.parse({}, None, 1.0) is None
    assert PlayerState.parse(player_state(queue=[{}] * 1001), None, 1.0) is None
    assert PlayerState.parse(player_state(currentTrack=None), None, 1.0).track is None
