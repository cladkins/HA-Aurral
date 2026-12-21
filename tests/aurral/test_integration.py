"""Setup, entities, services, diagnostics, and the artwork view."""

from __future__ import annotations

from typing import Any

import pytest
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.components.diagnostics import get_diagnostics_for_config_entry

from homeassistant.components.media_player import MediaPlayerEntityFeature
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from custom_components.aurral.const import DOMAIN

from .conftest import API_KEY, PASSWORD, PNG, USERNAME, FakeAurral, wait_for

PLAYER = "media_player.aurral_homeassistant"


async def _setup(hass: HomeAssistant, aurral: FakeAurral, *, password: str | None = PASSWORD) -> MockConfigEntry:
    data = {"url": aurral.url, "api_key": API_KEY, "username": USERNAME}
    if password:
        data["password"] = password
    entry = MockConfigEntry(domain=DOMAIN, title=f"Aurral ({USERNAME})", data=data)
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def live(hass: HomeAssistant, aurral: FakeAurral) -> Any:
    entry = await _setup(hass, aurral)
    assert entry.state is ConfigEntryState.LOADED
    await wait_for(lambda: hass.states.get(PLAYER).state == "playing")
    yield entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


async def test_live_media_player_state(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry) -> None:
    state = hass.states.get(PLAYER)
    attrs = state.attributes
    assert (attrs["media_title"], attrs["media_artist"], attrs["media_album_name"]) == ("Dandelion", "Oliver Hazard", "The Flood")
    assert attrs["media_position"] == 54.3 and attrs["media_duration"] == 190.7
    assert attrs["volume_level"] == 0.7 and attrs["source"] == "Firefox on Mac"
    assert attrs["media_content_id"] == "aurral:track:57:119"
    assert "/api/media_player_proxy/" in attrs["entity_picture"]
    features = attrs["supported_features"]
    for flag in (MediaPlayerEntityFeature.PLAY, MediaPlayerEntityFeature.PAUSE, MediaPlayerEntityFeature.SEEK,
                 MediaPlayerEntityFeature.NEXT_TRACK, MediaPlayerEntityFeature.PREVIOUS_TRACK,
                 MediaPlayerEntityFeature.VOLUME_SET, MediaPlayerEntityFeature.PLAY_MEDIA):
        assert features & flag
    assert hass.states.get("sensor.aurral_homeassistant_active_downloads").state == "3"
    assert hass.states.get("sensor.aurral_homeassistant_queue_length").state == "2"


async def test_media_player_controls(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry) -> None:
    call = hass.services.async_call
    target = {"entity_id": PLAYER}
    await call("media_player", "media_pause", target, blocking=True)
    await call("media_player", "media_play", target, blocking=True)
    await call("media_player", "media_next_track", target, blocking=True)
    await call("media_player", "media_previous_track", target, blocking=True)
    await call("media_player", "media_seek", {**target, "seek_position": 30}, blocking=True)
    await call("media_player", "volume_set", {**target, "volume_level": 0.25}, blocking=True)
    await call("media_player", "volume_mute", {**target, "is_volume_muted": True}, blocking=True)
    await call("media_player", "shuffle_set", {**target, "shuffle": True}, blocking=True)
    assert [c["command"] for c in aurral.commands] == [
        {"type": "pause"}, {"type": "play"}, {"type": "next"}, {"type": "previous"},
        {"type": "seek", "position": 30.0}, {"type": "set_volume", "volume": 0.25},
        {"type": "set_muted", "muted": True}, {"type": "set_shuffle", "enabled": True},
    ]
    aurral.command_ok = False
    with pytest.raises(HomeAssistantError):
        await call("media_player", "media_pause", target, blocking=True)


async def test_play_services_build_queue_from_library(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry) -> None:
    await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)
    command = aurral.commands[-1]["command"]
    assert command["type"] == "play_queue"
    assert [t["title"] for t in command["tracks"]] == ["Dandelion", "So Cool"], "sorted, unplayable track skipped"
    first = command["tracks"][0]
    assert first["src"] == "/library/file-stream/57/119" and first["artwork"] == "/library/albums/57/cover"
    assert first["artist"] == "Oliver Hazard" and first["libraryAlbumId"] == 57 and first["libraryTrackId"] == 119

    await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 120, "enqueue": "next"}, blocking=True)
    command = aurral.commands[-1]["command"]
    assert command["type"] == "queue_next" and [t["id"] for t in command["tracks"]] == ["120"]

    await hass.services.async_call("media_player", "play_media",
                                   {"entity_id": PLAYER, "media_content_type": "track", "media_content_id": "aurral:track:57:119"}, blocking=True)
    assert [t["id"] for t in aurral.commands[-1]["command"]["tracks"]] == ["119"]

    for bad in ("aurral:track:57:../../x", "http://evil.example/a.mp3", "aurral:album:0", "aurral:album:1:2:3"):
        with pytest.raises(ServiceValidationError):
            await hass.services.async_call("media_player", "play_media",
                                           {"entity_id": PLAYER, "media_content_type": "music", "media_content_id": bad}, blocking=True)
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "play_track", {"library_album_id": 57, "library_track_id": 999}, blocking=True)


