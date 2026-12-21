"""The queue view: read, jump, and remove on speakers and Aurral players."""

from __future__ import annotations

from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry

from homeassistant.components.media_player import MediaPlayerState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from custom_components.aurral.const import DOMAIN
from custom_components.aurral.player import PlayerState

from .conftest import TRACK, FakeAurral, player_state, wait_for
from .test_speakers import PLAYER, _call, rig  # noqa: F401 - rig is a fixture


async def _queue(hass: HomeAssistant) -> dict[str, Any]:
    return await hass.services.async_call(DOMAIN, "get_queue", {}, blocking=True, return_response=True)


async def _do(hass: HomeAssistant, service: str, index: int) -> None:
    await hass.services.async_call(DOMAIN, service, {"index": index}, blocking=True)
    await hass.async_block_till_done()


async def test_saved_queue_is_read_only(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:  # noqa: F811
    queue = await _queue(hass)
    assert queue["mode"] == "saved" and queue["editable"] is False and queue["total"] == 2
    assert queue["tracks"][0]["title"] == "Dandelion" and queue["tracks"][0]["is_current"] is True
    assert queue["tracks"][0]["image_path"] == "/api/library/albums/57/cover"
    with pytest.raises(HomeAssistantError):
        await _do(hass, "queue_jump", 1)
    with pytest.raises(HomeAssistantError):
        await _do(hass, "queue_remove", 1)


async def test_speaker_queue_jump_and_remove(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:  # noqa: F811
    entry, speaker = rig
    session = entry.runtime_data.speakers
    await _call(hass, "select_source", source="Kitchen")
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 119, "enqueue": "add"}, blocking=True)
    speaker.set(MediaPlayerState.PLAYING)
    await hass.async_block_till_done()
    before = hass.states.get(PLAYER).attributes["queue_signature"]

    queue = await _queue(hass)
    assert queue["mode"] == "speaker" and queue["editable"] is True and queue["total"] == 3
    assert [(t["index"], t["title"], t["is_current"]) for t in queue["tracks"]] == [
        (0, "Dandelion", True), (1, "So Cool", False), (2, "Dandelion", False)]

    await _do(hass, "queue_jump", 2)
    assert "/57/119?" in speaker.urls[-1] and session.index == 2
    assert hass.states.get(PLAYER).attributes["queue_signature"] != before, "the card is told the queue moved"

    await _do(hass, "queue_remove", 0)
    assert [t.track_id for t in session.queue] == [120, 119] and session.index == 1
    assert len(speaker.urls) == 2, "removing an earlier entry does not restart playback"

    await _do(hass, "queue_remove", 1)
    assert [t.track_id for t in session.queue] == [120] and not session.active, "removing the last, playing entry stops"
    await wait_for(lambda: aurral.saved_queues[-1]["streamPaths"] == ["/library/stream/57/120"])

    with pytest.raises(HomeAssistantError):
        await _do(hass, "queue_jump", 5)


@pytest.mark.live
async def test_aurral_player_queue_jump_and_remove(hass: HomeAssistant, aurral: FakeAurral, rig: Any) -> None:  # noqa: F811
    third = {**TRACK, "entryId": "e3", "id": "121", "title": "Third"}
    second = {**TRACK, "entryId": "e2", "id": "120", "title": "So Cool"}
    # A shuffled window that starts 40 entries into a long queue.
    await aurral.push({"type": "player_state", "fromClientId": "browser-1", "state": player_state(
        revision=7, windowStart=40, queue=[TRACK, second, third], playbackOrder=[2, 0, 1], currentIndex=1)})
    await wait_for(lambda: hass.states.get(PLAYER).attributes["queue_signature"] == "player:7:41:3")

    queue = await _queue(hass)
    assert queue["mode"] == "aurral_player" and queue["editable"] is True
    assert [(t["index"], t["title"], t["is_current"]) for t in queue["tracks"]] == [
        (0, "Third", False), (1, "Dandelion", True), (2, "So Cool", False)]

    await _do(hass, "queue_jump", 2)
    assert aurral.commands[-1]["command"] == {"type": "skip_to", "playbackIndex": 42, "revision": 7}
    await _do(hass, "queue_remove", 0)
    assert aurral.commands[-1]["command"] == {"type": "remove_entry", "entryId": "e3", "revision": 7}
    with pytest.raises(HomeAssistantError):
        await _do(hass, "queue_jump", 3)


def test_play_order_is_only_trusted_when_complete() -> None:
    good = PlayerState.parse(player_state(playbackOrder=[1, 0]), None, 1.0)
    assert [t.title for t in good.play_order] == ["So Cool", "Dandelion"]
    for bad_order in ([0, 2], [0, -1], [True, 0], "01", None):
        state = PlayerState.parse(player_state(playbackOrder=bad_order), None, 1.0)
        assert state is not None and state.play_order == ()
    broken_entry = PlayerState.parse(player_state(queue=[TRACK, {"title": "no ids"}], playbackOrder=[0, 1]), None, 1.0)
    assert broken_entry.play_order == (), "a dropped entry would shift every index"
    compact = PlayerState.parse(player_state(queueIncluded=False, queue=None, currentIndex=1, revision=2), good, 2.0)
    assert [t.title for t in compact.play_order] == ["So Cool", "Dandelion"] and compact.current_index == 1
    assert PlayerState.parse(player_state(revision=-1), None, 1.0) is None
    assert PlayerState.parse(player_state(windowStart="0"), None, 1.0) is None
