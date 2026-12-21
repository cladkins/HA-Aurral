#!/usr/bin/env python3
"""Tests for tools/import_spotify_playlists.py.

Starts a small stand-in for Aurral on this machine and runs the script against
it. The stand-in answers the three routes the script uses, with the same field
names Aurral 3.4.1 sends. No Aurral server, Spotify account or network needed.

  python3 tests/import-spotify-playlists/run.py
"""
import contextlib
import io
import json
import os
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import import_spotify_playlists as tool  # noqa: E402

KEY = "test-key"
PLAYLISTS = [
    {"id": "liked", "name": "Liked Songs", "trackCount": 900},
    {"id": "p1", "name": "Road Trip", "trackCount": 40},
    {"id": "p2", "name": "Daily Mix Saved", "trackCount": 25},
    {"id": "p3", "name": "Empty One", "trackCount": 0},
    {"id": "p4", "name": "road songs", "trackCount": 12},
]


class Aurral:
    """What the stand-in server remembers and how it is told to misbehave."""

    def __init__(self):
        self.connected = True
        self.imports = []          # request bodies of accepted imports
        self.synced = set()        # ids Aurral already holds as synced playlists
        self.fail = {}             # id -> (status, payload) to answer with
        self.rate_limit_once = set()
        self.timeouts = {}         # id -> how many times to answer with a timeout first
        self.keys_seen = set()
        self.redirect = None
        self.list_fail = None      # (status, payload) for the playlist listing
        self.listed = 0


def handler_for(state):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def answer(self, status, payload, headers=None):
            raw = json.dumps(payload).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            for name, value in (headers or {}).items():
                self.send_header(name, value)
            self.end_headers()
            self.wfile.write(raw)

        def signed_in(self):
            key = self.headers.get("X-Api-Key")
            state.keys_seen.add(key)
            if "api_key" in self.path:
                state.keys_seen.add("IN-URL")
            if key != KEY:
                self.answer(401, {"error": "Unauthorized"})
                return False
            return True

        def do_GET(self):
            if state.redirect:
                self.send_response(302)
                self.send_header("Location", state.redirect)
                self.end_headers()
                return
            if not self.signed_in():
                return
            if self.path == "/api/playlists/import/spotify/status":
                self.answer(200, {
                    "connected": state.connected,
                    "displayName": "Tester" if state.connected else None,
                    "connectedAt": 1 if state.connected else None,
                    "reconnectRequired": False,
                })
            elif self.path == "/api/playlists/import/spotify/playlists":
                state.listed += 1
                if state.list_fail:
                    self.answer(*state.list_fail)
                else:
                    self.answer(200, {"user": "Tester", "playlists": PLAYLISTS})
            else:
                self.answer(404, {"error": "Not found"})

        def do_POST(self):
            if not self.signed_in():
                return
            if self.path != "/api/playlists/import":
                self.answer(404, {"error": "Not found"})
                return
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            playlist_id = body["externalId"]
            if playlist_id in state.rate_limit_once:
                state.rate_limit_once.discard(playlist_id)
                self.answer(429, {"error": "Too many requests"}, {"Retry-After": "1"})
                return
            if state.timeouts.get(playlist_id, 0) > 0:
                state.timeouts[playlist_id] -= 1
                self.answer(500, {
                    "error": "Failed to import Spotify playlist",
                    "message": "The operation was aborted due to timeout",
                })
                return
            if playlist_id in state.fail:
                status, payload = state.fail[playlist_id]
                self.answer(status, payload)
                return
            synced = body.get("syncEnabled") is not False and float(body.get("syncIntervalHours") or 0) > 0
            if synced and playlist_id in state.synced:
                self.answer(200, {"success": True, "alreadyAdded": True, "playlistId": "existing"})
                return
            if synced:
                state.synced.add(playlist_id)
            state.imports.append(body)
            count = next((p["trackCount"] for p in PLAYLISTS if p["id"] == playlist_id), 7)
            self.answer(200, {
                "success": True,
                "alreadyAdded": False,
                "playlistId": f"new-{len(state.imports)}",
                "tracksQueued": count,
                "queued": True,
            })

    return Handler


