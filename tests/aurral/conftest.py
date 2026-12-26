"""A fake Aurral server for tests. No live server is needed."""

from __future__ import annotations

import asyncio
import json
from typing import Any

from aiohttp import WSMsgType, web
import pytest

API_KEY = "test-api-key-0123456789"
ADMIN_KEY = "admin-api-key-9876543210"
ADMIN_USER = {"id": -1, "username": "admin", "role": "admin", "permissions": {"accessPlaylists": True}}
PLAYLISTS = [
    {"id": "pl-ha", "name": "HA Mix", "ownerUserId": 7, "ownerUsername": "homeassistant", "trackCount": 1},
    {"id": "pl-mom", "name": "Mom's Favorites", "ownerUserId": 2, "ownerUsername": "Mom", "trackCount": 3},
    {"id": "pl-kid", "name": "Kid Jams", "ownerUserId": 3, "ownerUsername": "kid", "trackCount": 1},
    {"id": "pl-dad", "name": "Dad Rock", "ownerUserId": 4, "ownerUsername": "dad", "trackCount": 9},
]
PLAYLIST_TRACKS = {
    "pl-ha": [{"id": "job-ha", "status": "done", "trackName": "Own Song", "artistName": "Me", "albumName": "Mine", "durationMs": 100000}],
    "pl-mom": [
        {"id": "job-1", "status": "done", "trackName": "Dandelion", "artistName": "Oliver Hazard", "albumName": "The Flood",
         "durationMs": 190700, "libraryTrackId": 119, "libraryAlbumId": 57},
        {"id": "job-2", "status": "done", "trackName": "Only Hers", "artistName": "Someone", "albumName": "Elsewhere", "durationMs": 200000},
        {"id": "job-3", "status": "saved", "trackName": "No File", "artistName": "Nobody"},
        {"id": "../../settings", "status": "done", "trackName": "Bad Id", "artistName": "X"},
    ],
    "pl-kid": [{"id": "job-k", "status": "done", "trackName": "Kid Song", "artistName": "Kid Band", "durationMs": 90000}],
    "pl-dad": [{"id": "job-d", "status": "done", "trackName": "Dad Song", "artistName": "Dad Band"}],
}
PASSWORD = "correct horse battery"
USERNAME = "homeassistant"
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 32
AUDIO = b"\x00\x00\x00\x20ftypM4A " + b"a" * 64

TRACK = {
    "entryId": "e1",
    "id": "119",
    "title": "Dandelion",
    "artist": "Oliver Hazard",
    "album": "The Flood",
    "src": "/library/stream/57/119",
    "artwork": "/library/albums/57/cover?v=ae87",
    "durationMs": 190700,
    "libraryTrackId": 119,
    "libraryAlbumId": 57,
}


def player_state(**changes: Any) -> dict[str, Any]:
    state = {
        "revision": 1,
        "queueIncluded": True,
        "queue": [TRACK, {**TRACK, "entryId": "e2", "id": "120", "title": "So Cool"}],
        "currentIndex": 0,
        "currentTrack": TRACK,
        "isPlaying": True,
        "isStarting": False,
        "isLoading": False,
        "position": 54.3,
        "duration": 190.7,
        "volume": 0.7,
        "muted": False,
        "canSetVolume": True,
        "isShuffleEnabled": False,
        "repeatMode": "off",
        "outputLabel": None,
        "playbackError": None,
        "updatedAt": 0,
    }
    state.update(changes)
    return state


