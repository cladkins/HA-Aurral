"""Read and edit the queue of whichever device is in use."""

from __future__ import annotations

from typing import Any

from homeassistant.exceptions import HomeAssistantError

from .api import InvalidInput, validate_image_path
from .const import DOMAIN
from .coordinator import AurralData
from .playback import async_send
from .speakers import QueueTrack

WINDOW_BEFORE = 2
WINDOW_SIZE = 100


def _image(path: str | None) -> dict[str, str]:
    if not path:
        return {}
    if path.startswith("https://") and len(path) <= 1000:
        return {"image_url": path}
    try:
        return {"image_path": validate_image_path(path)}
    except InvalidInput:
        return {}


def _row(index: int, current: int, title: str, artist: str, album: str, duration: float | None, art: str | None) -> dict[str, Any]:
    return {
        "index": index,
        "is_current": index == current,
        "title": title,
        "artist": artist,
        "album": album,
        "duration": duration,
        **_image(art),
    }


def _window(count: int, current: int) -> range:
    start = max(0, min(current - WINDOW_BEFORE, count - WINDOW_SIZE))
    return range(start, min(count, start + WINDOW_SIZE))


def mode(data: AurralData) -> str:
    """Which queue is live: a speaker's, an Aurral player's, the saved one, or none."""
    if data.speakers.target is not None:
        return "speaker"
    player = data.player
    if player is not None and player.connected and player.state is not None:
        return "aurral_player"
    return "saved" if data.coordinator.data and data.coordinator.data.queue else "none"


def signature(data: AurralData) -> str:
    """Changes whenever the queue or the current entry changes. The card watches it."""
    kind = mode(data)
    if kind == "speaker":
        return f"speaker:{data.speakers.revision}:{data.speakers.index}:{len(data.speakers.queue)}"
    if kind == "aurral_player":
        state = data.player.state  # type: ignore[union-attr]
        return f"player:{state.revision}:{state.window_start + state.current_index}:{len(state.order)}"
    if kind == "saved":
        queue = data.coordinator.data.queue or {}
        return f"saved:{queue.get('changed')}:{queue.get('currentIndex')}"
    return "none"


def read_queue(data: AurralData) -> dict[str, Any]:
    """The queue around the current entry, in play order."""
    kind = mode(data)
    rows: list[dict[str, Any]] = []
    total, current = 0, -1
    if kind == "speaker":
        queue, current = data.speakers.queue, data.speakers.index if data.speakers.queue else -1
        total = len(queue)
        for i in _window(total, current):
            t = queue[i]
            rows.append(_row(i, current, t.title, t.artist, t.album, t.duration, t.artwork))
    elif kind == "aurral_player":
        state = data.player.state  # type: ignore[union-attr]
        order, current = state.play_order, state.current_index
        total = len(order)
        for i in _window(total, current):
            t = order[i]
            rows.append(_row(i, current, t.title, t.artist, t.album, t.duration, t.artwork))
    elif kind == "saved":
        saved = data.coordinator.data.queue or {}
        tracks = [QueueTrack.from_saved(item) for item in saved.get("tracks") or []]
        raw_index = saved.get("currentIndex")
        current = raw_index if isinstance(raw_index, int) and not isinstance(raw_index, bool) else -1
        total = len(tracks)
        for i in _window(total, current):
            t = tracks[i]
            if t is not None:
                rows.append(_row(i, current, t.title, t.artist, t.album, t.duration, t.artwork))
    return {
        "mode": kind,
        "editable": kind in ("speaker", "aurral_player"),
        "total": total,
        "current_index": current,
        "tracks": rows,
    }


def _not_editable() -> HomeAssistantError:
    return HomeAssistantError(translation_domain=DOMAIN, translation_key="queue_not_editable")


async def async_jump(data: AurralData, index: int) -> None:
    kind = mode(data)
    if kind == "speaker":
        await data.speakers.async_jump(index)
    elif kind == "aurral_player":
        state = data.player.state  # type: ignore[union-attr]
        if not 0 <= index < len(state.order):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="queue_changed")
        await async_send(
            data,
            {"type": "skip_to", "playbackIndex": state.window_start + index, "revision": state.revision},
        )
    else:
        raise _not_editable()


async def async_remove(data: AurralData, index: int) -> None:
    kind = mode(data)
    if kind == "speaker":
        await data.speakers.async_remove(index)
    elif kind == "aurral_player":
        state = data.player.state  # type: ignore[union-attr]
        order = state.play_order
        if not 0 <= index < len(order):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="queue_changed")
        await async_send(
            data,
            {"type": "remove_entry", "entryId": order[index].entry_id, "revision": state.revision},
        )
    else:
        raise _not_editable()