@contextlib.contextmanager
def aurral():
    state = Aurral()
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(state))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    os.environ["AURRAL_URL"] = f"http://127.0.0.1:{server.server_port}"
    os.environ["AURRAL_API_KEY"] = KEY
    try:
        yield state
    finally:
        server.shutdown()
        server.server_close()


def go(*argv, log):
    """Run the script. Returns (exit code, stdout, stderr)."""
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = tool.main([*argv, "--log", log, "--pause", "0", "--retry-wait", "0"])
    return code, out.getvalue(), err.getvalue()


def ids(state):
    return [body["externalId"] for body in state.imports]


def rows(log):
    with open(log, encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def main():
    folder = tempfile.mkdtemp(prefix="aurral-import-test-")
    counter = iter(range(1000))

    def new_log():
        return os.path.join(folder, f"log-{next(counter)}.jsonl")

    # --- Without --run nothing is imported and no results file is written ----
    with aurral() as state:
        log = new_log()
        code, out, _ = go(log=log)
        assert code == 0, out
        assert ids(state) == [], "a dry run must not import"
        assert not os.path.exists(log), "a dry run must not write a results file"
        assert "3 of 5 playlists to import, 77 tracks" in out, out
        assert "Liked Songs is off" in out and "no tracks" in out
        assert "Nothing was imported" in out
    print("ok  dry run imports nothing, leaves out Liked Songs and empty playlists")

    # --- A real run sends the body Aurral's own web app sends -----------------
    with aurral() as state:
        log = new_log()
        code, out, _ = go("--run", log=log)
        assert code == 0, out
        assert ids(state) == ["p1", "p2", "p4"], ids(state)
        body = next(b for b in state.imports if b["externalId"] == "p1")
        assert body == {
            "provider": "spotify-playlist",
            "externalId": "p1",
            "name": "Road Trip",
            "externalName": "Road Trip",
            "syncIntervalHours": 24,
            "syncEnabled": True,
        }, body
        assert state.keys_seen == {KEY}, "the key goes in the header only"
        assert [r["ok"] for r in rows(log)] == [True, True, True]

        # A second run skips what the results file marks as imported.
        code, out, _ = go("--run", log=log)
        assert code == 0 and len(state.imports) == 3, out
        assert out.count("already imported") == 3, out

        # With the results file gone, Aurral itself refuses a second synced copy.
        code, out, _ = go("--run", log=new_log())
        assert code == 0 and len(state.imports) == 3, out
        assert out.count("already in Aurral") == 3, out
    print("ok  real run, request body, rerun safety with and without the results file")

    # --- Filters -------------------------------------------------------------
    with aurral() as state:
        go("--run", "--only", "ROAD*", log=new_log())
        assert sorted(ids(state)) == ["p1", "p4"], ids(state)
    with aurral() as state:
        go("--run", "--only", "p2", log=new_log())
        assert ids(state) == ["p2"], "an ID matches --only"
    with aurral() as state:
        go("--run", "--skip", "road*", "--skip", "Daily*", log=new_log())
        assert ids(state) == [], ids(state)
    with aurral() as state:
        go("--run", "--liked", "--empty", log=new_log())
        assert sorted(ids(state)) == ["liked", "p1", "p2", "p3", "p4"], ids(state)
    with aurral() as state:
        go("--run", "--limit", "1", log=new_log())
        assert len(state.imports) == 1
    print("ok  --only, --skip, --liked, --empty, --limit")

    # --- Import once, with no syncing ----------------------------------------
    with aurral() as state:
        log = new_log()
        go("--run", "--sync-hours", "0", "--only", "Road Trip", log=log)
        assert state.imports[0]["syncEnabled"] is False
        assert state.imports[0]["syncIntervalHours"] == 0
        go("--run", "--sync-hours", "0", "--only", "Road Trip", log=log)
        assert len(state.imports) == 1, "the results file stops a duplicate unsynced import"
        go("--run", "--sync-hours", "0", "--only", "Road Trip", "--force", log=log)
        assert len(state.imports) == 2, "--force sends it again"
    print("ok  --sync-hours 0 and --force")

    # --- One failed playlist does not stop the rest --------------------------
    with aurral() as state:
        log = new_log()
        state.fail["p1"] = (500, {"error": "Failed to import Spotify playlist", "message": "boom"})
        code, out, _ = go("--run", log=log)
        assert code == 1, "a failed import gives exit code 1"
        assert sorted(ids(state)) == ["p2", "p4"], ids(state)
        assert "FAILED  Road Trip: HTTP 500: boom" in out, out
        state.fail.clear()
        code, out, _ = go("--run", log=log)
        assert code == 0 and sorted(ids(state)) == ["p1", "p2", "p4"], "a rerun retries only the failure"
    print("ok  a failed playlist is logged, the rest go on, a rerun retries it")

    # --- Rate limit: wait once, then go on -----------------------------------
    with aurral() as state:
        state.rate_limit_once.add("p1")
        code, out, _ = go("--run", "--only", "Road Trip", log=new_log())
        assert code == 0 and ids(state) == ["p1"], out
        assert "Waiting 1 seconds" in out
    print("ok  one rate limit answer is waited out")

    # --- Errors that end the run ---------------------------------------------
    with aurral() as state:
        state.connected = False
        code, _, err = go("--run", log=new_log())
        assert code == 2 and "No Spotify account is connected" in err, err
        assert ids(state) == []
    with aurral() as state:
        os.environ["AURRAL_API_KEY"] = "wrong"
        code, _, err = go("--run", log=new_log())
        assert code == 2 and "rejected the API key" in err, err
        assert "wrong" not in err, "the key is never printed"
    with aurral() as state:
        state.fail["p1"] = (401, {"error": "Spotify authentication required", "code": "SPOTIFY_AUTH_REQUIRED"})
        code, out, err = go("--run", "--only", "Road*", log=new_log())
        assert code == 2 and "connected again" in err, err
    with aurral() as state:
        state.fail["p1"] = (403, {"error": "Forbidden", "message": "Permission required: accessPlaylists"})
        log = new_log()
        code, out, err = go("--run", log=log)
        assert code == 2 and "not allowed to import" in err, err
        assert len(rows(log)) == 1, "the run ends at the first refused import"
    print("ok  not connected, wrong key, Spotify reconnect, no permission")

    # --- Spotify answers slowly: the import is tried again -------------------
    with aurral() as state:
        log = new_log()
        state.timeouts = {"p1": 1, "p2": 2, "p4": 3}
        code, out, _ = go("--run", log=log)
        assert code == 1, out
        assert ids(state) == ["p1", "p2"], "one or two timeouts are retried, three give up"
        assert out.count("Trying again in 0 seconds") == 5, out
        assert "FAILED  road songs: HTTP 500: The operation was aborted due to timeout" in out, out
        assert [r["ok"] for r in rows(log)] == [True, True, False]
        code, out, _ = go("--run", log=log)
        assert code == 0 and ids(state) == ["p1", "p2", "p4"], "a rerun picks up the one left"
    with aurral() as state:
        state.timeouts = {"p1": 1}
        out_, err_ = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out_), contextlib.redirect_stderr(err_):
            code = tool.main(["--run", "--only", "Road Trip", "--log", new_log(), "--pause", "0", "--retry-wait", "-1"])
        assert code == 1 and ids(state) == [], "--retry-wait -1 turns retries off"
    print("ok  timeouts are retried twice, then reported")

    # --- Spotify refuses a followed playlist: that one fails, the run goes on ---
    with aurral() as state:
        state.fail["p1"] = (403, {"error": "Failed to import Spotify playlist", "message": "Forbidden"})
        state.fail["p2"] = (404, {"error": "Failed to import Spotify playlist", "message": "Resource not found"})
        log = new_log()
        code, out, err = go("--run", log=log)
        assert code == 1 and ids(state) == ["p4"], (out, err)
        assert "Spotify refused this playlist" in out and "did not hand this playlist" in out, out
        assert [r["ok"] for r in rows(log)] == [False, False, True]
    print("ok  a playlist Spotify refuses is logged and the rest go on")

    # --- Aurral cannot list the playlists: say why, and --from-file still works
    incomplete = (502, {
        "error": "Failed to fetch Spotify playlists",
        "message": "Spotify returned 20 of 123 playlist items",
    })
    with aurral() as state:
        state.list_fail = incomplete
        code, _, err = go("--run", log=new_log())
        assert code == 2 and ids(state) == [], err
        assert "Spotify returned 20 of 123 playlist items" in err and "--from-file" in err, err

        wanted = os.path.join(folder, "mine.txt")
        with open(wanted, "w", encoding="utf-8") as handle:
            handle.write(
                "# my playlists\n"
                "\n"
                "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd?si=abc123 Road Trip\n"
                "spotify:playlist:5ABHKGoOzxkaa28ttQV9sE   Gym   Mix\n"
                "3cEYpjA9oz9GiPac4AsH4n\tTabbed Name\n"
                "https://open.spotify.com/intl-de/playlist/1h0CEZCm6IbFTbxThn6Xcs Intl Link\n"
                "3cEYpjA9oz9GiPac4AsH4n Same One Again\n"
                "liked Liked Songs\n"
            )
        log = new_log()
        code, out, err = go("--from-file", wanted, log=log)
        assert code == 0 and ids(state) == [], err
        assert "4 of 5 playlists to import, track counts unknown" in out, out
        code, out, err = go("--from-file", wanted, "--run", log=log)
        assert code == 0, err
        assert ids(state) == [
            "37i9dQZF1DX0XUsuxWHRQd", "5ABHKGoOzxkaa28ttQV9sE",
            "3cEYpjA9oz9GiPac4AsH4n", "1h0CEZCm6IbFTbxThn6Xcs",
        ], ids(state)
        assert [b["name"] for b in state.imports] == ["Road Trip", "Gym Mix", "Tabbed Name", "Intl Link"]
        assert state.listed == 1, "--from-file must not ask Aurral for the listing"
        code, out, _ = go("--from-file", wanted, "--run", "--liked", "--skip", "gym*", log=log)
        assert ids(state)[4:] == ["liked"], "filters and the results file still apply"

        for bad in ("not a link Name\n", "https://example.com/playlist/3cEYpjA9oz9GiPac4AsH4n X\n",
                    "3cEYpjA9oz9GiPac4AsH4n\n", "# nothing here\n"):
            with open(wanted, "w", encoding="utf-8") as handle:
                handle.write(bad)
            code, _, err = go("--from-file", wanted, "--run", log=new_log())
            assert code == 2, (bad, err)
        code, _, err = go("--from-file", os.path.join(folder, "missing.txt"), log=new_log())
        assert code == 2 and "Could not read" in err, err
        assert len(state.imports) == 5
    print("ok  failed listing is explained, --from-file imports from a text file")

    # --- The key is not sent on after a redirect ------------------------------
    with aurral() as other:
        other_url = os.environ["AURRAL_URL"]
        with aurral() as state:
            state.redirect = other_url + "/api/playlists/import/spotify/status"
            code, _, err = go(log=new_log())
            assert code == 2, err
        assert other.keys_seen == set(), "a redirect must not carry the key to another address"
    print("ok  redirects are refused")

    # --- Bad settings ---------------------------------------------------------
    for name, value in (("AURRAL_URL", "ftp://x"), ("AURRAL_URL", "http://x/?api_key=1"), ("AURRAL_API_KEY", "")):
        with aurral():
            os.environ[name] = value
            code, _, err = go(log=new_log())
            assert code == 2, (name, value, err)
    with aurral():
        for bad in (["--sync-hours", "200"], ["--limit", "0"]):
            try:
                with contextlib.redirect_stderr(io.StringIO()):
                    tool.main(bad)
            except SystemExit as stop:
                assert stop.code == 2
            else:
                raise AssertionError(f"{bad} should be refused")
    print("ok  bad address, missing key, out of range options")

    print("\nAll Spotify playlist import tests passed.")


if __name__ == "__main__":
    main()
