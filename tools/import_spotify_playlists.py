#!/usr/bin/env python3
"""Import many Spotify playlists into Aurral in one run.

Aurral's web app imports one Spotify playlist per pass. This script lists the
playlists on your connected Spotify account and sends Aurral the same import
request for each one you pick.

  tools/import_spotify_playlists.py                      list what a run would import
  tools/import_spotify_playlists.py --run                import everything listed
  tools/import_spotify_playlists.py --only "Road*" --run import playlists matching a name
  tools/import_spotify_playlists.py --skip "Daily*" --run
  tools/import_spotify_playlists.py --liked --run        include Liked Songs too
  tools/import_spotify_playlists.py --from-file mine.txt import the playlists named in a file

Without --run nothing is imported. Read the list first.

Setup:

  1. In Aurral, connect Spotify once: open Import playlist, choose Spotify, and
     press Connect Spotify. The script has no way to do this step for you.
  2. Copy your own API key from Settings > Profile > Security & access. The
     admin API key does not work, because the Spotify connection belongs to a
     user account.
  3. export AURRAL_URL=http://aurral.local:3001
     export AURRAL_API_KEY=...

Options:

  --only PATTERN   Import only playlists whose name matches. Repeatable. Case is
                   ignored, and * and ? are wildcards. A Spotify playlist ID
                   also matches.
  --skip PATTERN   Leave out playlists whose name or ID matches. Repeatable.
  --liked          Include Liked Songs. Left out by default, since it tends to
                   be the largest list by far.
  --from-file PATH Read the playlists from a text file and skip Aurral's own
                   playlist listing. One playlist per line: a Spotify playlist
                   link or ID, a space, then the name to give it in Aurral.
                   Lines that start with # are ignored. For example:
                     https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd Road Trip
                   Use this when the listing fails. On Aurral 3.4.1 it fails
                   with "Spotify returned X of Y playlist items" when Spotify
                   hands back an empty page part way through your library.
                   Track counts are unknown in this mode.
  --empty          Include playlists with no tracks.
  --sync-hours N   How often Aurral checks Spotify for changes, 1 to 168.
                   Default 24. Use 0 to import once with no syncing.
  --pause SECONDS  Wait between imports. Default 30. Each import queues one
                   download per missing track, so a pause keeps your download
                   sources from being flooded.
  --limit N        Stop after N imports in this run.
  --log PATH       Results file. Default spotify-playlists.results.jsonl in the
                   current folder.
  --force          Send playlists the results file already marks as imported.

Followed playlists: put them in the --from-file list like any other. Spotify's
documentation says apps read only playlists you own or co-edit, yet followed
playlists imported fine in testing against Aurral 3.4.1. If Spotify does refuse
one, the script reports it as failed and moves on. Copying it into a playlist of
your own in Spotify gets around that.

Timeouts: Aurral gives Spotify 15 seconds per request. An import that fails with
a timeout or a 502, 503 or 504 is tried twice more, 10 seconds apart. Change the
wait with --retry-wait, or use --retry-wait -1 for no retries.

Running again is safe. Playlists the results file marks as imported are
skipped, and Aurral itself refuses a second copy of a synced playlist. Imports
with --sync-hours 0 carry no link back to Spotify, so for those the results file
is the only guard. Keep it.

The results file holds your playlist names. The repo's .gitignore covers
*.results.jsonl.

Built against Aurral 3.4.1. The routes used here serve Aurral's web app, so an
Aurral update can change them.
"""
import argparse
import fnmatch
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

PROVIDER = "spotify-playlist"
LIKED_ID = "liked"
INCOMPLETE = "SPOTIFY_INCOMPLETE_PLAYLIST"
PLAYLIST_ID = re.compile(r"[A-Za-z0-9]{10,64}")
PLAYLIST_LINK = re.compile(r"(?:https?://open\.spotify\.com/(?:[a-z-]+/)?playlist/|spotify:playlist:)([A-Za-z0-9]+)")
LIST_TIMEOUT = 120
# One import makes Aurral read the whole playlist from Spotify before it answers.
IMPORT_TIMEOUT = 600
MAX_RATE_LIMIT_WAIT = 900
# Aurral gives Spotify 15 seconds per request. A slow answer from Spotify comes
# back as a timeout, and a second try a few seconds later tends to go through.
RETRY_WAIT = 10


class Stop(Exception):
    """An error that ends the run, with a message for the user."""


