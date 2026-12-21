"""Start playback of library music on the followed Aurral player."""

from __future__ import annotations

from typing import Any
import uuid

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .api import AurralError, InvalidInput, clean_text, validate_library_id
from .const import DOMAIN, MEDIA_ID_PREFIX
from .coordinator import AurralData
from .player import PlayerError

ENQUEUE_COMMANDS = {"play": "play_queue", "replace": "play_queue", "next": "queue_next", "add": "add_to_queue"}


def album_media_id(album_id: int) -> str:
    return f"{MEDIA_ID_PREFIX}:album:{album_id}"


def track_media_id(album_id: int, track_id: int) -> str:
    return f"{MEDIA_ID_PREFIX}:track:{album_id}:{track_id}"


def parse_media_id(media_id: str) -> tuple[int, int | None]:
    """Return (album id, track id or None) from an aurral: media id."""
    parts = str(media_id).split(":")
    try:
        if len(parts) == 3 and parts[:2] == [MEDIA_ID_PREFIX, "album"]:
            return validate_library_id(parts[2]), None
        if len(parts) == 4 and parts[:2] == [MEDIA_ID_PREFIX, "track"]:
            return validate_library_id(parts[2]), validate_library_id(parts[3])
    except InvalidInput:
        pass
    raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_media_id")


def _connect_track(item: dict[str, Any], album: dict[str, Any], album_id: int) -> dict[str, Any] | None:
    """Build a player channel track from a library album track."""
    stream = item.get("streamPath")
    expected = "/library/file-stream/"
    if not isinstance(stream, str) or not stream.startswith(expected) or len(stream) > 200:
        return None
    try:
        track_id = validate_library_id(item.get("id"))
        title = clean_text(item.get("title")) or "Unknown track"
        artist = clean_text(album.get("artistName")) or "Unknown artist"
        album_title = clean_text(album.get("title")) or "Unknown album"
    except InvalidInput:
        return None
    length = item.get("length")
    return {
        "entryId": f"ha:{uuid.uuid4().hex}",
        "id": str(track_id),
        "title": title,
        "artist": artist,
        "album": album_title,
        "src": stream,
        "artwork": f"/library/albums/{album_id}/cover",
        "artworkSource": "album",
        "durationMs": length if isinstance(length, (int, float)) and not isinstance(length, bool) else None,
        "recordHistory": True,
        "libraryTrackId": track_id,
        "libraryAlbumId": album_id,
    }


async def async_play(
    data: AurralData,
    album_id: int,
    track_id: int | None = None,
    *,
    enqueue: str = "replace",
    shuffle: bool = False,
) -> None:
    """Play an album, or one track of it, on the followed player."""
    if data.player is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="live_control_off")
    command_type = ENQUEUE_COMMANDS.get(enqueue, "play_queue")
    try:
        album = await data.client.album(album_id)
        items = await data.client.album_tracks(album_id)
    except AurralError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN, translation_key="request_failed"
        ) from err
    items.sort(key=lambda t: (t.get("discNumber") or 1, t.get("trackNumber") or 0))
    tracks = [t for t in (_connect_track(item, album, album_id) for item in items) if t]
    if track_id is not None:
        tracks = [t for t in tracks if t["libraryTrackId"] == track_id]
    if not tracks:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
    command: dict[str, Any] = {"type": command_type, "tracks": tracks}
    if command_type == "play_queue" and shuffle:
        command["shuffle"] = True
    await async_send(data, command)


async def async_send(data: AurralData, command: dict[str, Any]) -> None:
    """Send a player command and turn failures into Home Assistant errors."""
    if data.player is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="live_control_off")
    try:
        await data.player.command(command)
    except PlayerError as err:
        key = str(err) if str(err) in ("not_connected", "no_player", "timeout") else "command_refused"
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key=key) from err
