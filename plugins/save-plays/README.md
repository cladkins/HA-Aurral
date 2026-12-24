# Save plays

An [Aurral](https://github.com/lklynet/aurral) plugin that fills your Library from what people actually listen to.

> **Not affiliated with Aurral.** This plugin is an independent community project. The Aurral project and its maintainers did not make it and do not endorse or support it. Report problems in [this repository](https://github.com/cladkins/HA-Aurral/issues), not to Aurral.

It does three jobs. Each one asks Aurral to do the work through Aurral's own API, so downloads go through the download sources you already set up and land in your Library folder. The plugin downloads nothing itself.

| Job | Default | What it does |
| --- | --- | --- |
| Save every play | On | Each time someone plays a song in Aurral, the plugin asks Aurral to keep that track in the Library and to download a copy when the Library has none. Flow and playlist tracks that someone plays stay in the Library. |
| Save Home Assistant plays | Off | Every 15 minutes, reads Home Assistant's history for your speakers and saves each song that played for 30 seconds or more. |
| Seed from Spotify imports | Off | Every 15 minutes, reads each user's imported Spotify data, takes the artists they played in the last N days, adds each artist to the Library with a "top tracks only" rule, and Aurral downloads those tracks. |

Built and tested against Aurral 3.4.1, plugin API 1. Aurral's plugin API is in beta, so an Aurral update can break this plugin.

## Install

1. In Aurral, open **Settings > Plugins**.
2. Paste `https://github.com/cladkins/HA-Aurral/archive/refs/heads/plugins-dist.zip` and choose **Save plays**. Use this link, not the repository's own address: it gets plugin updates as soon as they are published.
3. Turn the plugin on, and leave its **Admin access** capability on. The plugin needs Aurral's API to request tracks.
4. Press **Test**. The message shows where songs are saved and what each job is doing.

To install by hand, copy this folder into the `plugins` folder of Aurral's data folder.

## Settings

| Setting | Use |
| --- | --- |
| Users to skip | Usernames whose plays and Spotify imports are never saved, separated by commas. |
| Download from Spotify imports | Switch for the Spotify job. |
| Days of Spotify listening | How far back to go, counted from the newest play in each user's import. Empty means 30. |
| Top tracks per artist | 1 to 50. Empty means 10. |
| Save songs played through Home Assistant | Switch for the Home Assistant job. |
| Home Assistant URL | The address Aurral's server uses to reach Home Assistant, like `http://192.168.1.10:8123`. |
| Home Assistant token | A long-lived access token. In Home Assistant, open a user profile, then **Security**. A non-admin user is enough. |
| Players to watch | `media_player` entity IDs separated by commas. Empty means every Music Assistant player. Once you list any player, only the listed ones are watched. |
| Dry run | Logs what the plugin would save and changes nothing. |

Start with **Dry run** on, read the log, then turn it off.

## Where to watch it work

- **Settings > System > Logs**, filtered to `plugin:save-plays`. One line per decision, such as `Artist - Song was queued for download`, and a summary line per scheduled run.
- **Activity** in the sidebar, for the downloads themselves.
- **Test** on the plugin's page, for totals.

## How each job decides

### Plays in Aurral

The plugin listens for Aurral's `track.played` event and calls `POST /api/library/downloads/track`. Aurral answers that the track is already owned, was kept from a file it already had, is already downloading, or was queued.

Aurral 3.4.1 records no play for 30-second previews, so previews never reach the plugin.

### Home Assistant

The plugin calls Home Assistant's REST API (`/api/states` and `/api/history/period`) with your token.

- A play starts when a player shows a new artist and title while its state is `playing`, and counts once that song has been on for 30 seconds. Shorter is a skip.
- Only content the player reports as `music` counts. YouTube on an Apple TV reports no content type, so its videos are dropped. YouTube, Twitch, Netflix, Disney+ and Hulu are also skipped by app name. YouTube Music is allowed.
- The same song on two players is saved once, and a song is requested at most once a day.
- The first run goes back 10 days, which is how much history Home Assistant keeps by default. After that, each run picks up where the last one ended.
- Players added later are read from then on, not from 10 days back.

Home Assistant knows which speaker played a song, not which person. These songs go to the shared Library and are not added to anyone's play history in Aurral.

### Spotify imports

Aurral stores a Spotify data import as per-artist totals, with no song list. So this job works from artists, not from the exact songs someone played.

- For each user, the window is the last N days before the newest play in that user's import, not the last N days before today.
- Artists are matched to MusicBrainz by exact name, ignoring case and accents. No exact match means the artist is skipped, so a near miss never downloads the wrong artist.
- An artist who is already monitored is left as set.
- Each artist is handled once. Progress is kept in the plugin's data folder.

## Things to know before you turn it on

- **It reads Aurral's database.** Aurral's API gives a plugin no way to read a user's Spotify import, so the Spotify job opens `aurral.db` read-only with Node's built-in SQLite and reads `spotify_import_artists` plus usernames. This is outside the supported plugin API. An Aurral update that changes those tables stops the Spotify job with a clear error. The other two jobs keep working. With the Spotify switch off, the database is never opened.
- **It acts as an admin.** Like every plugin with API access, it can do anything an admin can do in Aurral. It only calls routes for track downloads, the download queue, artist search, and artist monitoring.
- **Volume.** The Spotify job can add a lot. 200 artists at 50 top tracks each is 10,000 tracks. Use dry run first.
- **Your Home Assistant token is stored in Aurral's settings.** Use a token from a non-admin Home Assistant user.
- **Songs with several artists** arrive from some players as one combined name, such as `First Artist, Second Artist`, and are requested that way.

## Development

Tests that need no servers:

```sh
node tests/save-plays/run.mjs
```

Against a real Aurral, with a developer key for its plugin MCP server:

```sh
export AURRAL_MCP_URL=http://aurral.local:3001/api/mcp
export AURRAL_TOKEN=aurral_dev_...

tools/aurral_plugin.py push plugins/save-plays
tools/aurral_plugin.py test save-plays test
tools/aurral_plugin.py test save-plays events.track.played tests/save-plays/inputs/play-dry-run.json
tools/aurral_plugin.py test save-plays scheduled tests/save-plays/inputs/spotify-dry-run.json
tools/aurral_plugin.py logs save-plays
```

Aurral refuses `push` while the plugin is on. Turn it off, push, then turn it back on.

`play-library-track.json` runs with dry run off and names a real track. If your Library has it, Aurral answers "already in the Library". If not, Aurral queues a download.

Two inputs exist only for testing, and work only in a dry run: `sampleImports` (rows shaped like the database's) and `sampleHistory` (history shaped like Home Assistant's answer). Aurral never sends either.
