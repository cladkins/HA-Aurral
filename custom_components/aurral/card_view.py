"""Serve the dashboard card so browsers never keep a stale copy.

A plain static path sends no caching headers, so a browser may reuse an old
card for a long time, and Home Assistant's own page cache can keep pointing at
an old address. This view answers on one fixed address, tells the browser to
check back every time, and uses an ETag so an unchanged file costs nothing.
"""

from __future__ import annotations

import hashlib

from aiohttp import web

from homeassistant.components.http import HomeAssistantView

from .const import CARD_FILENAME, CARD_URL_BASE


class AurralCardView(HomeAssistantView):
    """The card's JavaScript. Public, like every other frontend file."""

    url = f"{CARD_URL_BASE}/{CARD_FILENAME}"
    name = "aurral:card"
    requires_auth = False

    def __init__(self, content: bytes) -> None:
        self._content = content
        self._etag = '"' + hashlib.sha256(content).hexdigest()[:32] + '"'

    async def get(self, request: web.Request) -> web.Response:
        headers = {
            "Cache-Control": "no-cache",
            "ETag": self._etag,
            "X-Content-Type-Options": "nosniff",
        }
        if request.headers.get("If-None-Match") == self._etag:
            return web.Response(status=304, headers=headers)
        return web.Response(
            body=self._content, content_type="text/javascript", charset="utf-8", headers=headers
        )
