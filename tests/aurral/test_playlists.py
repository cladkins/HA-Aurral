"""Playlists: the account's own, and other users' through the admin API key."""

from __future__ import annotations

from typing import Any

import aiohttp
import pytest
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.components.diagnostics import get_diagnostics_for_config_entry

from homeassistant.components.media_player import DATA_COMPONENT
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from custom_components.aurral.api import AurralClient, AurralPermissionError
from custom_components.aurral.const import DOMAIN

from .conftest import ADMIN_KEY, API_KEY, AUDIO, PASSWORD, PNG, USERNAME, FakeAurral, wait_for
from .test_speakers import HA_URL, PLAYER, SPEAKER, FakeSpeaker, _call


async def _entry(hass: HomeAssistant, aurral: FakeAurral, *, admin: bool = True, password: str | None = None) -> MockConfigEntry:
    hass.config.internal_url = HA_URL
    data = {"url": aurral.url, "api_key": API_KEY, "username": USERNAME}
    if password:
        data["password"] = password
    options: dict[str, Any] = {"speakers": [SPEAKER], "stream_format": "original"}
    if admin:
        options.update({"admin_api_key": ADMIN_KEY, "playlist_users": "mom, kid"})
    entry = MockConfigEntry(domain=DOMAIN, title=f"Aurral ({USERNAME})", data=data, options=options)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _speaker(hass: HomeAssistant) -> FakeSpeaker:
    speaker = FakeSpeaker()
    await hass.data[DATA_COMPONENT].async_add_entities([speaker])
    await hass.async_block_till_done()
    await _call(hass, "select_source", source="Kitchen")
    return speaker


async def _browse(hass: HomeAssistant) -> list[dict[str, Any]]:
    result = await hass.services.async_call(DOMAIN, "browse_playlists", {}, blocking=True, return_response=True)
    return result["playlists"]


