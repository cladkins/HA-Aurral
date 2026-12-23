"""REST client for the Aurral JSON API.

Only routes from the documented app contract (version 2) are used here, plus
the listed stream-token and logout routes. The API key travels in the
X-Api-Key header and never in a URL.
"""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
import re
from typing import Any
from urllib.parse import quote, urlsplit

import aiohttp

from .const import SUPPORTED_API_VERSIONS

REQUEST_TIMEOUT = aiohttp.ClientTimeout(total=20)
MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_TEXT_LENGTH = 300

_MBID_RE = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", re.IGNORECASE
)
# Image paths the integration is willing to fetch from Aurral with credentials.
_IMAGE_PATH_RE = re.compile(
    r"^/(?:api/)?(?:"
    r"library/albums/\d{1,12}/cover"
    r"|library/artists/\d{1,12}/cover"
    r"|library/artwork/album/\d{1,12}"
    r"|image-proxy/[A-Za-z0-9._-]{1,200}"
    r"|artists/release-group/[0-9a-fA-F-]{36}/cover/image"
    r"|artists/[0-9a-fA-F-]{36}/image"
    r"|playlists/artwork/[A-Za-z0-9._:-]{1,128}"
    r")$"
)
_IMAGE_QUERY_RE = re.compile(r"^[A-Za-z0-9=&._-]{0,200}$")
_OPAQUE_ID_RE = re.compile(r"^[A-Za-z0-9._:-]{1,128}$")
_RANGE_RE = re.compile(r"^bytes=\d{0,15}-\d{0,15}$")
STREAM_FORMATS = ("original", "mp3", "flac")
# Album page orders from the documented app contract.
ALBUM_SORTS = ("default", "played", "plays", "released", "random")
STREAM_TIMEOUT = aiohttp.ClientTimeout(total=None, connect=20, sock_read=60)
# The DJ plugin builds a whole set in one request. Aurral gives a plugin two minutes for that.
DJ_TIMEOUT = aiohttp.ClientTimeout(total=150, connect=20)
DJ_PLUGIN_ID = "dj"
DJ_REQUEST_MAX = 200


def library_stream_path(album_id: Any, track_id: Any) -> str:
    """The documented stream path of a library track, without the /api prefix."""
    return f"/library/stream/{validate_library_id(album_id)}/{validate_library_id(track_id)}"


class AurralError(Exception):
    """Base error for the Aurral client."""


class AurralConnectionError(AurralError):
    """The server did not answer."""


class AurralAuthError(AurralError):
    """The credential was refused."""


class AurralPermissionError(AurralError):
    """The account lacks a permission."""


class AurralVersionError(AurralError):
    """The server speaks an API version this integration has not been tested with."""

    def __init__(self, found: Any) -> None:
        super().__init__(f"Unsupported Aurral API version: {found!r}")
        self.found = found


class AurralApiError(AurralError):
    """The server answered with an error."""

    def __init__(self, status: int, message: str) -> None:
        super().__init__(f"Aurral returned {status}: {message}")
        self.status = status
        self.message = message


class InvalidInput(AurralError, ValueError):
    """A value failed validation before any request was made."""


def normalize_base_url(raw: str) -> str:
    """Validate the Aurral address and return it without a trailing slash."""
    value = (raw or "").strip()
    try:
        parts = urlsplit(value)
        port = parts.port
    except ValueError as err:
        raise InvalidInput("invalid_url") from err
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise InvalidInput("invalid_url")
    if parts.username or parts.password or parts.query or parts.fragment:
        raise InvalidInput("invalid_url")
    host = parts.hostname
    if ":" in host:
        host = f"[{host}]"
    netloc = host if port is None else f"{host}:{port}"
    path = parts.path.rstrip("/")
    if not re.fullmatch(r"(?:/[A-Za-z0-9._~-]+)*", path) or any(
        segment in (".", "..") for segment in path.split("/")
    ):
        raise InvalidInput("invalid_url")
    return f"{parts.scheme}://{netloc}{path}"


def validate_library_id(value: Any) -> int:
    """Library IDs are positive integers."""
    if isinstance(value, bool):
        raise InvalidInput("invalid_id")
    try:
        number = int(str(value).strip())
    except (TypeError, ValueError) as err:
        raise InvalidInput("invalid_id") from err
    if number < 1 or number > 2**53 or str(number) != str(value).strip():
        raise InvalidInput("invalid_id")
    return number


def validate_opaque_id(value: Any) -> str:
    """Playlist and playlist track IDs are short opaque strings."""
    if not isinstance(value, str) or not _OPAQUE_ID_RE.fullmatch(value) or value in (".", ".."):
        raise InvalidInput("invalid_id")
    return value


