"""Aurral actions: search, add a track, play a track or album."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .api import (
    ALBUM_SORTS,
    AurralError,
    AurralPermissionError,
    InvalidInput,
    validate_image_path,
    validate_library_id,
    validate_mbid,
)
from .const import (
    DOMAIN,
    SERVICE_ADD_ALBUM,
    SERVICE_ADD_TRACK,
    SERVICE_BROWSE_ALBUMS,
    SERVICE_BROWSE_PLAYLISTS,
    SERVICE_GET_QUEUE,
    SERVICE_PLAY_ALBUM,
    SERVICE_PLAY_DJ,
    SERVICE_PLAY_PLAYLIST,
    SERVICE_PLAY_RADIO,
    SERVICE_PLAY_TRACK,
    SERVICE_QUEUE_JUMP,
    SERVICE_QUEUE_REMOVE,
    SERVICE_SEARCH,
)
from . import dj as dj_ops, playlists as playlist_ops, queue as queue_ops, radio as radio_ops
from .playback import async_play_tracks
from .coordinator import AurralConfigEntry, AurralData
from .playback import album_media_id, async_play, track_media_id

ATTR_ENTRY = "config_entry_id"
_TEXT = vol.All(cv.string, vol.Length(min=1, max=300))
_ID = vol.All(vol.Coerce(int), vol.Range(min=1))
_ENTRY = {vol.Optional(ATTR_ENTRY): cv.string}

SEARCH_SCHEMA = vol.Schema(
    {**_ENTRY, vol.Required("query"): _TEXT, vol.Optional("limit", default=8): vol.All(vol.Coerce(int), vol.Range(min=1, max=25))}
)
ADD_TRACK_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Required("artist"): _TEXT,
        vol.Required("title"): _TEXT,
        vol.Optional("album"): _TEXT,
        vol.Optional("artist_mbid"): cv.string,
        vol.Optional("album_mbid"): cv.string,
        vol.Optional("track_mbid"): cv.string,
    }
)
_ENQUEUE = vol.Optional("enqueue", default="replace")
_ENQUEUE_VALUES = vol.In(["replace", "play", "next", "add"])
PLAY_TRACK_SCHEMA = vol.Schema(
    {**_ENTRY, vol.Required("library_album_id"): _ID, vol.Required("library_track_id"): _ID, _ENQUEUE: _ENQUEUE_VALUES}
)
PLAY_ALBUM_SCHEMA = vol.Schema(
    {**_ENTRY, vol.Required("library_album_id"): _ID, vol.Optional("shuffle", default=False): cv.boolean, _ENQUEUE: _ENQUEUE_VALUES}
)


PLAY_PLAYLIST_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Required("playlist_id"): vol.All(cv.string, vol.Length(min=1, max=128)),
        vol.Optional("shuffle", default=False): cv.boolean,
        _ENQUEUE: _ENQUEUE_VALUES,
    }
)
PLAY_RADIO_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Optional("library_track_id"): _ID,
        vol.Optional("library_album_id"): _ID,
        vol.Optional("artist_name"): _TEXT,
        vol.Optional("artist_mbid"): cv.string,
        vol.Optional("limit", default=radio_ops.DEFAULT_LIMIT): vol.All(vol.Coerce(int), vol.Range(min=1, max=100)),
        _ENQUEUE: _ENQUEUE_VALUES,
    }
)
PLAY_DJ_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Optional("request"): vol.All(cv.string, vol.Length(max=200)),
        vol.Optional("keep_going", default=True): cv.boolean,
        _ENQUEUE: _ENQUEUE_VALUES,
    }
)
ADD_ALBUM_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Required("album_mbid"): cv.string,
        vol.Required("album_name"): _TEXT,
        vol.Required("artist_mbid"): cv.string,
        vol.Required("artist_name"): _TEXT,
    }
)
BROWSE_ALBUMS_SCHEMA = vol.Schema(
    {
        **_ENTRY,
        vol.Optional("page", default=1): vol.All(vol.Coerce(int), vol.Range(min=1, max=10000)),
        vol.Optional("page_size", default=24): vol.All(vol.Coerce(int), vol.Range(min=1, max=100)),
        vol.Optional("sort", default="default"): vol.In(ALBUM_SORTS),
    }
)
GET_QUEUE_SCHEMA = vol.Schema({**_ENTRY})
QUEUE_INDEX_SCHEMA = vol.Schema(
    {**_ENTRY, vol.Required("index"): vol.All(vol.Coerce(int), vol.Range(min=0, max=999))}
)


def _entry_data(hass: HomeAssistant, call: ServiceCall) -> tuple[AurralConfigEntry, AurralData]:
    entry_id = call.data.get(ATTR_ENTRY)
    loaded = [
        entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.state is ConfigEntryState.LOADED
    ]
    if entry_id is not None:
        loaded = [entry for entry in loaded if entry.entry_id == entry_id]
    if len(loaded) != 1:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="entry_not_found" if not loaded else "entry_ambiguous",
        )
    return loaded[0], loaded[0].runtime_data


def _opt_id(value: Any) -> int | None:
    try:
        return validate_library_id(value)
    except InvalidInput:
        return None


def _opt_mbid(value: Any) -> str | None:
    try:
        return validate_mbid(value)
    except InvalidInput:
        return None


def _str(value: Any) -> str | None:
    return value[:300] if isinstance(value, str) and value else None


def _image(value: Any) -> dict[str, str]:
    """Split artwork into a public https URL or a proxied Aurral path."""
    if not isinstance(value, str) or not value:
        return {}
    if value.startswith("https://") and len(value) <= 1000:
        return {"image_url": value}
    try:
        return {"image_path": validate_image_path(value)}
    except InvalidInput:
        return {}


def shape_albums(raw: dict[str, Any]) -> list[dict[str, Any]]:
    """Reduce a library album page to validated fields the card uses."""
    artists = {}
    for artist in raw.get("artists") if isinstance(raw.get("artists"), list) else []:
        if isinstance(artist, dict) and _str(artist.get("name")):
            artists[str(artist.get("id"))] = _str(artist.get("name"))
    albums = []
    for item in raw.get("albums") if isinstance(raw.get("albums"), list) else []:
        if not isinstance(item, dict):
            continue
        album_id, title = _opt_id(item.get("id")), _str(item.get("title"))
        if album_id is None or title is None:
            continue
        artist = artists.get(str(item.get("artistId"))) or _str(item.get("albumArtist")) or _str(item.get("artistName"))
        albums.append(
            {
                "library_album_id": album_id,
                "title": title,
                "artist": artist,
                "media_content_id": album_media_id(album_id),
                "image_path": f"/api/library/albums/{album_id}/cover",
            }
        )
    return albums


def shape_search(raw: dict[str, Any], limit: int) -> dict[str, Any]:
    """Reduce Aurral search results to validated fields the card uses."""

    def items(key: str) -> list[dict[str, Any]]:
        value = raw.get(key)
        return [item for item in value if isinstance(item, dict)][:limit] if isinstance(value, list) else []

    tracks = []
    for item in items("tracks"):
        album_id, track_id = _opt_id(item.get("libraryAlbumId")), _opt_id(item.get("libraryTrackId"))
        playable = bool(item.get("inLibrary")) and album_id is not None and track_id is not None
        tracks.append(
            {
                "title": _str(item.get("title")),
                "artist": _str(item.get("artistName")),
                "album": _str(item.get("albumTitle")),
                "in_library": playable,
                "library_album_id": album_id if playable else None,
                "library_track_id": track_id if playable else None,
                "media_content_id": track_media_id(album_id, track_id) if playable else None,
                "track_mbid": _opt_mbid(item.get("trackMbid")),
                "album_mbid": _opt_mbid(item.get("albumMbid")),
                "artist_mbid": _opt_mbid(item.get("artistMbid")),
                "duration": item["durationMs"] / 1000 if isinstance(item.get("durationMs"), (int, float)) and not isinstance(item.get("durationMs"), bool) else None,
                **_image(item.get("coverUrl")),
            }
        )
    albums = []
    for item in items("albums"):
        album_id = _opt_id(item.get("libraryId"))
        playable = bool(item.get("inLibrary")) and album_id is not None
        albums.append(
            {
                "title": _str(item.get("title")),
                "artist": _str(item.get("artistName")),
                "in_library": playable,
                "library_album_id": album_id if playable else None,
                "media_content_id": album_media_id(album_id) if playable else None,
                "album_mbid": _opt_mbid(item.get("id")),
                "artist_mbid": _opt_mbid(item.get("artistMbid")),
                **_image(item.get("coverUrl")),
            }
        )
    artists = [
        {
            "name": _str(item.get("name")),
            "artist_mbid": _opt_mbid(item.get("id")),
            "in_library": bool(item.get("inLibrary")),
            **_image(item.get("image")),
        }
        for item in items("artists")
    ]
    return {
        "tracks": [t for t in tracks if t["title"]],
        "albums": [a for a in albums if a["title"]],
        "artists": [a for a in artists if a["name"]],
    }


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Register the integration's actions once."""

    async def search(call: ServiceCall) -> ServiceResponse:
        entry, data = _entry_data(hass, call)
        try:
            raw = await data.client.search(call.data["query"], call.data["limit"])
        except InvalidInput as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
        except AurralError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
        # Aurral's search does not cover other users' playlists, so match the
        # playlists this entry may play by name and owner here.
        try:
            playlists = playlist_ops.search(await playlist_ops.async_list(data), call.data["query"], call.data["limit"])
        except HomeAssistantError:
            playlists = []
        return {
            "config_entry_id": entry.entry_id,
            **shape_search(raw, call.data["limit"]),
            "playlists": playlists,
        }

    async def add_track(call: ServiceCall) -> ServiceResponse:
        _, data = _entry_data(hass, call)
        try:
            result = await data.client.request_track(
                artist=call.data["artist"],
                title=call.data["title"],
                album=call.data.get("album"),
                artist_mbid=call.data.get("artist_mbid"),
                album_mbid=call.data.get("album_mbid"),
                track_mbid=call.data.get("track_mbid"),
            )
        except InvalidInput as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
        except AurralPermissionError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_permitted") from err
        except AurralError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
        hass.async_create_task(data.coordinator.async_request_refresh())
        return {
            "queued": result.get("queued") is True,
            "already_owned": result.get("alreadyOwned") is True,
            "already_queued": result.get("alreadyQueued") is True,
        }

    async def play_track(call: ServiceCall) -> None:
        _, data = _entry_data(hass, call)
        await async_play(data, call.data["library_album_id"], call.data["library_track_id"], enqueue=call.data["enqueue"])

    async def play_album(call: ServiceCall) -> None:
        _, data = _entry_data(hass, call)
        await async_play(data, call.data["library_album_id"], enqueue=call.data["enqueue"], shuffle=call.data["shuffle"])

    async def add_album(call: ServiceCall) -> ServiceResponse:
        _, data = _entry_data(hass, call)
        try:
            result = await data.client.request_album(
                album_mbid=call.data["album_mbid"],
                album_name=call.data["album_name"],
                artist_mbid=call.data["artist_mbid"],
                artist_name=call.data["artist_name"],
            )
        except InvalidInput as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
        except AurralPermissionError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_permitted") from err
        except AurralError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
        hass.async_create_task(data.coordinator.async_request_refresh())
        status = result.get("status")
        return {"queued": result.get("queued") is True, "status": status if isinstance(status, str) else None}

    async def browse_albums(call: ServiceCall) -> ServiceResponse:
        entry, data = _entry_data(hass, call)
        try:
            raw = await data.client.library_albums(call.data["page"], call.data["page_size"], call.data["sort"])
        except InvalidInput as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
        except AurralError as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
        total = raw.get("total")
        return {
            "config_entry_id": entry.entry_id,
            "page": call.data["page"],
            "has_more": raw.get("hasMore") is True,
            "total": total if isinstance(total, int) and not isinstance(total, bool) else None,
            "albums": shape_albums(raw),
        }

    hass.services.async_register(DOMAIN, SERVICE_ADD_ALBUM, add_album, ADD_ALBUM_SCHEMA, SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN, SERVICE_BROWSE_ALBUMS, browse_albums, BROWSE_ALBUMS_SCHEMA, SupportsResponse.ONLY)

    async def browse_playlists(call: ServiceCall) -> ServiceResponse:
        entry, data = _entry_data(hass, call)
        rows = await playlist_ops.async_list(data)
        data.coordinator.playlists = rows
        data.coordinator.async_update_listeners()
        return {"config_entry_id": entry.entry_id, "playlists": rows}

    async def play_playlist(call: ServiceCall) -> None:
        _, data = _entry_data(hass, call)
        tracks = await playlist_ops.async_tracks(data, call.data["playlist_id"])
        await async_play_tracks(data, tracks, enqueue=call.data["enqueue"], shuffle=call.data["shuffle"])

    hass.services.async_register(DOMAIN, SERVICE_BROWSE_PLAYLISTS, browse_playlists, GET_QUEUE_SCHEMA, SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN, SERVICE_PLAY_PLAYLIST, play_playlist, PLAY_PLAYLIST_SCHEMA)

    async def play_radio(call: ServiceCall) -> ServiceResponse:
        _, data = _entry_data(hass, call)
        try:
            artist_mbid = validate_mbid(call.data.get("artist_mbid"))
        except InvalidInput as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
        queued = await radio_ops.async_play_radio(
            data,
            track_id=call.data.get("library_track_id"),
            album_id=call.data.get("library_album_id"),
            artist_mbid=artist_mbid,
            artist_name=call.data.get("artist_name"),
            limit=call.data["limit"],
            enqueue=call.data["enqueue"],
        )
        return {"queued": queued} if call.return_response else None

    hass.services.async_register(DOMAIN, SERVICE_PLAY_RADIO, play_radio, PLAY_RADIO_SCHEMA, SupportsResponse.OPTIONAL)

    async def play_dj(call: ServiceCall) -> ServiceResponse:
        _, data = _entry_data(hass, call)
        result = await dj_ops.async_play_dj(
            data,
            request=call.data.get("request"),
            enqueue=call.data["enqueue"],
            keep_going=call.data["keep_going"],
        )
        return result if call.return_response else None

    hass.services.async_register(DOMAIN, SERVICE_PLAY_DJ, play_dj, PLAY_DJ_SCHEMA, SupportsResponse.OPTIONAL)

    async def get_queue(call: ServiceCall) -> ServiceResponse:
        _, data = _entry_data(hass, call)
        return queue_ops.read_queue(data)

    async def queue_jump(call: ServiceCall) -> None:
        _, data = _entry_data(hass, call)
        await queue_ops.async_jump(data, call.data["index"])

    async def queue_remove(call: ServiceCall) -> None:
        _, data = _entry_data(hass, call)
        await queue_ops.async_remove(data, call.data["index"])

    hass.services.async_register(DOMAIN, SERVICE_GET_QUEUE, get_queue, GET_QUEUE_SCHEMA, SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN, SERVICE_QUEUE_JUMP, queue_jump, QUEUE_INDEX_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_QUEUE_REMOVE, queue_remove, QUEUE_INDEX_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_SEARCH, search, SEARCH_SCHEMA, SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN, SERVICE_ADD_TRACK, add_track, ADD_TRACK_SCHEMA, SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN, SERVICE_PLAY_TRACK, play_track, PLAY_TRACK_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_PLAY_ALBUM, play_album, PLAY_ALBUM_SCHEMA)
