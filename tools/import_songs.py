#!/usr/bin/env python3
"""One-time import: send a list of songs through the Save plays plugin.

  tools/import_songs.py songs.json [start] [count]

songs.json is a list of objects with "artist" and "title", and optionally
"album", "durationMs" and "playedAt" (milliseconds). Each song goes to Aurral as
a track.played event through the plugin MCP server's test_plugin tool, with dry
run off for that call. Aurral keeps the song or queues a download, the same as
for a real play.

Results are appended to songs.json.results.jsonl, and songs already sent
successfully are skipped, so the script is safe to run again after a failure.

Needs AURRAL_MCP_URL and AURRAL_TOKEN. See tools/aurral_plugin.py.

This starts real downloads. Song lists hold personal listening history, so keep
them out of git. The repo's .gitignore covers an import/ folder for them.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aurral_plugin import tool  # noqa: E402

PLUGIN_ID = "save-plays"


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    path = sys.argv[1]
    start = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    count = int(sys.argv[3]) if len(sys.argv) > 3 else None
    with open(path) as handle:
        songs = json.load(handle)

    results_path = path + ".results.jsonl"
    done = set()
    if os.path.exists(results_path):
        with open(results_path) as handle:
            for line in handle:
                row = json.loads(line)
                if row.get("ok"):
                    done.add((row["artist"], row["title"]))

    sent = 0
    with open(results_path, "a") as out:
        for index, song in enumerate(songs):
            if index < start or (count is not None and sent >= count):
                continue
            if (song["artist"], song["title"]) in done:
                continue
            answer = tool("test_plugin", {
                "id": PLUGIN_ID,
                "path": "events.track.played",
                "input": {
                    "settings": {"dryRun": False},
                    "user": {"id": 0, "username": "import"},
                    "track": {
                        "id": f"import-{index}",
                        "title": song["title"],
                        "artist": song["artist"],
                        "album": song.get("album"),
                        "durationMs": song.get("durationMs"),
                        "artistMbid": None,
                        "albumMbid": None,
                        "trackMbid": None,
                    },
                    "playedAt": song.get("playedAt") or int(time.time() * 1000),
                    "source": "import",
                },
            })
            try:
                parsed = json.loads(answer)
            except ValueError:
                parsed = {"ok": False, "error": answer[:300]}
            logs = [entry.get("message") for entry in parsed.get("logs", [])]
            row = {
                "index": index,
                "artist": song["artist"],
                "title": song["title"],
                "ok": bool(parsed.get("ok")),
                "logs": logs,
                "error": parsed.get("error"),
            }
            out.write(json.dumps(row, ensure_ascii=False) + "\n")
            out.flush()
            print(index, "OK " if row["ok"] else "ERR", logs[-1] if logs else row["error"])
            sent += 1


if __name__ == "__main__":
    main()