async def test_lists_own_playlists_and_the_configured_users(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _entry(hass, aurral)
    rows = await _browse(hass)
    assert [(r["name"], r["owner"], r["via_admin_key"]) for r in rows] == [
        ("HA Mix", "homeassistant", False), ("Kid Jams", "kid", True), ("Mom's Favorites", "Mom", True)]
    assert all(r["name"] != "Dad Rock" for r in rows), "a user who was not listed stays private"
    assert rows[2]["image_path"] == "/api/playlists/artwork/pl-mom" and rows[2]["track_count"] == 3
    await hass.config_entries.async_unload(entry.entry_id)


async def test_without_an_admin_key_only_own_playlists(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _entry(hass, aurral, admin=False)
    assert [r["name"] for r in await _browse(hass)] == ["HA Mix"]
    assert not aurral.admin_requests
    speaker = await _speaker(hass)
    await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-ha"}, blocking=True)
    assert f"/api/aurral/stream_job/{entry.entry_id}/job-ha?" in speaker.urls[-1]
    assert entry.runtime_data.job_access == {"job-ha": False}, "own playlist tracks use the account's own key"
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-mom"}, blocking=True)
    await hass.config_entries.async_unload(entry.entry_id)


async def test_plays_another_users_playlist_on_a_speaker(
    hass: HomeAssistant, aurral: FakeAurral, hass_client_no_auth: Any, hass_client: Any
) -> None:
    entry = await _entry(hass, aurral)
    speaker = await _speaker(hass)
    await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-mom"}, blocking=True)
    session = entry.runtime_data.speakers
    assert [(t.title, t.in_library, t.job_id, t.admin) for t in session.queue] == [
        ("Dandelion", True, None, False), ("Only Hers", False, "job-2", True)], "no file and bad IDs are skipped"
    assert f"/api/aurral/stream/{entry.entry_id}/57/119?" in speaker.urls[-1], "a library file needs no admin key"

    await _call(hass, "media_next_track")
    url = speaker.urls[-1]
    assert url.startswith(f"{HA_URL}/api/aurral/stream_job/{entry.entry_id}/job-2?authSig=")
    assert ADMIN_KEY not in url and API_KEY not in url
    client = await hass_client_no_auth()
    response = await client.get(url.removeprefix(HA_URL))
    assert response.status == 200 and await response.read() == AUDIO
    assert ("GET", "/api/playlists/stream/job-2") in aurral.admin_requests

    # A signed-in Home Assistant user cannot use the relay to read other playlist tracks.
    authed = await hass_client()
    base = f"/api/aurral/stream_job/{entry.entry_id}"
    assert (await authed.get(f"{base}/job-d")).status == 404, "dad was not listed"
    assert (await authed.get(f"{base}/job-3")).status == 404, "never listed as playable"
    assert (await authed.get(f"{base}/..%2F..%2Fsettings")).status in (400, 404)

    # Artwork: the admin key serves listed playlists only.
    image = f"/api/aurral/image/{entry.entry_id}"
    ok = await authed.get(image, params={"path": "/api/playlists/artwork/pl-mom"})
    assert ok.status == 200 and await ok.read() == PNG
    assert (await authed.get(image, params={"path": "/api/playlists/artwork/pl-dad"})).status == 404

    # Aurral's saved queue belongs to this account, so admin-only tracks stay out of it.
    await wait_for(lambda: aurral.saved_queues and aurral.saved_queues[-1]["streamPaths"] == ["/library/stream/57/119"])
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-dad"}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "../x"}, blocking=True)

    assert all(method == "GET" for method, _ in aurral.admin_requests), "the admin key never writes"
    assert aurral.keys_in_urls == 0
    await hass.config_entries.async_unload(entry.entry_id)


async def test_aurral_player_gets_only_tracks_it_can_read(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _entry(hass, aurral, password=PASSWORD)
    await wait_for(lambda: hass.states.get(PLAYER).state == "playing")
    await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-mom"}, blocking=True)
    command = aurral.commands[-1]["command"]
    assert command["type"] == "play_queue" and [t["title"] for t in command["tracks"]] == ["Dandelion"]
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-kid"}, blocking=True)
    await hass.services.async_call(DOMAIN, "play_playlist", {"playlist_id": "pl-ha"}, blocking=True)
    own = aurral.commands[-1]["command"]["tracks"][0]
    assert own["src"] == "/playlists/stream/job-ha" and own["id"] == "job-ha"
    await hass.config_entries.async_unload(entry.entry_id)


async def test_options_flow_checks_the_admin_key(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _entry(hass, aurral, admin=False)

    async def submit(playlists: dict[str, Any], speakers: list[str] | None = None) -> Any:
        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["step_id"] == "init"
        return await hass.config_entries.options.async_configure(
            result["flow_id"],
            {"speakers_section": {"speakers": speakers or [], "stream_format": "original"}, "playlists_section": playlists},
        )

    result = await submit({"playlist_users": ["mom"]})
    assert result["errors"] == {"admin_api_key": "admin_key_required"}
    result = await submit({"playlist_users": ["mom"], "admin_api_key": API_KEY})
    assert result["errors"] == {"admin_api_key": "not_admin_key"}
    result = await submit({"playlist_users": ["mom"], "admin_api_key": "wrong"})
    assert result["errors"] == {"admin_api_key": "invalid_admin_key"}
    # One name per entry is the intended way. A pasted comma list still works.
    result = await submit({"playlist_users": [" Mom", "kid, mom"], "admin_api_key": ADMIN_KEY}, [SPEAKER])
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options == {"speakers": [SPEAKER], "stream_format": "original",
                             "admin_api_key": ADMIN_KEY, "playlist_users": ["mom", "kid"]}
    assert entry.runtime_data.playlist_users == ("mom", "kid")
    result = await submit({})
    await hass.async_block_till_done()
    assert "admin_api_key" not in entry.options, "clearing the field removes the key"
    assert all(method == "GET" for method, _ in aurral.admin_requests)
    await hass.config_entries.async_unload(entry.entry_id)


async def test_admin_key_is_redacted_and_read_only(hass: HomeAssistant, aurral: FakeAurral, hass_client: Any,
                                                   caplog: pytest.LogCaptureFixture) -> None:
    entry = await _entry(hass, aurral)
    await _browse(hass)
    diagnostics = await get_diagnostics_for_config_entry(hass, hass_client, entry)
    assert ADMIN_KEY not in str(diagnostics) and diagnostics["playlists"] == {"admin_key_configured": True, "playlist_user_count": 2}
    ours = "\n".join(r.getMessage() for r in caplog.records if r.name.startswith("custom_components.aurral"))
    assert ADMIN_KEY not in ours
    async with aiohttp.ClientSession() as session:
        reader = AurralClient(session, aurral.url, ADMIN_KEY, read_only=True)
        for call in (reader.request_track(artist="A", title="B"), reader.save_play_queue(["/library/stream/1/1"], 0, 0, "x"),
                     reader.login("admin", "x"), reader.record_play({"title": "A", "artist": "B"})):
            with pytest.raises(AurralPermissionError):
                await call
    assert all(method == "GET" for method, _ in aurral.admin_requests)
    await hass.config_entries.async_unload(entry.entry_id)


async def test_playlists_sensor_counts_and_names_missing_users(hass: HomeAssistant, aurral: FakeAurral) -> None:
    hass.config.internal_url = HA_URL
    entry = MockConfigEntry(
        domain=DOMAIN, title=f"Aurral ({USERNAME})",
        data={"url": aurral.url, "api_key": API_KEY, "username": USERNAME},
        # Options saved by version 0.5.0 hold the usernames as one comma-separated string.
        options={"admin_api_key": ADMIN_KEY, "playlist_users": "mom, kid, grandma"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.playlist_users == ("mom", "kid", "grandma")
    state = hass.states.get("sensor.aurral_homeassistant_playlists")
    assert state.state == "3"
    assert state.attributes["by_owner"] == {"homeassistant": 1, "kid": 1, "Mom": 1}
    assert state.attributes["users_without_playlists"] == ["grandma"], "a typo in a username shows up here"
    assert ADMIN_KEY not in str(state.attributes)
    await hass.config_entries.async_unload(entry.entry_id)

    plain = await _entry(hass, aurral, admin=False)
    # Both entries share one title in this test, so the second sensor gets a suffix.
    states = [s for s in hass.states.async_all("sensor") if s.entity_id.startswith("sensor.aurral_homeassistant_playlists")]
    assert sorted(s.state for s in states if s.state != "unavailable") == ["1"]
    await hass.config_entries.async_unload(plain.entry_id)


async def test_search_finds_playlists_by_name_and_owner(hass: HomeAssistant, aurral: FakeAurral) -> None:
    entry = await _entry(hass, aurral)

    async def find(query: str) -> list[str]:
        result = await hass.services.async_call(DOMAIN, "search", {"query": query}, blocking=True, return_response=True)
        assert "tracks" in result and "albums" in result, "songs and albums still come back"
        return [row["name"] for row in result["playlists"]]

    assert await find("favorites") == ["Mom's Favorites"]
    assert await find("MOM") == ["Mom's Favorites"], "the owner's name matches too, in any case"
    assert await find("kid jams") == ["Kid Jams"]
    assert await find("mix") == ["HA Mix"]
    assert await find("rock") == [], "a user who was not listed stays private in search"
    assert await find("zzz") == []
    result = await hass.services.async_call(DOMAIN, "search", {"query": "kid"}, blocking=True, return_response=True)
    row = result["playlists"][0]
    assert row["playlist_id"] == "pl-kid" and row["image_path"] == "/api/playlists/artwork/pl-kid"
    assert ADMIN_KEY not in str(result)
    await hass.config_entries.async_unload(entry.entry_id)