def validate_mbid(value: Any) -> str | None:
    """MusicBrainz IDs are UUIDs. Empty values become None."""
    if value is None or value == "":
        return None
    text = str(value).strip()
    if not _MBID_RE.fullmatch(text):
        raise InvalidInput("invalid_mbid")
    return text.lower()


def clean_text(value: Any, *, required: bool = False) -> str | None:
    """Trim free text and cap its length."""
    text = "" if value is None else str(value).strip()
    if not text:
        if required:
            raise InvalidInput("missing_text")
        return None
    if len(text) > MAX_TEXT_LENGTH or any(ord(char) < 32 for char in text):
        raise InvalidInput("invalid_text")
    return text


def validate_image_path(raw: Any) -> str:
    """Return a safe, server-relative /api image path, or raise."""
    if not isinstance(raw, str) or len(raw) > 500:
        raise InvalidInput("invalid_image_path")
    path, _, query = raw.partition("?")
    if not _IMAGE_PATH_RE.fullmatch(path) or not _IMAGE_QUERY_RE.fullmatch(query):
        raise InvalidInput("invalid_image_path")
    if not path.startswith("/api/"):
        path = "/api" + path
    return f"{path}?{query}" if query else path


def redact(text: Any, *secrets: str | None) -> str:
    """Remove secrets from text meant for logs."""
    out = str(text)
    for secret in secrets:
        if secret:
            out = out.replace(secret, "**REDACTED**")
    return re.sub(r"([?&](?:token|st|api_key)=)[^&\s\"']+", r"\1**REDACTED**", out)