class ApiError(Exception):
    def __init__(self, status, payload):
        self.status = status
        self.payload = payload if isinstance(payload, dict) else {}
        self.code = self.payload.get("code")
        detail = clean(self.payload.get("message") or self.payload.get("error") or "no detail")[:300]
        super().__init__(f"HTTP {status}: {detail}")


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """Refuse redirects, so the API key is never sent on to another address."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


_opener = urllib.request.build_opener(_NoRedirect)


def base_url():
    url = os.environ.get("AURRAL_URL", "").strip().rstrip("/")
    if not url:
        raise Stop("Set AURRAL_URL, like http://aurral.local:3001")
    parts = urllib.parse.urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.netloc:
        raise Stop("AURRAL_URL must start with http:// or https://")
    if parts.query or parts.fragment or parts.username or parts.password:
        raise Stop("AURRAL_URL must be the plain address of Aurral, with no ?, # or login in it")
    return url


def api_key():
    key = os.environ.get("AURRAL_API_KEY", "").strip()
    if not key:
        raise Stop("Set AURRAL_API_KEY to your own key from Settings > Profile > Security & access")
    return key


def call(method, path, body=None, timeout=LIST_TIMEOUT):
    """Send one request to Aurral's JSON API and return the parsed answer."""
    data = None
    headers = {"X-Api-Key": api_key(), "Accept": "application/json"}
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(base_url() + path, data=data, headers=headers, method=method)
    try:
        with _opener.open(request, timeout=timeout) as response:
            raw = response.read()
    except urllib.error.HTTPError as error:
        raw = error.read()
        try:
            payload = json.loads(raw)
        except ValueError:
            payload = {"message": raw[:200].decode("utf-8", "replace")}
        failure = ApiError(error.code, payload)
        failure.retry_after = error.headers.get("Retry-After")
        raise failure from None
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        raise Stop(f"Could not reach Aurral at {base_url()}: {error}") from None
    try:
        return json.loads(raw)
    except ValueError:
        raise Stop("Aurral sent an answer this script could not read. Check AURRAL_URL.") from None


def explain(error):
    """Turn an API error that should end the run into a Stop, or return None."""
    if error.code == "SPOTIFY_AUTH_REQUIRED":
        return Stop(
            "Spotify needs to be connected again. In Aurral, open Import playlist, "
            "choose Spotify and connect, then run this again."
        )
    if error.status == 401:
        return Stop("Aurral rejected the API key. Check AURRAL_API_KEY.")
    if error.status == 403 and error.payload.get("error") == "Forbidden":
        return Stop(
            "This API key is not allowed to import playlists. Use your own key, not the "
            "admin key, from an account that has playlist access."
        )
    if error.status == 404 and error.payload.get("error") == "Not found":
        return Stop(
            "Aurral has no playlist import route at this address. Check AURRAL_URL, and "
            "check the Aurral version. This script was built against 3.4.1."
        )
    return None


def hint(error):
    """A short reason for a refusal Aurral passed on from Spotify, or an empty string."""
    if error.status == 403:
        return " Spotify refused this playlist. Copying it into a playlist of your own in Spotify may help."
    if error.status == 404:
        return " Spotify did not hand this playlist to Aurral."
    return ""


def worth_retrying(error):
    """True for a failure on Spotify's side that a second try can clear."""
    text = str(error).casefold()
    return error.status in (502, 503, 504) or (
        error.status == 500 and ("timeout" in text or "timed out" in text)
    )


def clean(text):
    """Drop control characters, so a playlist name cannot send codes to the terminal."""
    return "".join(ch if ch.isprintable() else " " for ch in str(text))


def matches(patterns, playlist):
    name = playlist["name"].casefold()
    for pattern in patterns:
        if pattern == playlist["id"] or fnmatch.fnmatchcase(name, pattern.casefold()):
            return True
    return False