async def test_search_and_add_track(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry) -> None:
    result = await hass.services.async_call(DOMAIN, "search", {"query": "dandelion"}, blocking=True, return_response=True)
    assert result["config_entry_id"] == live.entry_id
    owned, missing, evil = result["tracks"]
    assert owned["in_library"] and owned["media_content_id"] == "aurral:track:57:119"
    assert owned["image_path"] == "/api/library/albums/57/cover" and owned["duration"] == 190.7
    assert owned["track_mbid"] == "0e3c4a5b-1111-2222-3333-444455556666"
    assert not missing["in_library"] and missing["image_url"] == "https://cdn.example.org/cover.jpg"
    assert evil["in_library"] is False and evil["media_content_id"] is None, "bad IDs from the server are dropped"
    assert "image_url" not in evil and "image_path" not in evil, "non-https and unknown artwork is dropped"
    assert result["albums"][0]["media_content_id"] == "aurral:album:57"

    added = await hass.services.async_call(
        DOMAIN, "add_track",
        {"artist": "Daft Punk", "title": "One More Time", "artist_mbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56"},
        blocking=True, return_response=True)
    assert added == {"queued": True, "already_owned": False, "already_queued": False}
    method, path, body = next(r for r in aurral.requests if r[1] == "/api/library/downloads/track")
    assert body == {"artistName": "Daft Punk", "trackName": "One More Time", "artistMbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56"}

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "add_track", {"artist": "A", "title": "B", "track_mbid": "x"}, blocking=True)
    aurral.download_status = 403
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "add_track", {"artist": "A", "title": "B"}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "search", {"query": "x", "config_entry_id": "nope"}, blocking=True, return_response=True)


async def test_browse_and_search_media(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry, hass_ws_client: Any) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "media_player/browse_media", "entity_id": PLAYER})
    root = (await client.receive_json())["result"]
    assert [c["media_content_id"] for c in root["children"]] == ["aurral:album:57"]
    await client.send_json_auto_id({"type": "media_player/browse_media", "entity_id": PLAYER,
                                    "media_content_type": "album", "media_content_id": "aurral:album:57"})
    album = (await client.receive_json())["result"]
    assert [c["title"] for c in album["children"]] == ["Dandelion", "So Cool"]
    found = await hass.services.async_call("media_player", "search_media", {"entity_id": PLAYER, "search_query": "dandelion"},
                                           blocking=True, return_response=True)
    ids = [item.media_content_id for item in found[PLAYER].result]
    assert ids == ["aurral:track:57:119", "aurral:album:57"]


async def test_artwork_proxy_and_view(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry, hass_client: Any,
                                      hass_client_no_auth: Any) -> None:
    client = await hass_client()
    picture = hass.states.get(PLAYER).attributes["entity_picture"]
    response = await client.get(picture)
    assert response.status == 200 and await response.read() == PNG
    base = f"/api/aurral/image/{live.entry_id}"
    response = await client.get(base, params={"path": "/library/albums/57/cover"})
    assert response.status == 200 and await response.read() == PNG
    for bad in ("/api/settings", "http://169.254.169.254/", "/library/albums/57/cover/../../../settings", ""):
        assert (await client.get(base, params={"path": bad})).status == 400
    assert (await client.get("/api/aurral/image/unknown", params={"path": "/library/albums/57/cover"})).status == 404
    anonymous = await hass_client_no_auth()
    assert (await anonymous.get(base, params={"path": "/library/albums/57/cover"})).status == 401
    assert aurral.keys_in_urls == 0


async def test_key_only_mode(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _setup(hass, aurral, password=None)
    assert entry.state is ConfigEntryState.LOADED
    state = hass.states.get(PLAYER)
    assert state.state == "on" and state.attributes["media_title"] == "Dandelion"
    features = state.attributes["supported_features"]
    assert not features & MediaPlayerEntityFeature.PAUSE and features & MediaPlayerEntityFeature.BROWSE_MEDIA
    assert hass.states.get("sensor.aurral_homeassistant_queue_length").state == "2"
    assert aurral.logins == 0 and not aurral.sockets
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "play_album", {"library_album_id": 57}, blocking=True)


async def test_setup_failures(hass: HomeAssistant, aurral: FakeAurral) -> None:
    aurral.api_version = 3
    entry = await _setup(hass, aurral)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert "version 3" in (entry.reason or "")
    aurral.api_version = 2

    bad_key = MockConfigEntry(domain=DOMAIN, data={"url": aurral.url, "api_key": "wrong", "username": "other"})
    bad_key.add_to_hass(hass)
    await hass.config_entries.async_setup(bad_key.entry_id)
    await hass.async_block_till_done()
    assert bad_key.state is ConfigEntryState.SETUP_ERROR
    assert any(flow["context"]["source"] == "reauth" for flow in hass.config_entries.flow.async_progress())

    down = MockConfigEntry(domain=DOMAIN, data={"url": "http://127.0.0.1:9", "api_key": API_KEY, "username": "x"})
    down.add_to_hass(hass)
    await hass.config_entries.async_setup(down.entry_id)
    await hass.async_block_till_done()
    assert down.state is ConfigEntryState.SETUP_RETRY


