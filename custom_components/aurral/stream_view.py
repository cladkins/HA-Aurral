"""Audio stream proxy for Home Assistant speakers.

A speaker cannot send Aurral's API key, and the key must never sit in a URL.
This view relays one library track from Aurral. Speakers reach it through a
path Home Assistant has signed, which expires.
"""

from __future__ import annotations

from typing import Any

import aiohttp
from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState

from .api import (
    STREAM_FORMATS,
    AurralError,
    InvalidInput,
    validate_library_id,
    validate_opaque_id,
)
from .const import DOMAIN

PASS_HEADERS = ("Content-Type", "Content-Length", "Content-Range", "Accept-Ranges")


async def _relay(request: web.Request, entry_id: str, opener: Any) -> web.StreamResponse:
    """Relay one Aurral audio stream. opener(data, **kwargs) returns the upstream context."""
    hass = request.app["hass"]
    entry = hass.config_entries.async_get_entry(entry_id)
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        return web.Response(status=404)
    stream_format = request.query.get("format", "original")
    try:
        if stream_format not in STREAM_FORMATS:
            raise InvalidInput("invalid_format")
        upstream_context = opener(
            entry.runtime_data,
            method=request.method,
            range_header=request.headers.get("Range"),
            stream_format=stream_format,
        )
        if upstream_context is None:
            return web.Response(status=404)
        async with upstream_context as upstream:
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


class AurralStreamView(HomeAssistantView):
    """Relay a library track to a signed-in user or a signed path."""

    url = "/api/aurral/stream/{entry_id}/{album_id}/{track_id}"
    name = "api:aurral:stream"
    requires_auth = True

    async def head(self, request: web.Request, entry_id: str, album_id: str, track_id: str) -> web.StreamResponse:
        return await self.get(request, entry_id, album_id, track_id)

    async def get(self, request: web.Request, entry_id: str, album_id: str, track_id: str) -> web.StreamResponse:
        def opener(data: Any, **kwargs: Any) -> Any:
            return data.client.open_stream(validate_library_id(album_id), validate_library_id(track_id), **kwargs)

        return await _relay(request, entry_id, opener)


class AurralJobStreamView(HomeAssistantView):
    """Relay a playlist track.

    Only tracks the integration has listed from an allowed playlist are served,
    so this path cannot be used to read an arbitrary playlist with the admin key.
    """

    url = "/api/aurral/stream_job/{entry_id}/{job_id}"
    name = "api:aurral:stream_job"
    requires_auth = True

    async def head(self, request: web.Request, entry_id: str, job_id: str) -> web.StreamResponse:
        return await self.get(request, entry_id, job_id)

    async def get(self, request: web.Request, entry_id: str, job_id: str) -> web.StreamResponse:
        def opener(data: Any, **kwargs: Any) -> Any:
            safe = validate_opaque_id(job_id)
            needs_admin = data.job_access.get(safe)
            if needs_admin is None:
                return None
            client = data.admin_client if needs_admin else data.client
            return client.open_job_stream(safe, **kwargs) if client is not None else None

        return await _relay(request, entry_id, opener)