class AurralClient:
    """Thin async client for one Aurral server and one account."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        base_url: str,
        api_key: str,
        *,
        read_only: bool = False,
    ) -> None:
        self._session = session
        self.base_url = normalize_base_url(base_url)
        self._api_key = api_key
        # A read-only client refuses every request that could change Aurral.
        # The admin API key is only ever used through one of these.
        self.read_only = read_only

    @property
    def websocket_url(self) -> str:
        return "ws" + self.base_url[4:] + "/ws"

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json: Any = None,
        bearer: str | None = None,
        use_key: bool = True,
        ok: tuple[int, ...] = (200,),
        timeout: aiohttp.ClientTimeout = REQUEST_TIMEOUT,
    ) -> Any:
        if self.read_only and method != "GET":
            raise AurralPermissionError("This client is read-only")
        headers = {"Accept": "application/json"}
        if bearer:
            headers["Authorization"] = f"Bearer {bearer}"
        elif use_key:
            headers["X-Api-Key"] = self._api_key
        try:
            async with self._session.request(
                method,
                f"{self.base_url}{path}",
                params=params,
                json=json,
                headers=headers,
                timeout=timeout,
                allow_redirects=False,
            ) as resp:
                try:
                    body = await resp.json(content_type=None)
                except (ValueError, aiohttp.ContentTypeError):
                    body = None
                if resp.status in ok:
                    return body
                message = ""
                if isinstance(body, dict):
                    message = str(body.get("message") or body.get("error") or "")[:200]
                if resp.status == 401:
                    raise AurralAuthError(message or "Unauthorized")
                if resp.status == 403:
                    raise AurralPermissionError(message or "Forbidden")
                raise AurralApiError(resp.status, message or "Request failed")
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            raise AurralConnectionError(type(err).__name__) from err

    async def bootstrap(self) -> dict[str, Any]:
        """Read the public contract version and fail on an untested one."""
        body = await self._request("GET", "/api/health/bootstrap", use_key=False)
        api = body.get("api") if isinstance(body, dict) else None
        version = api.get("version") if isinstance(api, dict) else None
        if isinstance(version, bool) or version not in SUPPORTED_API_VERSIONS:
            raise AurralVersionError(version)
        return body

    async def playlists(self) -> list[dict[str, Any]]:
        """The playlists this key can see. An admin key sees every user's."""
        body = await self._request("GET", "/api/playlists/status")
        items = body.get("staticPlaylists") if isinstance(body, dict) else None
        return [item for item in items if isinstance(item, dict)] if isinstance(items, list) else []

    async def playlist_tracks(self, playlist_id: Any) -> list[dict[str, Any]]:
        safe = validate_opaque_id(playlist_id)
        body = await self._request("GET", f"/api/playlists/jobs/{quote(safe, safe='')}")
        return [item for item in body if isinstance(item, dict)] if isinstance(body, list) else []

    async def radio(
        self,
        *,
        track_ids: list[int] | None = None,
        album_ids: list[int] | None = None,
        artist_mbid: Any = None,
        artist_name: Any = None,
        exclude: list[int] | None = None,
        limit: int = 25,
    ) -> list[dict[str, Any]]:
        """Build a radio station from the Library. Aurral stores nothing for this."""
        seed: dict[str, Any] = {}
        if track_ids:
            seed["trackIds"] = [str(validate_library_id(value)) for value in track_ids[:500]]
        if album_ids:
            seed["albumIds"] = [str(validate_library_id(value)) for value in album_ids[:500]]
        mbid, name = validate_mbid(artist_mbid), clean_text(artist_name)
        if mbid or name:
            seed["artists"] = [{"mbid": mbid, "name": name}]
        if not seed:
            raise InvalidInput("missing_seed")
        if exclude:
            seed["exclude"] = [str(validate_library_id(value)) for value in exclude[-2000:]]
        seed["limit"] = min(100, max(1, int(limit)))
        body = await self._request("POST", "/api/library/radio", json=seed)
        items = body.get("tracks") if isinstance(body, dict) else None
        return [item for item in items if isinstance(item, dict)] if isinstance(items, list) else []

    async def dj_set(self, request: Any = None) -> dict[str, Any]:
        """Have the DJ plugin build a set: Library songs with a spoken break ahead of every few.

        With a request such as "90s rock" the plugin picks songs to match. Without
        one it builds a mix from this account's own plays.
        """
        text = clean_text(request)
        if text and len(text) > DJ_REQUEST_MAX:
            raise InvalidInput("invalid_text")
        payload: dict[str, Any] = {"page": "home"}
        if text:
            payload["values"] = {"request": text}
        body = await self._request(
            "POST",
            f"/api/plugins/{DJ_PLUGIN_ID}/actions/{'request' if text else 'start'}",
            json=payload,
            timeout=DJ_TIMEOUT,
        )
        return body if isinstance(body, dict) else {}

    async def me(self) -> dict[str, Any]:
        """Return the user the API key belongs to."""
        body = await self._request("GET", "/api/auth/me")
        user = body.get("user") if isinstance(body, dict) else None
        if not isinstance(user, dict) or not isinstance(user.get("username"), str):
            raise AurralApiError(200, "Unexpected identity response")
        return user

    async def login(self, username: str, password: str) -> str:
        """Create a session for the live player channel and return its token."""
        body = await self._request(
            "POST",
            "/api/auth/login",
            json={"username": username, "password": password},
            use_key=False,
        )
        token = body.get("token") if isinstance(body, dict) else None
        if not isinstance(token, str) or not token:
            raise AurralApiError(200, "Sign-in returned no session")
        return token

    async def logout(self, token: str) -> None:
        await self._request("POST", "/api/auth/logout", bearer=token)

    async def search(self, query: str, limit: int = 8) -> dict[str, Any]:
        text = clean_text(query, required=True)
        body = await self._request(
            "GET", "/api/search/unified", params={"q": text, "limit": str(max(1, min(limit, 25)))}
        )
        return body if isinstance(body, dict) else {}

    async def play_queue(self) -> dict[str, Any] | None:
        body = await self._request("GET", "/api/play-queue")
        queue = body.get("queue") if isinstance(body, dict) else None
        return queue if isinstance(queue, dict) else None

    async def active_downloads(self) -> int:
        body = await self._request("GET", "/api/library/downloads/active")
        tracks = body.get("tracks") if isinstance(body, dict) else None
        return len(tracks) if isinstance(tracks, list) else 0

    async def library_albums(
        self, page: int = 1, page_size: int = 100, sort: str = "default"
    ) -> dict[str, Any]:
        if sort not in ALBUM_SORTS:
            raise InvalidInput("invalid_sort")
        params = {
            "kind": "albums",
            "pageSize": str(max(1, min(page_size, 100))),
            "page": str(max(1, min(page, 10000))),
            "compact": "true",
        }
        if sort != "default":
            params["sort"] = sort
        body = await self._request("GET", "/api/library", params=params)
        return body if isinstance(body, dict) else {}

    async def request_album(
        self, *, album_mbid: Any, album_name: Any, artist_mbid: Any, artist_name: Any
    ) -> dict[str, Any]:
        """Ask Aurral to add a whole album to the library. This changes the library."""
        album, artist = validate_mbid(album_mbid), validate_mbid(artist_mbid)
        if album is None or artist is None:
            raise InvalidInput("invalid_mbid")
        body = await self._request(
            "POST",
            "/api/library/albums/request",
            json={
                "albumMbid": album,
                "albumName": clean_text(album_name, required=True),
                "artistMbid": artist,
                "artistName": clean_text(artist_name, required=True),
            },
            ok=(200, 201, 202),
        )
        return body if isinstance(body, dict) else {}

    async def album(self, album_id: Any) -> dict[str, Any]:
        number = validate_library_id(album_id)
        body = await self._request("GET", f"/api/library/albums/{number}")
        return body if isinstance(body, dict) else {}

    async def album_tracks(self, album_id: Any) -> list[dict[str, Any]]:
        number = validate_library_id(album_id)
        body = await self._request("GET", "/api/library/tracks", params={"albumId": str(number)})
        return [item for item in body if isinstance(item, dict)] if isinstance(body, list) else []

    async def request_track(
        self,
        *,
        artist: Any,
        title: Any,
        album: Any = None,
        artist_mbid: Any = None,
        album_mbid: Any = None,
        track_mbid: Any = None,
    ) -> dict[str, Any]:
        """Ask Aurral to add one track to the library. This changes the library."""
        payload: dict[str, Any] = {
            "artistName": clean_text(artist, required=True),
            "trackName": clean_text(title, required=True),
        }
        optional = {
            "albumName": clean_text(album),
            "artistMbid": validate_mbid(artist_mbid),
            "albumMbid": validate_mbid(album_mbid),
            "trackMbid": validate_mbid(track_mbid),
        }
        payload.update({key: value for key, value in optional.items() if value})
        body = await self._request(
            "POST", "/api/library/downloads/track", json=payload, ok=(200, 201, 202)
        )
        return body if isinstance(body, dict) else {}

    async def save_play_queue(
        self, stream_paths: list[str], current: int, position_ms: int, device: str
    ) -> None:
        """Save the account's play queue. This changes the queue Aurral shows."""
        await self._request(
            "PUT",
            "/api/play-queue",
            json={
                "streamPaths": stream_paths[:1000],
                "current": max(0, int(current)),
                "positionMs": max(0, int(position_ms)),
                "device": (clean_text(device) or "Home Assistant")[:100],
            },
        )

    async def now_playing(self, fields: dict[str, Any]) -> None:
        """Share what is playing. Aurral does not record this."""
        await self._request("POST", "/api/play-events/now-playing", json=fields, ok=(200, 202))

    async def record_play(self, fields: dict[str, Any]) -> None:
        """Record one play in the account's listening history."""
        await self._request("POST", "/api/play-events", json=fields, ok=(200, 201))

    def open_stream(self, album_id: Any, track_id: Any, **kwargs: Any) -> Any:
        """Open a library track's audio stream. The caller relays the body."""
        return self._open_stream(f"/api{library_stream_path(album_id, track_id)}", **kwargs)

    def open_job_stream(self, job_id: Any, **kwargs: Any) -> Any:
        """Open a playlist track's audio stream. The caller relays the body."""
        safe = validate_opaque_id(job_id)
        return self._open_stream(f"/api/playlists/stream/{quote(safe, safe='')}", **kwargs)

    @asynccontextmanager
    async def _open_stream(
        self,
        path: str,
        *,
        method: str = "GET",
        range_header: str | None = None,
        stream_format: str = "original",
    ) -> AsyncIterator[aiohttp.ClientResponse]:
        if method not in ("GET", "HEAD") or stream_format not in STREAM_FORMATS:
            raise InvalidInput("invalid_stream_request")
        headers = {"X-Api-Key": self._api_key}
        if range_header is not None:
            if not _RANGE_RE.fullmatch(range_header):
                raise InvalidInput("invalid_range")
            headers["Range"] = range_header
        params = {} if stream_format == "original" else {"format": stream_format}
        url = f"{self.base_url}{path}"
        try:
            async with self._session.request(
                method, url, headers=headers, params=params, timeout=STREAM_TIMEOUT, allow_redirects=False
            ) as resp:
                if resp.status == 401:
                    raise AurralAuthError("Unauthorized")
                if resp.status not in (200, 206):
                    raise AurralApiError(resp.status, "Stream not available")
                yield resp
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            raise AurralConnectionError(type(err).__name__) from err

    async def fetch_image(self, path: str) -> tuple[bytes, str]:
        """Fetch artwork from an allowed Aurral image path."""
        safe = validate_image_path(path)
        url = f"{self.base_url}{quote(safe, safe='/?=&._-')}"
        try:
            async with self._session.get(
                url,
                headers={"X-Api-Key": self._api_key},
                timeout=REQUEST_TIMEOUT,
                allow_redirects=False,
            ) as resp:
                if resp.status == 401:
                    raise AurralAuthError("Unauthorized")
                if resp.status != 200:
                    raise AurralApiError(resp.status, "Image not available")
                content_type = (resp.content_type or "").lower()
                if not content_type.startswith("image/"):
                    raise AurralApiError(resp.status, "Not an image")
                data = bytearray()
                async for chunk in resp.content.iter_chunked(65536):
                    data.extend(chunk)
                    if len(data) > MAX_IMAGE_BYTES:
                        raise AurralApiError(resp.status, "Image too large")
                return bytes(data), content_type
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            raise AurralConnectionError(type(err).__name__) from err
