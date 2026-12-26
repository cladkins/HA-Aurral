"""Start playback of library music on the followed Aurral player."""

from __future__ import annotations

import random
from collections.abc import Awaitable, Callable
from typing import Any
import uuid

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .api import AurralError, InvalidInput, clean_text, validate_library_id
from .const import DOMAIN, MEDIA_ID_PREFIX
from .coordinator import AurralData
from .player import PlayerError
from .speakers import QueueTrack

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


def _library_tracks(items: list[dict[str, Any]], album: dict[str, Any], album_id: int) -> list[QueueTrack]:
    """Playable tracks of a library album, in album order."""
    items = sorted(items, key=lambda t: (t.get("discNumber") or 1, t.get("trackNumber") or 0))
    tracks = []
    for item in items:
        stream = item.get("streamPath")
        if not isinstance(stream, str) or not stream.startswith("/library/"):
            continue
        try:
            track_id = validate_library_id(item.get("id"))
            title = clean_text(item.get("title")) or "Unknown track"
            artist = clean_text(album.get("artistName")) or "Unknown artist"
            album_title = clean_text(album.get("title")) or "Unknown album"
        except InvalidInput:
            continue
        length = item.get("length")
        duration = (
            length / 1000
            if isinstance(length, (int, float)) and not isinstance(length, bool) and length > 0
            else None
        )
        tracks.append(QueueTrack(album_id, track_id, title, artist, album_title, duration))
    return tracks


def _connect_track(track: QueueTrack) -> dict[str, Any] | None:
    """Build a player channel track for an Aurral player.

    An Aurral player fetches audio as its own account, so it cannot play a
    track that only the admin key can read. Those return None.
    """
    base = {
        "entryId": f"ha:{uuid.uuid4().hex}",
        "title": track.title,
        "artist": track.artist,
        "album": track.album,
        "artwork": track.artwork,
        "artworkSource": "album" if track.artwork else None,
        "durationMs": int(track.duration * 1000) if track.duration else None,
        "recordHistory": True,
    }
    if track.in_library:
        return {
            **base,
            "id": str(track.track_id),
            "src": f"/library/file-stream/{track.album_id}/{track.track_id}",
            "libraryTrackId": track.track_id,
            "libraryAlbumId": track.album_id,
        }
    if track.stream_path is None or track.job_id is None:
        return None
    return {**base, "id": track.job_id, "src": track.stream_path}


def claim_playback(data: AurralData) -> int:
    """Take the ticket of the newest play request.

    Most requests have their music ready at once. The DJ needs up to two minutes
    to build a set. It takes its ticket when it is asked, and checks it when the
    set is ready. A newer request has a newer ticket, so the old set is dropped
    and never replaces what the listener started in the meantime.
    """
    data.play_ticket += 1
    return data.play_ticket


async def async_play_tracks(
    data: AurralData,
    tracks: list[QueueTrack],
    *,
    enqueue: str = "replace",
    shuffle: bool = False,
    station: Callable[[list[int]], Awaitable[list[QueueTrack]]] | None = None,
) -> None:
    """Play these tracks on the speaker or Aurral player in use.

    A station is a radio source. A Home Assistant speaker asks it for more songs
    when the queue runs low. An Aurral player gets the first batch only.
    """
    if not tracks:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
    claim_playback(data)
    if data.speakers.target is not None:
        if shuffle:
            tracks = random.sample(tracks, len(tracks))
        await data.speakers.async_enqueue(tracks, enqueue, station)
        return
    if data.player is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="live_control_off")
    connect = [t for t in map(_connect_track, tracks) if t is not None]
    if not connect:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="needs_speaker")
    command_type = ENQUEUE_COMMANDS.get(enqueue, "play_queue")
    command: dict[str, Any] = {"type": command_type, "tracks": connect}
    if command_type == "play_queue" and shuffle:
        command["shuffle"] = True
    await async_send(data, command)


async def async_play(
    data: AurralData,
    album_id: int,
    track_id: int | None = None,
    *,
    enqueue: str = "replace",
    shuffle: bool = False,
) -> None:
    """Play an album, or one track of it, on the speaker or Aurral player in use."""
    on_speaker = data.speakers.target is not None
    if not on_speaker and data.player is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="live_control_off")
    try:
        album = await data.client.album(album_id)
        items = await data.client.album_tracks(album_id)
    except AurralError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN, translation_key="request_failed"
        ) from err
    tracks = _library_tracks(items, album, album_id)
    if track_id is not None:
        tracks = [t for t in tracks if t.track_id == track_id]
    if not tracks:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="nothing_playable")
    await async_play_tracks(data, tracks, enqueue=enqueue, shuffle=shuffle)


async def async_send(data: AurralData, command: dict[str, Any]) -> None:
    """Send a player command and turn failures into Home Assistant errors."""
    if data.player is None:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="live_control_off")
    try:
        await data.player.command(command)
    except PlayerError as err:
        key = str(err) if str(err) in ("not_connected", "no_player", "timeout") else "command_refused"
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key=key) from err
