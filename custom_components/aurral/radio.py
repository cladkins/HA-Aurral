"""Radio: a station of Library songs built by Aurral from a song, album, or artist."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .api import AurralError, InvalidInput
from .const import DOMAIN
from .coordinator import AurralData
from .playback import _library_tracks, async_play_tracks
from .speakers import QueueTrack

DEFAULT_LIMIT = 50

type Station = Callable[[list[int]], Awaitable[list[QueueTrack]]]


def _tracks(items: list[dict[str, Any]], skip: set[int]) -> list[QueueTrack]:
    """Validated station tracks, without repeats."""
    tracks: list[QueueTrack] = []
    for item in items:
        track = QueueTrack.from_saved(item)
        if track is None or track.track_id in skip:
            continue
        skip.add(track.track_id)  # type: ignore[arg-type]
        tracks.append(track)
    return tracks


async def async_play_radio(
    data: AurralData,
    *,
    track_id: int | None = None,
    album_id: int | None = None,
    artist_mbid: str | None = None,
    artist_name: str | None = None,
    limit: int = DEFAULT_LIMIT,
    enqueue: str = "replace",
) -> int:
    """Start a station on the playback device in use. Return the number of songs queued."""
    if track_id is None and album_id is None and not artist_mbid and not artist_name:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="radio_needs_seed")

    async def fetch(exclude: list[int], size: int) -> list[dict[str, Any]]:
        return await data.client.radio(
            track_ids=[track_id] if track_id is not None else None,
            # A song seed already names its album. The album alone seeds an album station.
            album_ids=[album_id] if album_id is not None and track_id is None else None,
            artist_mbid=artist_mbid,
            artist_name=artist_name,
            exclude=exclude,
            limit=size,
        )

    try:
        items = await fetch([], limit)
    except InvalidInput as err:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
    except AurralError as err:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err

    tracks: list[QueueTrack] = []
    if track_id is not None and album_id is not None:
        # A song station opens with the song itself, as Aurral's own player does.
        seed = await _seed_track(data, album_id, track_id)
        if seed is not None:
            tracks.append(seed)
    tracks += _tracks(items, {track.track_id for track in tracks if track.track_id is not None})
    if not tracks:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="radio_empty")

    async def more(have: list[int]) -> list[QueueTrack]:
        """The next songs of this station, skipping the ones already queued."""
        return _tracks(await fetch(have, limit), set(have))

    await async_play_tracks(data, tracks, enqueue=enqueue, station=more)
    return len(tracks)


async def _seed_track(data: AurralData, album_id: int, track_id: int) -> QueueTrack | None:
    try:
        album = await data.client.album(album_id)
        items = await data.client.album_tracks(album_id)
    except (AurralError, InvalidInput):
        return None
    return next((t for t in _library_tracks(items, album, album_id) if t.track_id == track_id), None)
