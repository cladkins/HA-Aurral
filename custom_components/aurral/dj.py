"""DJ: a set of Library songs with spoken breaks, built by the DJ plugin on the Aurral server."""

from __future__ import annotations

from typing import Any

from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .api import AurralApiError, AurralError, AurralPermissionError, InvalidInput
from .const import DOMAIN
from .coordinator import AurralData
from .playback import async_play_tracks, claim_playback
from .speakers import QueueTrack

# The DJ plugin files each set's breaks under an album with this start.
BREAK_ALBUM_PREFIX = "DJ set "
# The answer for a set that was ready only after the listener started something else.
SUPERSEDED_MESSAGE = "Other music was started while the DJ built this set, so the set was dropped."


def _set_tracks(body: dict[str, Any]) -> list[QueueTrack]:
    """The validated tracks of one set, in the order the plugin gave them."""
    playback = body.get("playback")
    items = playback.get("tracks") if isinstance(playback, dict) else None
    if not isinstance(items, list):
        return []
    return [track for track in map(QueueTrack.from_saved, items) if track is not None]


def _is_break(track: QueueTrack) -> bool:
    return track.album.startswith(BREAK_ALBUM_PREFIX)


async def async_play_dj(
    data: AurralData,
    *,
    request: str | None = None,
    enqueue: str = "replace",
    keep_going: bool = True,
) -> dict[str, Any]:
    """Ask the DJ plugin for a set and play it on the playback device in use.

    Building a set can take from a few seconds to two minutes: the plugin has an
    LLM write the breaks, a speech server read them, and Aurral scan them in.
    """
    ticket = claim_playback(data)
    try:
        body = await data.client.dj_set(request)
    except InvalidInput as err:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_input") from err
    except AurralPermissionError as err:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_permitted") from err
    except AurralApiError as err:
        if err.status == 404:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="dj_unavailable") from err
        if err.status == 502 and err.message:
            # The plugin's own words, such as "DJ: Found no songs to play."
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="dj_failed", translation_placeholders={"message": err.message}
            ) from err
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err
    except AurralError as err:
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="request_failed") from err

    if data.play_ticket != ticket:
        # The listener started other music, or asked the DJ again, while this set was built.
        # The newer request wins. This set would replace it up to two minutes late.
        return {"queued": 0, "breaks": 0, "message": SUPERSEDED_MESSAGE}

    tracks = _set_tracks(body)
    if not any(not _is_break(track) for track in tracks):
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key="dj_empty")

    async def more(_have: list[int]) -> list[QueueTrack]:
        """The next set, asked for when this one is nearly done.

        A set stays whole. Dropping a repeated song would leave a break that
        introduces a song the listener never hears.
        """
        return _set_tracks(await data.client.dj_set(request))

    await async_play_tracks(data, tracks, enqueue=enqueue, station=more if keep_going else None)
    message = body.get("message")
    return {
        "queued": len(tracks),
        "breaks": sum(1 for track in tracks if _is_break(track)),
        "message": message[:300] if isinstance(message, str) else "",
    }
