"""Authenticated artwork proxy for the dashboard card.

Aurral artwork needs the API key, which must never reach a browser. This view
fetches a small allow-list of Aurral image paths on the user's behalf.
"""

from __future__ import annotations

from aiohttp import web

from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState

from .api import AurralError, InvalidInput, validate_image_path
from .const import DOMAIN


class AurralImageView(HomeAssistantView):
    """Serve Aurral artwork to signed-in Home Assistant users."""

    url = "/api/aurral/image/{entry_id}"
    name = "api:aurral:image"
    requires_auth = True

    async def get(self, request: web.Request, entry_id: str) -> web.Response:
        hass = request.app["hass"]
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
            return web.Response(status=404)
        try:
            path = validate_image_path(request.query.get("path"))
            runtime = entry.runtime_data
            client = runtime.client
            # Artwork of another user's playlist needs the admin key. Only playlists
            # the integration has listed for the configured usernames qualify.
            prefix = "/api/playlists/artwork/"
            if (
                path.startswith(prefix)
                and runtime.admin_client is not None
                and path[len(prefix) :].split("?")[0] in runtime.admin_playlists
            ):
                client = runtime.admin_client
            data, content_type = await client.fetch_image(path)
        except InvalidInput:
            return web.Response(status=400)
        except AurralError:
            return web.Response(status=404)
        return web.Response(
            body=data,
            content_type=content_type,
            headers={"Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff"},
        )
