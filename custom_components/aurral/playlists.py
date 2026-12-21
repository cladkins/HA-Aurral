"""Playlists the Home Assistant account may play.

Two sources:
- the account's own playlists and ones shared with it, read with its own key;
- playlists owned by the usernames set in the options, read with the admin
  API key through a read-only client.
"""

from __future__ import annotations

from typing import Any

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .api import AurralClient, AurralError, InvalidInput, validate_library_id, validate_opaque_id
from .const import DOMAIN
from .coordinator import AurralData
from .speakers import QueueTrack

MAX_PLAYLISTS = 500
MAX_TRACKS = 1000


def _text(value: Any, fallback: str | None = None) -> str | None:
    return value[:300] if isinstance(value, str) and value.strip() else fallback


def _row(item: dict[str, Any], admin: bool) -> dict[str, Any] | None:
    try:
        playlist_id = validate_opaque_id(item.get("id"))
    except InvalidInput:
        return None
    name = _text(item.get("name"))
    if name is None:
        return None
    count = item.get("trackCount")
    return {
        "playlist_id": playlist_id,
        "name": name,
        "owner": _text(item.get("ownerUsername")),
        "track_count": count if isinstance(count, int) and not isinstance(count, bool) and count >= 0 else None,
        "image_path": f"/api/playlists/artwork/{playlist_id}",
        "via_admin_key": admin,
    }


async def async_list(data: AurralData) -> list[dict[str, Any]]:
    """Every playlist this entry may play, the account's own first."""
    rows: dict[str, dict[str, Any]] = {}
    try:
        own = await data.client.playlists()
    except AurralError:
        # The account may lack the playlists permission. Other users' playlists can still load.
        own = []
    for item in own[:MAX_PLAYLISTS]:
        row = _row(item, admin=False)
        if row:
            rows[row["playlist_id"]] = row
    if data.admin_client is not None and data.playlist_users:
        try:
            everyone = await data.admin_client.playlists()
        except AurralError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="admin_key_failed"
            ) from err
        wanted = set(data.playlist_users)
        for item in everyone[:MAX_PLAYLISTS]:
            owner = _text(item.get("ownerUsername"))
            if owner is None or owner.lower() not in wanted:
                continue
            row = _row(item, admin=True)
            if row and row["playlist_id"] not in rows:
                rows[row["playlist_id"]] = row
    # Remember which playlists the admin key may serve artwork and audio for.
    data.admin_playlists = {pid for pid, row in rows.items() if row["via_admin_key"]}
    return sorted(rows.values(), key=lambda r: (r["via_admin_key"], (r["owner"] or "").lower(), r["name"].lower()))


def search(rows: list[dict[str, Any]], query: str, limit: int) -> list[dict[str, Any]]:
    """Playlists whose name or owner contains every word of the query. Name matches come first."""
    words = [word for word in str(query).lower().split() if word]
    if not words:
        return []
    named, owned = [], []
    for row in rows:
        name, owner = row["name"].lower(), (row.get("owner") or "").lower()
        if all(word in name for word in words):
            named.append(row)
        elif all(word in name or word in owner for word in words):
            owned.append(row)
    return (named + owned)[: max(1, limit)]


def _track(item: dict[str, Any], admin: bool) -> QueueTrack | None:
    """A playable playlist track, or None when it has no file."""
    if item.get("status") != "done":
        return None
    title = _text(item.get("trackName")) or _text(item.get("title"), "Unknown track")
    artist = _text(item.get("artistName"), "Unknown artist")
    album = _text(item.get("albumName"), "") or ""
    length = item.get("durationMs")
    duration = (
        length / 1000
        if isinstance(length, (int, float)) and not isinstance(length, bool) and length > 0
        else None
    )
    try:
        album_id = validate_library_id(item.get("libraryAlbumId"))
        track_id = validate_library_id(item.get("libraryTrackId"))
    except InvalidInput:
        album_id = track_id = None
    if album_id is not None and track_id is not None:
        # The file is in the library. Any account can stream it, so no admin key is needed.
        return QueueTrack(album_id, track_id, title or "Unknown track", artist or "Unknown artist", album, duration)
    try:
        job_id = validate_opaque_id(item.get("id"))
    except InvalidInput:
        return None
    return QueueTrack(None, None, title or "Unknown track", artist or "Unknown artist", album, duration, job_id=job_id, admin=admin)


async def async_tracks(data: AurralData, playlist_id: str) -> list[QueueTrack]:
    """The playable tracks of one allowed playlist."""
    try:
        safe = validate_opaque_id(playlist_id)
    except InvalidInput as err:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
    allowed = {row["playlist_id"]: row for row in await async_list(data)}
    row = allowed.get(safe)
    if row is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="playlist_not_allowed")
    admin = bool(row["via_admin_key"])
    client: AurralClient | None = data.admin_client if admin else data.client
    if client is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="playlist_not_allowed")
    try:
        items = await client.playlist_tracks(safe)
    except AurralError as err:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
    tracks = [t for t in (_track(item, admin) for item in items[:MAX_TRACKS]) if t is not None]
    for track in tracks:
        if track.job_id is not None:
            data.job_access[track.job_id] = track.admin
    return tracks
