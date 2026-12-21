"""Audio stream proxy for Home Assistant speakers.

A speaker cannot send Aurral's API key, and the key must never sit in a URL.
This view relays one library track from Aurral. Speakers reach it through a
path Home Assistant has signed, which expires.
"""

from __future__ import annotations

import aiohttp
from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState

from .api import STREAM_FORMATS, AurralError, InvalidInput, validate_library_id
from .const import DOMAIN

PASS_HEADERS = ("Content-Type", "Content-Length", "Content-Range", "Accept-Ranges")


class AurralStreamView(HomeAssistantView):
    """Relay Aurral audio to a signed-in user or a signed path."""

    url = "/api/aurral/stream/{entry_id}/{album_id}/{track_id}"
    name = "api:aurral:stream"
    requires_auth = True

    async def head(self, request: web.Request, entry_id: str, album_id: str, track_id: str) -> web.StreamResponse:
        return await self._relay(request, entry_id, album_id, track_id)

    async def get(self, request: web.Request, entry_id: str, album_id: str, track_id: str) -> web.StreamResponse:
        return await self._relay(request, entry_id, album_id, track_id)

    async def _relay(self, request: web.Request, entry_id: str, album_id: str, track_id: str) -> web.StreamResponse:
        hass = request.app["hass"]
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
            return web.Response(status=404)
        stream_format = request.query.get("format", "original")
        try:
            album, track = validate_library_id(album_id), validate_library_id(track_id)
            if stream_format not in STREAM_FORMATS:
                raise InvalidInput("invalid_format")
            async with entry.runtime_data.client.open_stream(
                album,
                track,
                method=request.method,
                range_header=request.headers.get("Range"),
                stream_format=stream_format,
            ) as upstream:
                headers = {name: upstream.headers[name] for name in PASS_HEADERS if name in upstream.headers}
                content_type = headers.get("Content-Type", "")
                if not content_type.lower().startswith(("audio/", "application/ogg", "video/mp4")):
                    return web.Response(status=502)
                headers["X-Content-Type-Options"] = "nosniff"
                headers["Cache-Control"] = "no-store"
                response = web.StreamResponse(status=upstream.status, headers=headers)
                await response.prepare(request)
                try:
                    if request.method == "GET":
                        async for chunk in upstream.content.iter_chunked(64 * 1024):
                            await response.write(chunk)
                    await response.write_eof()
                except (ConnectionError, aiohttp.ClientError):
                    # The speaker hung up, or Aurral dropped mid-stream. Headers are sent already.
                    pass
                return response
        except InvalidInput:
            return web.Response(status=400)
        except AurralError:
            return web.Response(status=502)