async def test_wrong_password_starts_reauth(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _setup(hass, aurral, password="wrong")
    assert entry.state is ConfigEntryState.LOADED
    await wait_for(lambda: any(f["context"]["source"] == "reauth" for f in hass.config_entries.flow.async_progress()))
    assert hass.states.get(PLAYER).state == "on", "falls back to the saved queue"


async def test_diagnostics_redact_secrets(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry, hass_client: Any) -> None:
    diagnostics = await get_diagnostics_for_config_entry(hass, hass_client, live)
    text = str(diagnostics)
    assert API_KEY not in text and PASSWORD not in text and aurral.url not in text and "session-token" not in text
    assert diagnostics["player_channel"]["connected"] is True and diagnostics["player_channel"]["queue_length"] == 2


async def test_secrets_stay_out_of_logs(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry,
                                        caplog: pytest.LogCaptureFixture) -> None:
    await aurral.sockets[0].close(code=4401, message=b"Signed out")
    await wait_for(lambda: aurral.logins >= 2)
    # The fake server's own access log is not ours. Check what the integration logs.
    ours = "\n".join(r.getMessage() for r in caplog.records if r.name.startswith("custom_components.aurral"))
    assert "player channel dropped" in ours or ours == ""
    assert API_KEY not in ours and PASSWORD not in ours and "session-token" not in ours


async def test_browse_albums_and_add_album(hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry) -> None:
    page = await hass.services.async_call(DOMAIN, "browse_albums", {"sort": "played"}, blocking=True, return_response=True)
    assert page["has_more"] is True and page["total"] == 3 and page["page"] == 1
    assert page["albums"] == [{"library_album_id": 57, "title": "The Flood", "artist": "Oliver Hazard",
                               "media_content_id": "aurral:album:57", "image_path": "/api/library/albums/57/cover"}]
    assert aurral.library_queries[-1]["sort"] == "played" and aurral.library_queries[-1]["pageSize"] == "24"
    second = await hass.services.async_call(DOMAIN, "browse_albums", {"page": 2}, blocking=True, return_response=True)
    assert second["has_more"] is False and "sort" not in aurral.library_queries[-1]
    with pytest.raises(Exception):  # noqa: B017, PT011 - the schema rejects an unknown order
        await hass.services.async_call(DOMAIN, "browse_albums", {"sort": "evil; drop"}, blocking=True, return_response=True)

    added = await hass.services.async_call(
        DOMAIN, "add_album",
        {"album_mbid": "48117B90-a16e-34ca-a514-19c702df1158", "album_name": "Discovery",
         "artist_mbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56", "artist_name": "Daft Punk"},
        blocking=True, return_response=True)
    assert added == {"queued": True, "status": "queued"}
    method, path, body = next(r for r in aurral.requests if r[1] == "/api/library/albums/request")
    assert body == {"albumMbid": "48117b90-a16e-34ca-a514-19c702df1158", "albumName": "Discovery",
                    "artistMbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56", "artistName": "Daft Punk"}
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "add_album", {"album_mbid": "nope", "album_name": "A",
                                                             "artist_mbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56", "artist_name": "B"}, blocking=True)
    aurral.download_status = 403
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "add_album", {"album_mbid": "48117b90-a16e-34ca-a514-19c702df1158", "album_name": "A",
                                                             "artist_mbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56", "artist_name": "B"}, blocking=True)


async def test_card_is_served_fresh_and_carries_the_version(
    hass: HomeAssistant, aurral: FakeAurral, live: MockConfigEntry, hass_client_no_auth: Any
) -> None:
    import json
    from pathlib import Path

    root = Path(__file__).parents[2] / "custom_components" / "aurral"
    version = json.loads((root / "manifest.json").read_text())["version"]
    built = (root / "frontend" / "aurral-card.js").read_bytes()
    assert b"AURRAL-CARD" in built
    assert version.encode() in built, "rebuild the card after changing the version"

    client = await hass_client_no_auth()
    response = await client.get("/aurral_static/aurral-card.js?v=0.2.0")
    assert response.status == 200 and await response.read() == built, "an old address still gets the new file"
    assert response.headers["Cache-Control"] == "no-cache", "the browser has to check back every time"
    assert response.headers["Content-Type"].startswith("text/javascript")
    etag = response.headers["ETag"]
    again = await client.get("/aurral_static/aurral-card.js", headers={"If-None-Match": etag})
    assert again.status == 304 and await again.read() == b""
    changed = await client.get("/aurral_static/aurral-card.js", headers={"If-None-Match": '"other"'})
    assert changed.status == 200

    assert hass.states.get(PLAYER).attributes["integration_version"] == version
