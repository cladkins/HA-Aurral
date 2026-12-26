"""Phase 2: playing Aurral on Home Assistant speakers."""

from __future__ import annotations

import asyncio
import dataclasses
from typing import Any

import pytest
import voluptuous as vol
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.components.media_player import (
    DATA_COMPONENT,
    MediaPlayerEntity,
    MediaPlayerEntityFeature,
    MediaPlayerState,
)
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.network import NoURLAvailableError
from homeassistant.util import dt as dt_util

from custom_components.aurral.const import DOMAIN

from .conftest import API_KEY, AUDIO, PASSWORD, PNG, USERNAME, FakeAurral, wait_for

PLAYER = "media_player.aurral_homeassistant"
SPEAKER = "media_player.kitchen"
HA_URL = "http://ha.test:8123"


class FakeSpeaker(MediaPlayerEntity):
    """A speaker that records what it is asked to do."""

    _attr_name = "Kitchen"
    _attr_should_poll = False
    _attr_supported_features = (
        MediaPlayerEntityFeature.PLAY_MEDIA
        | MediaPlayerEntityFeature.PLAY
        | MediaPlayerEntityFeature.PAUSE
        | MediaPlayerEntityFeature.STOP
        | MediaPlayerEntityFeature.SEEK
        | MediaPlayerEntityFeature.VOLUME_SET
        | MediaPlayerEntityFeature.VOLUME_MUTE
        | MediaPlayerEntityFeature.MEDIA_ENQUEUE
    )

    def __init__(self) -> None:
        self.entity_id = SPEAKER
        self._attr_state = MediaPlayerState.IDLE
        self._attr_volume_level = 0.4
        self.calls: list[tuple[str, Any]] = []

    def set(self, state: MediaPlayerState) -> None:
        self._attr_state = state
        self.async_write_ha_state()

    async def async_play_media(self, media_type: str, media_id: str, **kwargs: Any) -> None:
        self.calls.append(("play_media", {"id": media_id, "type": media_type, **kwargs}))

    async def async_media_pause(self) -> None:
        self.calls.append(("pause", None))
        self.set(MediaPlayerState.PAUSED)

    async def async_media_play(self) -> None:
        self.calls.append(("play", None))
        self.set(MediaPlayerState.PLAYING)

    async def async_media_stop(self) -> None:
        self.calls.append(("stop", None))

    async def async_media_seek(self, position: float) -> None:
        self.calls.append(("seek", position))

    async def async_set_volume_level(self, volume: float) -> None:
        self.calls.append(("volume", volume))
        self._attr_volume_level = volume
        self.async_write_ha_state()

    @property
    def urls(self) -> list[str]:
        return [data["id"] for name, data in self.calls if name == "play_media"]