def already_imported(log_path):
    done = set()
    if not os.path.exists(log_path):
        return done
    with open(log_path, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except ValueError:
                continue
            if row.get("ok") and row.get("id"):
                done.add(str(row["id"]))
    return done


def playlists_from_file(path):
    """Read 'link-or-ID name' lines. Track counts are unknown, so tracks is None."""
    try:
        with open(path, encoding="utf-8-sig") as handle:
            lines = handle.read().splitlines()
    except OSError as error:
        raise Stop(f"Could not read {path}: {error.strerror or error}") from None
    playlists, seen = [], set()
    for number, line in enumerate(lines, 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        reference, _, name = line.partition(" ")
        if "\t" in reference:
            reference, _, rest = reference.partition("\t")
            name = f"{rest} {name}"
        name = " ".join(name.split())
        link = PLAYLIST_LINK.match(reference)
        playlist_id = link.group(1) if link else reference
        if playlist_id != LIKED_ID and not PLAYLIST_ID.fullmatch(playlist_id):
            raise Stop(f"{path} line {number}: expected a Spotify playlist link or ID first")
        if not name:
            raise Stop(f"{path} line {number}: add the playlist's name after the link")
        if playlist_id in seen:
            continue
        seen.add(playlist_id)
        playlists.append({"id": playlist_id, "name": name, "label": clean(name), "tracks": None})
    if not playlists:
        raise Stop(f"{path} names no playlists")
    return playlists


def plan(playlists, args, done):
    """Pair every playlist with the reason it is left out, or None to import it."""
    rows = []
    for playlist in playlists:
        reason = None
        if playlist["id"] == LIKED_ID and not args.liked:
            reason = "Liked Songs is off, add --liked"
        elif args.only and not matches(args.only, playlist):
            reason = "not in --only"
        elif matches(args.skip, playlist):
            reason = "matches --skip"
        elif playlist["tracks"] == 0 and not args.empty:
            reason = "no tracks"
        elif playlist["id"] in done and not args.force:
            reason = "already imported"
        rows.append((playlist, reason))
    return rows


def show(rows):
    width = min(max([len(p["label"]) for p, _ in rows] + [8]), 48)
    print(f"{'Playlist':<{width}}  {'Tracks':>6}  Action")
    for playlist, reason in rows:
        name = playlist["label"]
        if len(name) > width:
            name = name[: width - 1] + "…"
        tracks = "?" if playlist["tracks"] is None else playlist["tracks"]
        print(f"{name:<{width}}  {tracks:>6}  {reason and 'skip: ' + reason or 'import'}")


def wait_for_rate_limit(error):
    try:
        seconds = int(float(getattr(error, "retry_after", None) or 60))
    except ValueError:
        seconds = 60
    if seconds > MAX_RATE_LIMIT_WAIT:
        raise Stop(f"Aurral asked for a {seconds} second wait. Run this again later.")
    seconds = max(seconds, 1)
    print(f"  Aurral asked for a pause. Waiting {seconds} seconds.")
    time.sleep(seconds)


def import_one(playlist, args):
    body = {
        "provider": PROVIDER,
        "externalId": playlist["id"],
        "name": playlist["name"],
        "externalName": playlist["name"],
        "syncIntervalHours": args.sync_hours,
        "syncEnabled": args.sync_hours > 0,
    }
    for attempt in (1, 2, 3):
        try:
            return call("POST", "/api/playlists/import", body, timeout=IMPORT_TIMEOUT)
        except ApiError as error:
            if error.status == 429 and attempt == 1:
                wait_for_rate_limit(error)
                continue
            if worth_retrying(error) and attempt < 3 and args.retry_wait >= 0:
                print(f"  {playlist['label']}: {error}. Trying again in {args.retry_wait:g} seconds.")
                time.sleep(args.retry_wait)
                continue
            raise
    raise AssertionError("unreachable")


def parse_args(argv):
    parser = argparse.ArgumentParser(
        description="Import many Spotify playlists into Aurral in one run.",
        epilog="Without --run nothing is imported. See the top of this file for setup.",
    )
    parser.add_argument("--run", action="store_true", help="import for real")
    parser.add_argument("--only", action="append", default=[], metavar="PATTERN")
    parser.add_argument("--skip", action="append", default=[], metavar="PATTERN")
    parser.add_argument("--liked", action="store_true", help="include Liked Songs")
    parser.add_argument("--empty", action="store_true", help="include playlists with no tracks")
    parser.add_argument("--from-file", default=None, metavar="PATH", help="read playlists from a file")
    parser.add_argument("--sync-hours", type=int, default=24, metavar="N")
    parser.add_argument("--pause", type=float, default=30, metavar="SECONDS")
    parser.add_argument("--limit", type=int, default=None, metavar="N")
    parser.add_argument("--log", default="spotify-playlists.results.jsonl", metavar="PATH")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--retry-wait", type=float, default=RETRY_WAIT, metavar="SECONDS",
                        help="wait before retrying a timed out import, -1 for no retries")
    args = parser.parse_args(argv)
    if not 0 <= args.sync_hours <= 168:
        parser.error("--sync-hours must be from 0 to 168")
    if args.pause < 0:
        parser.error("--pause must be zero or more")
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be 1 or more")
    return args


def run(args):
    try:
        status = call("GET", "/api/playlists/import/spotify/status")
    except ApiError as error:
        raise (explain(error) or Stop(f"Aurral refused the request. {error}")) from None
    if not isinstance(status, dict) or not status.get("connected"):
        raise Stop(
            "No Spotify account is connected for this API key's user. In Aurral, open "
            "Import playlist, choose Spotify and connect. Use your own API key, not "
            "the admin key."
        )

    listing = None
    if args.from_file:
        playlists = playlists_from_file(args.from_file)
    else:
        try:
            listing = call("GET", "/api/playlists/import/spotify/playlists")
        except ApiError as error:
            if error.code == INCOMPLETE or "playlist items" in str(error):
                raise Stop(
                    f"Aurral gave up listing your Spotify playlists. {error}. Spotify sent "
                    "Aurral an empty or repeated page part way through your library, and "
                    "Aurral 3.4.1 treats that as a failed listing. Aurral's own import "
                    "window uses the same listing. Put the playlists you want in a text "
                    "file and use --from-file. See the top of this file for the format."
                ) from None
            raise (explain(error) or Stop(f"Aurral could not list Spotify playlists. {error}")) from None
        playlists = []
        for item in (listing.get("playlists") if isinstance(listing, dict) else None) or []:
            if not isinstance(item, dict):
                continue
            playlist_id = str(item.get("id") or "").strip()
            name = str(item.get("name") or "").strip()
            if not playlist_id or not name:
                continue
            try:
                tracks = int(item.get("trackCount") or 0)
            except (TypeError, ValueError):
                tracks = 0
            playlists.append({"id": playlist_id, "name": name, "label": clean(name), "tracks": tracks})
        if not playlists:
            raise Stop("Spotify returned no playlists for this account.")

    rows = plan(playlists, args, already_imported(args.log))
    todo = [playlist for playlist, reason in rows if reason is None]
    if args.limit is not None:
        todo = todo[: args.limit]

    account = status.get("displayName") or (isinstance(listing, dict) and listing.get("user")) or "Spotify"
    print(f"Spotify account: {clean(account)}")
    show(rows)
    total = sum(playlist["tracks"] or 0 for playlist in todo)
    size = "track counts unknown" if args.from_file else f"{total} tracks"
    sync = f"synced every {args.sync_hours} hours" if args.sync_hours > 0 else "imported once, no syncing"
    print(f"\n{len(todo)} of {len(playlists)} playlists to import, {size}, {sync}.")
    if not args.run:
        print("Nothing was imported. Add --run to import.")
        return 0
    if not todo:
        return 0

    failed = 0
    with open(args.log, "a", encoding="utf-8") as out:
        for index, playlist in enumerate(todo):
            if index:
                time.sleep(args.pause)
            row = {
                "id": playlist["id"],
                "name": playlist["name"],
                "at": int(time.time()),
                "syncHours": args.sync_hours,
            }
            stop = None
            try:
                answer = import_one(playlist, args)
                if not isinstance(answer, dict):
                    answer = {}
                row.update(
                    ok=bool(answer.get("success")),
                    playlistId=answer.get("playlistId"),
                    alreadyAdded=bool(answer.get("alreadyAdded")),
                    tracksQueued=answer.get("tracksQueued"),
                )
                if not row["ok"]:
                    row["error"] = "Aurral did not confirm the import"
            except ApiError as error:
                stop = explain(error)
                row.update(ok=False, error=str(error) + ("" if stop else hint(error)))
                if error.status == 429:
                    stop = Stop("Aurral is still rate limiting. Run this again later.")
            out.write(json.dumps(row, ensure_ascii=False) + "\n")
            out.flush()
            place = f"[{index + 1}/{len(todo)}]"
            if not row["ok"]:
                failed += 1
                print(f"{place} FAILED  {playlist['label']}: {clean(row['error'])}")
            elif row["alreadyAdded"]:
                print(f"{place} already in Aurral  {playlist['label']}")
            else:
                print(f"{place} imported  {playlist['label']}, {row['tracksQueued'] or 0} tracks")
            if stop:
                raise stop

    print(f"\nDone. {len(todo) - failed} sent, {failed} failed. Results are in {args.log}.")
    if failed:
        print("Run the same command again to retry the failed ones.")
    return 1 if failed else 0


def main(argv=None):
    args = parse_args(sys.argv[1:] if argv is None else argv)
    try:
        return run(args)
    except Stop as stop:
        print(f"Stopped: {stop}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("\nStopped. Run the same command again to carry on.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    sys.exit(main())