class FakeAurral:
    """Just enough of Aurral 3.4 for the integration."""

    def __init__(self) -> None:
        self.api_version: Any = 2
        self.user = {"id": 7, "username": USERNAME, "role": "user", "permissions": {"addAlbum": True}}
        self.password = PASSWORD
        self.tokens: set[str] = set()
        self.logins = 0
        self.logouts = 0
        self.requests: list[tuple[str, str, Any]] = []
        self.keys_in_urls = 0
        self.download_status = 202
        self.devices = [
            {"clientId": "browser-1", "name": "Firefox on Mac", "kind": "web", "isPlaying": True, "hasQueue": True}
        ]
        self.state: Any = player_state()
        self.commands: list[dict[str, Any]] = []
        self.command_ok = True
        self.sockets: list[web.WebSocketResponse] = []
        self.reject_ws_once = False
        self.admin_requests: list[tuple[str, str]] = []
        self.library_queries: list[dict[str, str]] = []
        self.stream_requests: list[tuple[str, str, Any, dict[str, str]]] = []
        self.saved_queues: list[dict[str, Any]] = []
        self.saved_position_ms = 0
        self.radio_requests: list[dict[str, Any]] = []
        self.radio_pool = 8
        self.radio_junk: list[Any] = []
        self.dj_requests: list[tuple[str, Any]] = []
        self.dj_mode = "ok"
        self.dj_sets = 0
        # A set takes time to build. A test sets this to hold the answer back until it is released.
        self.dj_gate: asyncio.Event | None = None
        self.play_events: list[tuple[str, dict[str, Any]]] = []
        self.app = web.Application(middlewares=[self._record])
        add = self.app.router.add_route
        add("GET", "/api/health/bootstrap", self.bootstrap)
        add("GET", "/api/auth/me", self.me)
        add("POST", "/api/auth/login", self.login)
        add("POST", "/api/auth/logout", self.logout)
        add("GET", "/api/search/unified", self.search)
        add("GET", "/api/play-queue", self.play_queue)
        add("GET", "/api/library/downloads/active", self.downloads)
        add("POST", "/api/library/downloads/track", self.download_track)
        add("GET", "/api/library", self.library)
        add("POST", "/api/library/albums/request", self.request_album)
        add("GET", "/api/library/albums/{album_id}", self.album)
        add("GET", "/api/library/albums/{album_id}/cover", self.cover)
        add("GET", "/api/library/tracks", self.tracks)
        add("GET", "/api/library/stream/{album_id}/{track_id}", self.stream)
        add("HEAD", "/api/library/stream/{album_id}/{track_id}", self.stream)
        add("PUT", "/api/play-queue", self.save_queue)
        add("POST", "/api/play-events", self.play_event)
        add("POST", "/api/play-events/now-playing", self.play_event)
        add("POST", "/api/library/radio", self.radio)
        add("POST", "/api/plugins/dj/actions/{action}", self.dj_action)
        add("GET", "/api/playlists/status", self.playlist_status)
        add("GET", "/api/playlists/jobs/{playlist_id}", self.playlist_jobs)
        add("GET", "/api/playlists/stream/{job_id}", self.playlist_stream)
        add("GET", "/api/playlists/artwork/{playlist_id}", self.playlist_artwork)
        add("GET", "/ws", self.websocket)

    @web.middleware
    async def _record(self, request: web.Request, handler: Any) -> web.StreamResponse:
        body = await request.json() if request.can_read_body else None
        self.requests.append((request.method, request.path, body))
        if API_KEY in str(request.rel_url) or ADMIN_KEY in str(request.rel_url):
            self.keys_in_urls += 1
        if request.headers.get("X-Api-Key") == ADMIN_KEY:
            self.admin_requests.append((request.method, request.path))
        return await handler(request)

    def _authed(self, request: web.Request) -> bool:
        return request.headers.get("X-Api-Key") in (API_KEY, ADMIN_KEY)

    def _is_admin(self, request: web.Request) -> bool:
        return request.headers.get("X-Api-Key") == ADMIN_KEY

    def _can_see(self, request: web.Request, playlist_id: str) -> bool:
        return self._is_admin(request) or playlist_id == "pl-ha"

    async def playlist_status(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        visible = [p for p in PLAYLISTS if self._can_see(request, p["id"])]
        return web.json_response({"flows": [], "staticPlaylists": visible})

    async def dj_action(self, request: web.Request) -> web.Response:
        """The DJ plugin: a set of four songs in two groups, a spoken break ahead of each group.

        Every set has new breaks. Its first song is the last song of the set
        before, the way a real DJ can come back to a song.
        """
        if not self._authed(request):
            return self._deny()
        action = request.match_info["action"]
        self.dj_requests.append((action, await request.json()))
        if self.dj_mode == "missing" or action not in ("start", "request"):
            return web.json_response({"error": "Plugin action not found"}, status=404)
        if self.dj_mode == "broken":
            return web.json_response({"error": "DJ: Found no songs to play. Add music to the Library first."}, status=502)
        if self.dj_mode == "denied":
            return web.json_response({"error": "Only admins can run this action"}, status=403)
        self.dj_sets += 1
        number = self.dj_sets
        if self.dj_gate is not None:
            await self.dj_gate.wait()
        album_id = 300 + number

        def spoken(index: int) -> dict[str, Any]:
            track_id = 700 + number * 10 + index
            return {"id": str(track_id), "title": f"DJ break {index}", "artist": "Aurral DJ", "album": f"DJ set test{number:04d}",
                    "durationMs": 4000, "libraryTrackId": track_id, "libraryAlbumId": album_id,
                    "streamPath": f"/library/stream/{album_id}/{track_id}"}

        def song(track_id: int) -> dict[str, Any]:
            return {"id": str(track_id), "title": f"Song {track_id}", "artist": "Set Band", "album": "Mixed", "durationMs": 180000,
                    "libraryTrackId": track_id, "libraryAlbumId": 90, "streamPath": f"/library/stream/90/{track_id}"}

        first = 600 + (number - 1) * 3
        tracks: list[Any] = [spoken(1), song(first), song(first + 1), spoken(2), song(first + 2), song(first + 3)]
        if self.dj_mode == "breaks_only":
            tracks = [spoken(1), spoken(2)]
        if self.dj_mode == "junk":
            tracks = [None, "x", {"libraryTrackId": "../1", "libraryAlbumId": 90}, *tracks]
        return web.json_response({
            "message": "Aurral DJ: 4 songs, 2 breaks.",
            "playback": {"mode": "play", "label": "Aurral DJ", "tracks": tracks, "totalTracks": len(tracks), "unavailableTracks": 0},
        })

    async def radio(self, request: web.Request) -> web.Response:
        """A station of made-up Library songs. Honors exclude and limit, and can run dry."""
        if not self._authed(request):
            return self._deny()
        body = await request.json()
        self.radio_requests.append(body)
        if not any(body.get(key) for key in ("trackIds", "albumIds", "artists")):
            return web.json_response({"error": "Bad request"}, status=400)
        skip = set(body.get("exclude") or []) | set(body.get("trackIds") or [])
        pool = [str(number) for number in range(500, 500 + self.radio_pool)]
        picks = [number for number in pool if number not in skip][: body.get("limit", 25)]
        tracks = [
            {"id": number, "title": f"Radio {number}", "artist": "Station Band", "album": "On Air", "durationMs": 180000,
             "libraryTrackId": int(number), "libraryAlbumId": 90, "streamPath": f"/library/stream/90/{number}"}
            for number in picks
        ]
        return web.json_response({"tracks": tracks + self.radio_junk})

    async def playlist_jobs(self, request: web.Request) -> web.Response:
        playlist_id = request.match_info["playlist_id"]
        if not self._authed(request):
            return self._deny()
        if not self._can_see(request, playlist_id) or playlist_id not in PLAYLIST_TRACKS:
            return web.json_response({"error": "Playlist not found"}, status=404)
        return web.json_response(PLAYLIST_TRACKS[playlist_id])

    async def playlist_stream(self, request: web.Request) -> web.Response:
        job = request.match_info["job_id"]
        if not self._authed(request):
            return self._deny()
        owner = next((pid for pid, tracks in PLAYLIST_TRACKS.items() if any(t["id"] == job for t in tracks)), None)
        if owner is None or not self._can_see(request, owner):
            return web.json_response({"error": "Track not found"}, status=404)
        return web.Response(body=AUDIO, content_type="audio/mpeg", headers={"Accept-Ranges": "bytes"})

    async def playlist_artwork(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        if not self._can_see(request, request.match_info["playlist_id"]):
            return web.json_response({"error": "Forbidden"}, status=403)
        return web.Response(body=PNG, content_type="image/png")

    def _deny(self) -> web.Response:
        return web.json_response({"error": "Unauthorized"}, status=401)

    async def bootstrap(self, request: web.Request) -> web.Response:
        return web.json_response(
            {"status": "ok", "appVersion": "3.4.1", "authRequired": True, "api": {"version": self.api_version, "features": []}}
        )

    async def me(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        return web.json_response({"user": ADMIN_USER if self._is_admin(request) else self.user, "expiresAt": None})

    async def login(self, request: web.Request) -> web.Response:
        body = await request.json()
        if body.get("username") != self.user["username"] or body.get("password") != self.password:
            return web.json_response({"error": "Invalid username or password"}, status=401)
        self.logins += 1
        token = f"session-token-{self.logins}"
        self.tokens.add(token)
        return web.json_response({"token": token, "expiresAt": 0, "user": self.user})

    async def logout(self, request: web.Request) -> web.Response:
        token = request.headers.get("Authorization", "").removeprefix("Bearer ")
        self.tokens.discard(token)
        self.logouts += 1
        return web.json_response({"success": True})

    async def search(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        return web.json_response(
            {
                "query": request.query.get("q"),
                "tracks": [
                    {
                        "type": "track", "title": "Dandelion", "artistName": "Oliver Hazard",
                        "albumTitle": "The Flood", "libraryTrackId": "119", "libraryAlbumId": "57",
                        "inLibrary": True, "durationMs": 190700, "coverUrl": "/library/albums/57/cover",
                        "trackMbid": "0E3C4A5B-1111-2222-3333-444455556666",
                    },
                    {
                        "type": "track", "title": "One More Time", "artistName": "Daft Punk",
                        "albumTitle": "Discovery", "libraryTrackId": None, "libraryAlbumId": None,
                        "inLibrary": False, "coverUrl": "https://cdn.example.org/cover.jpg",
                        "artistMbid": "056e4f3e-d505-4dad-8ec1-d04f521cbb56",
                    },
                    {"type": "track", "title": "Evil", "artistName": "X", "inLibrary": True,
                     "libraryTrackId": "1 OR 1=1", "libraryAlbumId": "../../etc", "coverUrl": "http://169.254.169.254/x"},
                ],
                "albums": [{"type": "album", "id": "48117b90-a16e-34ca-a514-19c702df1158", "title": "The Flood",
                            "artistName": "Oliver Hazard", "libraryId": "57", "inLibrary": True}],
                "artists": [{"type": "artist", "id": "056e4f3e-d505-4dad-8ec1-d04f521cbb56", "name": "Daft Punk", "inLibrary": False}],
            }
        )

    async def play_queue(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        track = {"id": "119", "title": "Dandelion", "artist": "Oliver Hazard", "album": "The Flood",
                 "libraryTrackId": 119, "libraryAlbumId": 57, "durationMs": 190700, "artworkUrl": "/api/library/artwork/album/57", "streamPath": "/library/stream/57/119"}
        return web.json_response({"queue": {"changed": 1, "changedBy": "x", "tracks": [track, track], "currentIndex": 0, "positionMs": self.saved_position_ms}})

    async def downloads(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        return web.json_response({"albums": [], "artists": [], "tracks": [{}, {}, {}]})

    async def download_track(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        if self.download_status == 403:
            return web.json_response({"error": "Forbidden"}, status=403)
        return web.json_response({"success": True, "queued": True, "jobId": "j1"}, status=self.download_status)

    async def library(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        self.library_queries.append(dict(request.query))
        page = int(request.query.get("page", "1"))
        return web.json_response({"kind": "albums", "page": page, "pageSize": 100, "total": 3, "hasMore": page == 1,
                                  "artists": [{"id": 9, "name": "Oliver Hazard"}],
                                  "albums": [{"id": 57, "title": "The Flood", "artistId": 9},
                                             {"id": "bad", "title": "Nope"}]})

    async def request_album(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        if self.download_status == 403:
            return web.json_response({"error": "Forbidden"}, status=403)
        return web.json_response({"success": True, "queued": True, "status": "queued", "jobIds": ["j1"]}, status=201)

    async def album(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        return web.json_response({"id": request.match_info["album_id"], "title": "The Flood", "artistName": "Oliver Hazard"})

    async def cover(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        return web.Response(body=PNG, content_type="image/png")

    async def tracks(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        album = request.query["albumId"]
        return web.json_response(
            [
                {"id": "120", "albumId": album, "title": "So Cool", "trackNumber": 2, "discNumber": 1,
                 "length": 200000, "streamPath": f"/library/file-stream/{album}/120"},
                {"id": "119", "albumId": album, "title": "Dandelion", "trackNumber": 1, "discNumber": 1,
                 "length": 190700, "streamPath": f"/library/file-stream/{album}/119"},
                {"id": "121", "albumId": album, "title": "Missing", "trackNumber": 3, "streamPath": None},
            ]
        )

    async def stream(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        self.stream_requests.append((request.method, request.match_info["track_id"], request.headers.get("Range"), dict(request.query)))
        if request.query.get("format") == "mp3":
            return web.Response(body=AUDIO, content_type="audio/mpeg")
        headers = {"Accept-Ranges": "bytes"}
        if request.headers.get("Range") == "bytes=0-3":
            headers["Content-Range"] = f"bytes 0-3/{len(AUDIO)}"
            return web.Response(status=206, body=AUDIO[:4], content_type="audio/mp4", headers=headers)
        return web.Response(body=AUDIO, content_type="audio/mp4", headers=headers)

    async def save_queue(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        self.saved_queues.append(await request.json())
        return web.json_response({"changed": 2})

    async def play_event(self, request: web.Request) -> web.Response:
        if not self._authed(request):
            return self._deny()
        self.play_events.append((request.path.rsplit("/", 1)[-1], await request.json()))
        return web.json_response({"event": {}}, status=202 if request.path.endswith("now-playing") else 201)

    async def websocket(self, request: web.Request) -> web.WebSocketResponse:
        ws = web.WebSocketResponse()
        await ws.prepare(request)
        token = request.query.get("token")
        if token not in self.tokens or self.reject_ws_once:
            self.reject_ws_once = False
            self.tokens.discard(token or "")
            await ws.close(code=4401, message=b"Unauthorized")
            return ws
        self.sockets.append(ws)
        await ws.send_json({"type": "connected", "clientId": "ha-1", "subscriptions": ["status"], "version": "3.4.1"})
        async for message in ws:
            if message.type is not WSMsgType.TEXT:
                continue
            data = json.loads(message.data)
            kind = data.get("type")
            if kind == "player_hello":
                await self.send_roster(ws)
            elif kind == "player_attach" and data.get("targetClientId"):
                await ws.send_json({"type": "player_state", "channel": "player-connect",
                                    "fromClientId": data["targetClientId"], "state": self.state})
            elif kind == "player_command":
                self.commands.append(data)
                await ws.send_json({"type": "player_command_result", "channel": "player-connect",
                                    "requestId": data["requestId"], "fromClientId": data["targetClientId"],
                                    "ok": self.command_ok, **({} if self.command_ok else {"error": "nope"})})
        self.sockets.remove(ws)
        return ws

    async def send_roster(self, ws: web.WebSocketResponse | None = None) -> None:
        for socket in [ws] if ws else list(self.sockets):
            await socket.send_json({"type": "player_roster", "channel": "player-connect", "selfClientId": "ha-1",
                                    "devices": [{"clientId": "ha-1", "name": "Home Assistant"}, *self.devices]})

    async def push(self, payload: dict[str, Any]) -> None:
        for socket in list(self.sockets):
            await socket.send_json(payload)


@pytest.fixture
async def aurral(aiohttp_server: Any, socket_enabled: None) -> FakeAurral:
    fake = FakeAurral()
    server = await aiohttp_server(fake.app)
    fake.url = f"http://127.0.0.1:{server.port}"
    return fake


async def wait_for(predicate: Any, timeout: float = 5.0) -> None:
    async with asyncio.timeout(timeout):
        while not predicate():
            await asyncio.sleep(0.01)