@pytest.fixture
async def rig(hass: HomeAssistant, aurral: FakeAurral, request: pytest.FixtureRequest) -> Any:
    """An Aurral entry with one fake speaker offered. Key-only unless marked live."""
    live = request.node.get_closest_marker("live") is not None
    hass.config.internal_url = HA_URL
    data = {"url": aurral.url, "api_key": API_KEY, "username": USERNAME}
    if live:
        data["password"] = PASSWORD
    entry = MockConfigEntry(domain=DOMAIN, title=f"Aurral ({USERNAME})", data=data,
                            options={"speakers": [SPEAKER, PLAYER, "media_player.gone"], "stream_format": "original"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    speaker = FakeSpeaker()
    await hass.data[DATA_COMPONENT].async_add_entities([speaker])
    await hass.async_block_till_done()
    if live:
        await wait_for(lambda: hass.states.get(PLAYER).state == "playing")
    yield entry, speaker
    if hass.config_entries.async_get_entry(entry.entry_id) is not None:
        await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def _call(hass: HomeAssistant, service: str, **data: Any) -> None:
    await hass.services.async_call("media_player", service, {"entity_id": PLAYER, **data}, blocking=True)
    await hass.async_block_till_done()


def _session(entry: MockConfigEntry) -> Any:
    return entry.runtime_data.speakers


async def test_speaker_is_offered_and_plays_through_a_signed_url(
    hass: HomeAssistant, aurral: FakeAurral, rig: Any, hass_client_no_auth: Any
) -> None:
    entry, speaker = rig
    state = hass.states.get(PLAYER)
    assert state.attributes["source_list"] == ["Kitchen"], "missing and own entities are not offered"
    assert state.attributes["supported_features"] & MediaPlayerEntityFeature.SELECT_SOURCE
    assert not state.attributes["supported_features"] & MediaPlayerEntityFeature.PLAY

    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    await hass.async_block_till_done()

    url = speaker.urls[-1]
    assert url.startswith(f"{HA_URL}/api/aurral/stream/{entry.entry_id}/57/119?authSig=")
    assert API_KEY not in url and "token" not in url and aurral.url not in url
    extra = speaker.calls[-1][1]["extra"]
    assert extra["title"] == "Dandelion" and extra["metadata"]["artist"] == "Oliver Hazard"
    assert extra["thumb"].startswith(f"{HA_URL}/api/aurral/image/{entry.entry_id}?") and "authSig=" in extra["thumb"]

    client = await hass_client_no_auth()
    path = url.removeprefix(HA_URL)
    response = await client.get(path)
    assert response.status == 200 and await response.read() == AUDIO
    assert response.headers["Content-Type"] == "audio/mp4" and response.headers["Accept-Ranges"] == "bytes"
    ranged = await client.get(path, headers={"Range": "bytes=0-3"})
    assert ranged.status == 206 and await ranged.read() == AUDIO[:4]
    assert ranged.headers["Content-Range"] == f"bytes 0-3/{len(AUDIO)}"
    assert (await client.head(path)).status == 200
    assert (await client.get(path, headers={"Range": "bytes=0-3, 9-12"})).status == 400
    assert (await client.get(path.split("?")[0])).status == 401, "no signature, no audio"
    assert (await client.get(path.replace("/57/119", "/57/120"))).status == 401, "a signature covers one track"
    thumb = await client.get(extra["thumb"].removeprefix(HA_URL))
    assert thumb.status == 200 and await thumb.read() == PNG
    assert aurral.keys_in_urls == 0

    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    state = hass.states.get(PLAYER)
    assert state.state == "playing" and state.attributes["source"] == "Kitchen"
    assert (state.attributes["media_title"], state.attributes["media_artist"]) == ("Dandelion", "Oliver Hazard")
    assert state.attributes["volume_level"] == 0.4
    assert hass.states.get("sensor.aurral_homeassistant_queue_length").state == "2"


async def test_queue_advances_and_aurral_stays_in_step(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    await wait_for(lambda: aurral.saved_queues and any(kind == "now-playing" for kind, _ in aurral.play_events))
    assert aurral.saved_queues[-1]["streamPaths"] == ["/library/stream/57/119", "/library/stream/57/120"]
    assert aurral.saved_queues[-1]["current"] == 0 and aurral.saved_queues[-1]["device"] == "Home Assistant: Kitchen"

    # The speaker blips idle while loading. That is not the end of the track.
    speaker.set(MediaPlayerState.IDLE)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert session.active and len(speaker.urls) == 1

    # The track plays to its end, then the speaker goes idle.
    session._grace_until = 0
    session._played = 189.0
    speaker.set(MediaPlayerState.IDLE)
    await wait_for(lambda: len(speaker.urls) == 2)
    assert "/57/120?" in speaker.urls[-1]
    await wait_for(lambda: any(kind == "play-events" for kind, _ in aurral.play_events))
    kind, played = next(e for e in aurral.play_events if e[0] == "play-events")
    assert played["title"] == "Dandelion" and played["source"] == "home-assistant" and played["albumId"] == 57
    await wait_for(lambda: aurral.saved_queues[-1]["current"] == 1)
    assert hass.states.get(PLAYER).attributes["media_title"] == "So Cool"

    # The last track ends. Nothing is left, so playback stops.
    speaker.set(MediaPlayerState.PLAYING)
    session._grace_until = 0
    session._played = 199.0
    speaker.set(MediaPlayerState.IDLE)
    await hass.async_block_till_done()
    await wait_for(lambda: not session.active)
    assert len(speaker.urls) == 2 and hass.states.get(PLAYER).state == "idle"


async def test_stop_on_the_speaker_does_not_skip(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    session._grace_until = 0
    session._played = 20.0
    speaker.set(MediaPlayerState.IDLE)
    await hass.async_block_till_done()
    assert not session.active and len(speaker.urls) == 1 and len(session.queue) == 2
    assert not any(kind == "play-events" for kind, _ in aurral.play_events), "20 seconds is not a play"
    await _call(hass, "media_play")
    assert len(speaker.urls) == 2 and "/57/119?" in speaker.urls[-1], "play starts the same track again"


async def test_controls_are_forwarded(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    features = hass.states.get(PLAYER).attributes["supported_features"]
    assert features & MediaPlayerEntityFeature.SEEK and features & MediaPlayerEntityFeature.VOLUME_SET
    await _call(hass, "media_pause")
    assert hass.states.get(PLAYER).state == "paused"
    await _call(hass, "media_play")
    await _call(hass, "media_seek", seek_position=42)
    await _call(hass, "volume_set", volume_level=0.2)
    assert [c for c in speaker.calls if c[0] != "play_media"] == [("pause", None), ("play", None), ("seek", 42.0), ("volume", 0.2)]
    await _call(hass, "media_next_track")
    assert "/57/120?" in speaker.urls[-1]
    await _call(hass, "media_previous_track")
    assert "/57/119?" in speaker.urls[-1]
    session._played = 30.0
    await _call(hass, "media_previous_track")
    assert "/57/119?" in speaker.urls[-1], "previous restarts a track that has played a while"
    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 120, "enqueue": "add"}, blocking=True)
    assert [t.track_id for t in session.queue] == [119, 120, 120]
    await _call(hass, "play_media", media_content_type="track", media_content_id="aurral:track:57:120")
    assert [t.track_id for t in session.queue] == [120] and "/57/120?" in speaker.urls[-1]


async def test_skip_on_the_last_track_keeps_the_music(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 119}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert len(session.queue) == 1
    assert not hass.states.get(PLAYER).attributes["supported_features"] & MediaPlayerEntityFeature.NEXT_TRACK
    # Home Assistant refuses the call, and a direct call changes nothing either way.
    await session.async_next()
    await hass.async_block_till_done()
    assert session.active and len(speaker.urls) == 1 and not any(c[0] == "stop" for c in speaker.calls)
    assert hass.states.get(PLAYER).state == "playing"

    # With a second track queued, or repeat all, Next comes back.
    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 120, "enqueue": "add"}, blocking=True)
    assert hass.states.get(PLAYER).attributes["supported_features"] & MediaPlayerEntityFeature.NEXT_TRACK
    await _call(hass, "media_next_track")
    assert "/57/120?" in speaker.urls[-1]
    assert not hass.states.get(PLAYER).attributes["supported_features"] & MediaPlayerEntityFeature.NEXT_TRACK
    await _call(hass, "repeat_set", repeat="all")
    await _call(hass, "media_next_track")
    assert "/57/119?" in speaker.urls[-1]


async def test_play_with_empty_queue_resumes_aurrals_saved_queue(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    await _call(hass, "select_source", source="Kitchen")
    assert hass.states.get(PLAYER).state == "idle"
    await _call(hass, "media_play")
    assert "/57/119?" in speaker.urls[-1] and len(_session(entry).queue) == 2
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert not any(c[0] == "seek" for c in speaker.calls), "a saved position of zero needs no seek"


async def test_resume_picks_up_at_the_saved_position(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    aurral.saved_position_ms = 83_000
    await entry.runtime_data.coordinator.async_refresh()
    await _call(hass, "select_source", source="Kitchen")
    await _call(hass, "media_play")
    assert "/57/119?" in speaker.urls[-1]
    assert not any(c[0] == "seek" for c in speaker.calls), "the seek waits for the speaker to play"
    speaker.set(MediaPlayerState.PLAYING)
    await wait_for(lambda: ("seek", 83.0) in speaker.calls)
    assert 83.0 <= session.elapsed < 85.0
    assert hass.states.get(PLAYER).attributes["media_position"] >= 83

    # The position is used once. The next track, and a replay, start from zero.
    await _call(hass, "media_next_track")
    speaker.set(MediaPlayerState.IDLE)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert [c for c in speaker.calls if c[0] == "seek"] == [("seek", 83.0)]


@pytest.mark.parametrize("position_ms", [3_000, 185_000, -5, "83000", None, True])
async def test_resume_ignores_a_useless_saved_position(
    hass: HomeAssistant, aurral: FakeAurral, rig: Any, position_ms: Any
) -> None:
    entry, speaker = rig
    aurral.saved_position_ms = position_ms
    await entry.runtime_data.coordinator.async_refresh()
    await _call(hass, "select_source", source="Kitchen")
    await _call(hass, "media_play")
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert "/57/119?" in speaker.urls[-1] and not any(c[0] == "seek" for c in speaker.calls)


async def test_position_is_saved_on_reload_and_on_shutdown(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await wait_for(lambda: aurral.saved_queues)
    session._played = 61.0
    before = len(aurral.saved_queues)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STOP)
    await wait_for(lambda: len(aurral.saved_queues) > before)
    assert 61_000 <= aurral.saved_queues[-1]["positionMs"] < 63_000 and aurral.saved_queues[-1]["current"] == 0
    session._played = 90.0
    before = len(aurral.saved_queues)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert len(aurral.saved_queues) == before + 1 and aurral.saved_queues[-1]["positionMs"] >= 90_000


async def test_errors(hass: HomeAssistant, aurral: FakeAurral, rig: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    entry, speaker = rig
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    with pytest.raises(HomeAssistantError):
        await _call(hass, "select_source", source="Nope")
    await _call(hass, "select_source", source="Kitchen")
    def no_url(*args: Any, **kwargs: Any) -> str:
        raise NoURLAvailableError

    monkeypatch.setattr("custom_components.aurral.speakers.get_url", no_url)
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    assert not speaker.urls


@pytest.mark.live
async def test_switching_between_speaker_and_aurral_player(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    assert hass.states.get(PLAYER).attributes["source_list"] == ["Firefox on Mac", "Kitchen"]
    await _call(hass, "select_source", source="Kitchen")
    assert hass.states.get(PLAYER).state == "idle" and hass.states.get(PLAYER).attributes["source"] == "Kitchen"
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    assert speaker.urls and not aurral.commands, "the speaker plays, the browser is left alone"
    await _call(hass, "select_source", source="Firefox on Mac")
    assert ("stop", None) in speaker.calls
    await wait_for(lambda: hass.states.get(PLAYER).state == "playing")
    assert hass.states.get(PLAYER).attributes["source"] == "Firefox on Mac"
    await _call(hass, "media_pause")
    assert aurral.commands[-1]["command"] == {"type": "pause"}


async def test_mp3_format_option_and_options_flow(hass: HomeAssistant, aurral: FakeAurral, hass_client_no_auth: Any) -> None:
    hass.config.internal_url = HA_URL
    entry = MockConfigEntry(domain=DOMAIN, title=f"Aurral ({USERNAME})",
                            data={"url": aurral.url, "api_key": API_KEY, "username": USERNAME})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert "source_list" not in hass.states.get(PLAYER).attributes
    speaker = FakeSpeaker()
    await hass.data[DATA_COMPONENT].async_add_entities([speaker])

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "init"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {"speakers_section": {"speakers": [SPEAKER], "stream_format": "mp3"}, "playlists_section": {}},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED and entry.options == {"speakers": [SPEAKER], "stream_format": "mp3"}

    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 119}, blocking=True)
    path = speaker.urls[-1].removeprefix(HA_URL)
    assert "format=mp3" in path
    client = await hass_client_no_auth()
    response = await client.get(path)
    assert response.status == 200 and response.headers["Content-Type"] == "audio/mpeg"
    assert aurral.stream_requests[-1][3] == {"format": "mp3"}
    assert (await client.get(path.replace("format=mp3", "format=exe"))).status in (400, 401)
    await hass.config_entries.async_unload(entry.entry_id)


async def test_shuffle_and_repeat_on_a_speaker(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    features = hass.states.get(PLAYER).attributes["supported_features"]
    assert features & MediaPlayerEntityFeature.SHUFFLE_SET and features & MediaPlayerEntityFeature.REPEAT_SET

    await _call(hass, "repeat_set", repeat="one")
    assert hass.states.get(PLAYER).attributes["repeat"] == "one"
    session._grace_until = 0
    session._played = 189.0
    speaker.set(MediaPlayerState.IDLE)
    await wait_for(lambda: len(speaker.urls) == 2)
    assert "/57/119?" in speaker.urls[-1], "repeat one plays the same track again"

    await _call(hass, "repeat_set", repeat="all")
    await _call(hass, "media_next_track")
    assert "/57/120?" in speaker.urls[-1]
    await _call(hass, "media_next_track")
    assert "/57/119?" in speaker.urls[-1] and session.active, "repeat all wraps to the first track"

    await _call(hass, "shuffle_set", shuffle=True)
    assert hass.states.get(PLAYER).attributes["shuffle"] is True
    assert session.queue[0].track_id == 119 and sorted(t.track_id for t in session.queue) == [119, 120]
    await _call(hass, "shuffle_set", shuffle=False)
    assert [t.track_id for t in session.queue] == [119, 120]


async def test_choices_survive_a_restart(hass: HomeAssistant, aurral: FakeAurral, rig: Any, hass_storage: dict[str, Any]) -> None:
    entry, speaker = rig
    await _call(hass, "select_source", source="Kitchen")
    await _call(hass, "repeat_set", repeat="all")
    await _call(hass, "shuffle_set", shuffle=True)
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass_storage[f"aurral.{entry.entry_id}"]["data"] == {"speaker": SPEAKER, "device": None, "shuffle": True, "repeat": "all"}

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    state = hass.states.get(PLAYER)
    assert state.attributes["source"] == "Kitchen" and state.attributes["repeat"] == "all" and state.attributes["shuffle"] is True

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert f"aurral.{entry.entry_id}" not in hass_storage


async def _radio(hass: HomeAssistant, **data: Any) -> Any:
    return await hass.services.async_call(DOMAIN, "play_radio", data, blocking=True, return_response=True)


async def test_song_radio_opens_with_the_song(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    assert await _radio(hass, library_album_id=57, library_track_id=119) == {"queued": 9}
    assert aurral.radio_requests[0] == {"trackIds": ["119"], "limit": 50}
    assert [t.track_id for t in session.queue] == [119, *range(500, 508)]
    assert "/57/119?" in speaker.urls[-1] and session.station is not None
    assert hass.states.get(PLAYER).attributes["media_title"] == "Dandelion"
    await _call(hass, "media_next_track")
    assert "/90/500?" in speaker.urls[-1] and hass.states.get(PLAYER).attributes["media_artist"] == "Station Band"

    # A new album replaces the station. Nothing tops the queue up after that.
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    assert session.station is None and [t.track_id for t in session.queue] == [119, 120]


async def test_radio_tops_up_the_queue_until_the_library_runs_dry(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    aurral.radio_pool = 6
    await _call(hass, "select_source", source="Kitchen")
    await _radio(hass, library_album_id=57, library_track_id=119, limit=4)
    assert [t.track_id for t in session.queue] == [119, 500, 501, 502, 503]
    await _call(hass, "media_next_track")
    assert len(aurral.radio_requests) == 1, "plenty of songs left, so no request yet"
    await _call(hass, "media_next_track")
    await wait_for(lambda: len(session.queue) == 7)
    assert aurral.radio_requests[1] == {"trackIds": ["119"], "exclude": ["119", "500", "501", "502", "503"], "limit": 4}
    assert [t.track_id for t in session.queue][-2:] == [504, 505]
    assert aurral.saved_queues[-1]["streamPaths"][-1] == "/library/stream/90/505"

    # The pool is spent. The next request comes back empty, and the station ends.
    for _ in range(3):
        await _call(hass, "media_next_track")
    await wait_for(lambda: session.station is None)
    assert len(session.queue) == 7 and len(aurral.radio_requests) == 3
    await _call(hass, "media_next_track")
    await hass.async_block_till_done()
    assert len(aurral.radio_requests) == 3 and session.index == 6
    assert not hass.states.get(PLAYER).attributes["supported_features"] & MediaPlayerEntityFeature.NEXT_TRACK


async def test_album_and_artist_radio(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await _radio(hass, library_album_id=57, limit=3)
    assert aurral.radio_requests[-1] == {"albumIds": ["57"], "limit": 3}
    assert [t.track_id for t in session.queue] == [500, 501, 502]
    mbid = "056E4F3E-D505-4DAD-8EC1-D04F521CBB56"
    aurral.radio_junk = [None, "x", {"libraryTrackId": "../1", "libraryAlbumId": 90}, {"libraryTrackId": 500, "libraryAlbumId": 90}]
    await _radio(hass, artist_name="  Daft Punk ", artist_mbid=mbid, limit=2)
    assert aurral.radio_requests[-1] == {"artists": [{"mbid": mbid.lower(), "name": "Daft Punk"}], "limit": 2}
    assert [t.track_id for t in session.queue] == [500, 501], "junk and repeats are dropped"


async def test_radio_errors(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    await _call(hass, "select_source", source="Kitchen")
    with pytest.raises(ServiceValidationError):
        await _radio(hass)
    with pytest.raises(ServiceValidationError):
        await _radio(hass, artist_name="Daft Punk", artist_mbid="not-an-id")
    assert not aurral.radio_requests
    aurral.radio_pool = 0
    with pytest.raises(HomeAssistantError) as err:
        await _radio(hass, artist_name="Nobody")
    assert err.value.translation_key == "radio_empty"
    assert not speaker.urls


@pytest.mark.live
async def test_radio_on_an_aurral_player(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    await _radio(hass, library_album_id=57, library_track_id=119, limit=2)
    command = aurral.commands[-1]["command"]
    assert command["type"] == "play_queue"
    assert [t["libraryTrackId"] for t in command["tracks"]] == [119, 500, 501]
    assert command["tracks"][1]["src"] == "/library/file-stream/90/500"


async def _dj(hass: HomeAssistant, **data: Any) -> Any:
    return await hass.services.async_call(DOMAIN, "play_dj", data, blocking=True, return_response=True)


async def test_dj_set_plays_with_its_breaks(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    assert await _dj(hass, request="  90s rock ") == {"queued": 6, "breaks": 2, "message": "Aurral DJ: 4 songs, 2 breaks."}
    assert aurral.dj_requests == [("request", {"page": "home", "values": {"request": "90s rock"}})]
    assert [t.track_id for t in session.queue] == [711, 600, 601, 712, 602, 603], "the plugin's order is kept"
    assert "/301/711?" in speaker.urls[-1], "the set opens with its first break"
    state = hass.states.get(PLAYER)
    assert state.attributes["media_title"] == "DJ break 1" and state.attributes["media_artist"] == "Aurral DJ"
    await _call(hass, "media_next_track")
    assert "/90/600?" in speaker.urls[-1] and hass.states.get(PLAYER).attributes["media_title"] == "Song 600"
    assert session.station is not None and len(aurral.dj_requests) == 1


async def test_dj_asks_for_the_next_set_when_this_one_is_nearly_done(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await _dj(hass, request="90s rock")
    for _ in range(2):
        await _call(hass, "media_next_track")
    assert len(aurral.dj_requests) == 1, "plenty of the set left, so no request yet"
    await _call(hass, "media_next_track")
    await wait_for(lambda: len(session.queue) == 12)
    assert aurral.dj_requests[1] == aurral.dj_requests[0], "the next set is for the same request"
    # The second set opens with song 603 again. A set stays whole, so each break still leads its own songs.
    assert [t.track_id for t in session.queue][6:] == [721, 603, 604, 722, 605, 606]

    # When the plugin stops answering, the music plays on to the end of the queue.
    aurral.dj_mode = "missing"
    for _ in range(8):
        await _call(hass, "media_next_track")
    await hass.async_block_till_done()
    assert len(aurral.dj_requests) >= 3 and len(session.queue) == 12
    assert "/90/606?" in speaker.urls[-1] and session.index == 11


async def test_dj_own_mix_and_one_set_only(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    aurral.dj_mode = "junk"
    assert (await _dj(hass, keep_going=False))["queued"] == 6, "entries that are not tracks are dropped"
    assert aurral.dj_requests == [("start", {"page": "home"})], "no request means the account's own mix"
    assert session.station is None
    for _ in range(5):
        await _call(hass, "media_next_track")
    await hass.async_block_till_done()
    assert len(aurral.dj_requests) == 1 and len(session.queue) == 6

    # Adding a set to the queue keeps what is there.
    aurral.dj_mode = "ok"
    await _dj(hass, enqueue="add", keep_going=False)
    assert len(session.queue) == 12 and session.index == 5


async def test_dj_errors(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    await _call(hass, "select_source", source="Kitchen")
    with pytest.raises(vol.Invalid):
        await _dj(hass, request="x" * 201)
    with pytest.raises(ServiceValidationError) as bad:
        await _dj(hass, request="rock\nand roll")
    assert bad.value.translation_key == "invalid_input"
    assert not aurral.dj_requests

    for mode, key in (("missing", "dj_unavailable"), ("broken", "dj_failed"), ("breaks_only", "dj_empty"), ("denied", "not_permitted")):
        aurral.dj_mode = mode
        with pytest.raises(HomeAssistantError) as err:
            await _dj(hass)
        assert err.value.translation_key == key, mode
    aurral.dj_mode = "broken"
    with pytest.raises(HomeAssistantError) as err:
        await _dj(hass)
    assert err.value.translation_placeholders == {"message": "DJ: Found no songs to play. Add music to the Library first."}
    assert not speaker.urls


async def test_dj_set_that_is_ready_late_does_not_replace_newer_music(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    """A set takes up to two minutes to build. What the listener starts meanwhile stays."""
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    aurral.dj_gate = asyncio.Event()
    slow = hass.async_create_task(_dj(hass))
    await wait_for(lambda: len(aurral.dj_requests) == 1)

    # The listener starts a radio station while the DJ is still building.
    await _radio(hass, library_album_id=57, library_track_id=119)
    radio = [t.track_id for t in session.queue]
    station, played = session.station, len(speaker.urls)
    assert radio[0] == 119 and "/57/119?" in speaker.urls[-1]

    aurral.dj_gate.set()
    answer = await slow
    await hass.async_block_till_done()
    assert answer["queued"] == 0 and answer["breaks"] == 0 and "dropped" in answer["message"]
    assert [t.track_id for t in session.queue] == radio, "the radio queue is untouched"
    assert session.station is station, "the radio keeps topping itself up"
    assert len(speaker.urls) == played, "the speaker was sent nothing new"
    assert hass.states.get(PLAYER).attributes["media_title"] == "Dandelion"

    # With nothing else started, the next set plays as before.
    aurral.dj_gate = None
    assert (await _dj(hass))["queued"] == 6
    assert hass.states.get(PLAYER).attributes["media_title"] == "DJ break 1"


async def test_dj_asked_twice_plays_the_newer_set_only(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    aurral.dj_gate = asyncio.Event()
    first = hass.async_create_task(_dj(hass, request="90s rock"))
    await wait_for(lambda: len(aurral.dj_requests) == 1)
    second = hass.async_create_task(_dj(hass, request="reggae"))
    await wait_for(lambda: len(aurral.dj_requests) == 2)
    aurral.dj_gate.set()
    answers = [await first, await second]
    await hass.async_block_till_done()
    assert [a["queued"] for a in answers] == [0, 6], "the older request gives way"
    assert len(session.queue) == 6 and hass.states.get(PLAYER).attributes["media_title"] == "DJ break 1"

    # A failed request leaves the music alone, and so does a set that is ready after it.
    aurral.dj_gate = asyncio.Event()
    late = hass.async_create_task(_dj(hass))
    await wait_for(lambda: len(aurral.dj_requests) == 3)
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    album = [t.track_id for t in session.queue]
    aurral.dj_gate.set()
    assert (await late)["queued"] == 0
    assert [t.track_id for t in session.queue] == album


@pytest.mark.live
async def test_dj_on_an_aurral_player(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    assert (await _dj(hass, request="90s rock"))["breaks"] == 2
    command = aurral.commands[-1]["command"]
    assert command["type"] == "play_queue"
    assert [t["libraryTrackId"] for t in command["tracks"]] == [711, 600, 601, 712, 602, 603]
    assert command["tracks"][0]["src"] == "/library/file-stream/301/711"


OFFICE = "media_player.office"


async def _second_speaker(hass: HomeAssistant) -> FakeSpeaker:
    office = FakeSpeaker()
    office.entity_id = OFFICE
    office._attr_name = "Office"
    await hass.data[DATA_COMPONENT].async_add_entities([office])
    await hass.async_block_till_done()
    return office


async def test_switching_speakers_moves_the_music(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, kitchen = rig
    session = _session(entry)
    office = await _second_speaker(hass)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    kitchen.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    await _call(hass, "media_next_track")
    kitchen.set(MediaPlayerState.BUFFERING)
    kitchen.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    session._played, session._playing_since = 71.0, None

    await session.async_set_target(OFFICE)
    assert ("stop", None) in kitchen.calls, "the old speaker stops"
    assert session.target == OFFICE and session.active and session.index == 1
    assert len(office.urls) == 1 and "/57/120?" in office.urls[0], "the same song starts on the new speaker"
    assert not any(c[0] == "seek" for c in office.calls), "the seek waits for the speaker to play"
    office.set(MediaPlayerState.PLAYING)
    await wait_for(lambda: any(c[0] == "seek" for c in office.calls))
    position = next(c[1] for c in office.calls if c[0] == "seek")
    assert 71.0 <= position < 73.0 and session.elapsed >= 71.0
    assert hass.states.get(PLAYER).attributes["media_title"] == "So Cool"
    assert [t.track_id for t in session.queue] == [119, 120], "the queue is kept"

    # The old speaker going idle after the move changes nothing.
    kitchen.set(MediaPlayerState.IDLE)
    await hass.async_block_till_done()
    assert session.active and len(office.urls) == 1


async def test_switching_speakers_while_paused_stays_silent(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, kitchen = rig
    session = _session(entry)
    office = await _second_speaker(hass)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    kitchen.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    session._played = 40.0
    session._playing_since = None
    await _call(hass, "media_pause")

    await session.async_set_target(OFFICE)
    assert not office.urls and not session.active, "paused music does not start by itself"
    await session.async_play()
    assert "/57/119?" in office.urls[-1]
    office.set(MediaPlayerState.PLAYING)
    await wait_for(lambda: any(c[0] == "seek" for c in office.calls))
    assert 40.0 <= next(c[1] for c in office.calls if c[0] == "seek") < 42.0


async def test_switching_speakers_edge_cases(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, kitchen = rig
    session = _session(entry)
    office = await _second_speaker(hass)
    await _call(hass, "select_source", source="Kitchen")

    # Nothing playing: the switch starts nothing.
    await session.async_set_target(OFFICE)
    assert not office.urls and not session.active
    await session.async_set_target(SPEAKER)

    # One second in: the song starts over, with no seek.
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    kitchen.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    session._played, session._playing_since = 1.0, None
    await session.async_set_target(OFFICE)
    office.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert len(office.urls) == 1 and not any(c[0] == "seek" for c in office.calls)

    # Past the half-way mark the play was counted on the old speaker. It is not counted twice.
    session._played, session._playing_since = 150.0, None
    await session.async_set_target(SPEAKER)
    await wait_for(lambda: sum(kind == "play-events" for kind, _ in aurral.play_events) == 1)
    kitchen.set(MediaPlayerState.BUFFERING)
    kitchen.set(MediaPlayerState.PLAYING)
    await wait_for(lambda: any(c[0] == "seek" for c in kitchen.calls))
    session._grace_until = 0
    session._played = 189.0
    kitchen.set(MediaPlayerState.IDLE)
    await wait_for(lambda: session.index == 1)
    await hass.async_block_till_done()
    assert sum(kind == "play-events" for kind, _ in aurral.play_events) == 1

    # Leaving speakers for no speaker stops the music and moves nothing.
    await session.async_set_target(None)
    assert not session.active and session.target is None


def _report_position(speaker: FakeSpeaker, position: float) -> None:
    speaker._attr_media_position = position
    speaker._attr_media_position_updated_at = dt_util.utcnow()
    speaker.async_write_ha_state()


async def test_a_speaker_that_stays_playing_still_advances(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    """Some speakers loop a song or play on from a queue of their own, and never go idle."""
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    assert speaker.calls[-1][1]["enqueue"] == "replace", "the speaker drops any queue of its own"
    speaker.set(MediaPlayerState.PLAYING)
    _report_position(speaker, 0)
    await hass.async_block_till_done()
    session._grace_until = 0
    assert session._end_timer is not None

    # Mid-song position reports change nothing, even one back at the start.
    session._played, session._playing_since = 60.0, None
    _report_position(speaker, 61)
    _report_position(speaker, 0)
    await hass.async_block_till_done()
    assert session.index == 0 and len(speaker.urls) == 1

    # At the end the speaker starts over without going idle. That is the end of our song.
    session._played = 189.0
    _report_position(speaker, 0)
    await wait_for(lambda: len(speaker.urls) == 2)
    assert session.index == 1 and "/57/120?" in speaker.urls[-1]
    assert hass.states.get(PLAYER).attributes["media_title"] == "So Cool"
    await wait_for(lambda: any(kind == "play-events" for kind, _ in aurral.play_events))


def _report_content(speaker: FakeSpeaker, content_id: str) -> None:
    speaker._attr_media_content_id = content_id
    speaker.async_write_ha_state()


async def test_a_speaker_that_plays_a_song_of_its_own_hands_back_at_once(
    hass: HomeAssistant, aurral: FakeAurral, rig: Any
) -> None:
    """Music Assistant's autoplay starts its own pick when our song ends, and reports no position."""
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    session._grace_until = 0

    # A content ID of the speaker's own, before it has ever named our stream, proves nothing.
    session._played, session._playing_since = 189.0, None
    _report_content(speaker, "library://track/9100")
    await hass.async_block_till_done()
    assert session.index == 0 and len(speaker.urls) == 1

    # The speaker names our stream, the way Music Assistant wraps it.
    session._played = 0.0
    _report_content(speaker, f"builtin://track/{speaker.urls[-1]}")
    await hass.async_block_till_done()
    assert session._named_ours and session.index == 0

    # Something else mid-song is not the end of our song.
    session._played = 60.0
    _report_content(speaker, "library://track/9100")
    await hass.async_block_till_done()
    assert session.index == 0 and len(speaker.urls) == 1

    # Near the end it is. The next song starts without waiting for the overrun timer.
    _report_content(speaker, f"builtin://track/{speaker.urls[-1]}")
    session._played = 189.0
    _report_content(speaker, "spotify://track/7dL2kSVsBelmkQHbkNkx1l")
    await wait_for(lambda: len(speaker.urls) == 2)
    assert session.index == 1 and "/57/120?" in speaker.urls[-1]
    assert not session._named_ours, "the next song starts with a clean slate"
    assert hass.states.get(PLAYER).attributes["media_title"] == "So Cool"
    await wait_for(lambda: any(kind == "play-events" for kind, _ in aurral.play_events))


async def test_a_silent_overrun_advances_as_a_last_resort(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()

    # The timer fires early after a pause moved the end. It waits again.
    session._played = 100.0
    session._overrun(None)
    await hass.async_block_till_done()
    assert session.index == 0 and session._end_timer is not None

    # Past the length of the song, with the speaker still "playing" and saying nothing.
    session._played = 200.0
    session._overrun(None)
    await wait_for(lambda: len(speaker.urls) == 2)
    assert session.index == 1

    # Pausing disarms the timer. Unloading does too.
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    await _call(hass, "media_pause")
    assert session._end_timer is None


async def test_song_length_falls_back_to_what_the_speaker_reports(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:
    entry, speaker = rig
    session = _session(entry)
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    session.queue[0] = dataclasses.replace(session.queue[0], duration=None)
    assert session.duration is None
    speaker._attr_media_duration = 169
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    assert session.duration == 169.0 and hass.states.get(PLAYER).attributes["media_duration"] == 169.0
