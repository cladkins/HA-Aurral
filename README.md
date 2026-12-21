# HA-Aurral

Add-ons that connect [Aurral](https://github.com/lklynet/aurral), a self-hosted music server, with [Home Assistant](https://www.home-assistant.io/).

This is a community project. It is not part of Aurral or Home Assistant.

## What's here

| Part | Status | What it is |
| --- | --- | --- |
| [Save plays](plugins/save-plays/) | Available | An Aurral plugin that saves every song people play to your Library, including songs played on Home Assistant speakers, and can seed the Library from each user's Spotify import. |
| [Spotify playlist batch import](#import-all-your-spotify-playlists) | Available | A script that imports many Spotify playlists into Aurral in one run. Aurral's web app imports one per pass. |
| [Home Assistant integration](#home-assistant-integration) | Phase 1 | A media player, sensors, and actions for one Aurral account. |
| [Dashboard card](#dashboard-card) | Phase 1 | Now playing, playback control, search, add to library, and play. Sized for wall tablets. |

## Install the Aurral plugin

In Aurral, open **Settings > Plugins**, paste `https://github.com/cladkins/HA-Aurral`, and choose **Save plays**. The plugin's [README](plugins/save-plays/README.md) covers settings and what to know before you turn it on.

## Import all your Spotify playlists

`tools/import_spotify_playlists.py` lists the playlists on your connected Spotify account and asks Aurral to import each one you pick. It needs Python 3.9 or newer and nothing else.

1. In Aurral, connect Spotify once: open **Import playlist**, choose **Spotify**, and press **Connect Spotify**.
2. Copy your own API key from **Settings > Profile > Security & access**. The admin API key does not work, because the Spotify connection belongs to a user account.
3. Set the address and key, then look at what a run would do:

```sh
export AURRAL_URL=http://aurral.local:3001
export AURRAL_API_KEY=your-key
tools/import_spotify_playlists.py
```

Nothing is imported until you add `--run`:

```sh
tools/import_spotify_playlists.py --run                   # everything listed as "import"
tools/import_spotify_playlists.py --only "Road*" --run    # by name, * and ? are wildcards
tools/import_spotify_playlists.py --skip "Daily*" --run
tools/import_spotify_playlists.py --liked --run           # include Liked Songs
```

What to know:

- Each import queues one download per missing track. The script waits 30 seconds between playlists so your download sources are not flooded. Change it with `--pause`, and cap a run with `--limit`.
- Playlists sync with Spotify every 24 hours. Change it with `--sync-hours`, or use `--sync-hours 0` to import once.
- Liked Songs and empty playlists are left out unless you add `--liked` or `--empty`.
- Running again is safe. The script records each import in `spotify-playlists.results.jsonl` and skips what is already there. The file holds your playlist names and is git-ignored.
- If the list fails with `Spotify returned X of Y playlist items`, Spotify handed Aurral an empty page part way through your library and Aurral 3.4.1 stopped there. Put the playlists you want in a text file, one per line as a Spotify link or ID followed by a name, and run with `--from-file mine.txt`. Followed playlists go in the same file and imported fine in testing.
- Aurral gives Spotify 15 seconds per request. An import that times out is tried twice more, 10 seconds apart, before the script reports it as failed.
- The key is sent in a header to `AURRAL_URL` only. Over plain `http://` anyone on the same network can read it, so use the script on a network you trust.
- Built against Aurral 3.4.1. The routes it uses serve Aurral's web app, so an Aurral update can break it.

Run the script with `--help`, or read the top of the file, for every option.

## Home Assistant integration

Tested with Aurral 3.4.1 (API contract version 2) and Home Assistant 2026.12.3.

### Install

With HACS: add `https://github.com/cladkins/HA-Aurral` as a custom repository of type **Integration**, install **Aurral**, and restart Home Assistant.

By hand: copy `custom_components/aurral` into the `custom_components` folder of your Home Assistant config, then restart.

### Set up

1. In Aurral, sign in as the account Home Assistant acts as. Copy its personal API key from **Settings > Profile > Security & access**. The admin API key is not supported.
2. In Home Assistant, open **Settings > Devices & services > Add integration** and pick **Aurral**.
3. Enter the Aurral address and the API key. To see and control live playback, also enter the username and password of the same account.

The username and password are optional. Aurral's live player channel refuses API keys, so the sign-in is what lets Home Assistant see and control playback as it happens. Without it you still get search, add to library, sensors, and the saved play queue, with no playback control.

The API key and the sign-in have to belong to one Aurral account. Aurral ties the play queue and the live player to an account, so the form refuses a username that does not match the key. Nothing about the account is fixed in the code. To use a different account, enter its key and its sign-in.

To change the server or the account later, open the integration and choose **Reconfigure**. If Aurral refuses the saved key or password, Home Assistant asks you to sign in again.

### What you get

- **Media player.** Title, artist, album, artwork, position, and state of the Aurral player it follows, with play, pause, next, previous, seek, volume, mute, and shuffle. Pick which open Aurral player to follow with the source selector. The media browser lists library albums, and media search finds library tracks and albums.
- **Sensors.** Active downloads and queue length.
- **Actions.** `aurral.search`, `aurral.add_track`, `aurral.play_track`, and `aurral.play_album`.
- **Diagnostics.** Download them from the integration page. The address, API key, and password are redacted.

### Dashboard card

The integration serves the card itself. No dashboard resource is needed. Edit a dashboard, choose **Add card**, and pick **Aurral**. The visual editor asks for the Aurral media player and lets you hide search, the volume slider, or the device picker.

```yaml
type: custom:aurral-card
entity: media_player.aurral_homeassistant
```

The card shows which Aurral player it controls. With more than one Aurral player open on the account, tap the device name to pick another. Play, pause, volume, and anything you start from search then go to that player.

Search results that are in the library get Play and Add to queue buttons. Other songs get an Add to library button, which asks Aurral to download the track.

### Known limits

- **Playback happens in an open Aurral player.** Phase 1 controls an Aurral web or app player signed in to the same account. With no player open, there is nothing to control and Play does nothing. Playing on Home Assistant speakers is Phase 2.
- **One account.** The integration sees only players signed in to the account it uses. Tablets signed in to a different Aurral account are invisible to it.
- **The live player channel is not part of Aurral's documented API.** Aurral may change it in any release. The integration checks every message and falls back to the saved play queue when something does not match.
- **Songs outside the library cannot be played in full.** Aurral only offers a 30 second preview for them. Add the song, wait for the download, then play it.
- **Home Assistant appears as a device** named "Home Assistant" in Aurral's device list, and as a signed-in session under **Devices**. The session is signed out when the integration unloads.
- **An unknown Aurral API version stops setup** with a clear message. Only version 2 has been tested.
- **Aurral's plugin installer may list `custom_components/aurral` as a folder it cannot load** when you install Save plays from this repository. That is expected. It is not a plugin.

### Tested live and tested only in unit tests

Checked against a real Aurral 3.4.1 server with a throwaway script, before the integration was written:

- API key sign-in, search, library browse, the saved play queue, and the active download count.
- Password sign-in and the websocket session.
- Seeing a browser player's state, and pause, play, seek, and next.
- Library audio streams and the 30 second preview for songs outside the library.

Checked only by the automated tests, against a fake Aurral server:

- Everything inside Home Assistant: the config flow, reauth, reconfigure, entities, actions, diagnostics, and the artwork proxy.
- Adding a track to the library, volume, mute, shuffle, starting playback of a track or album, and choosing a player.
- Reconnect and backoff, and signing in again after Aurral ends the session.
- The card, in a headless browser with fake data.

## Layout

```
custom_components/aurral/   The Home Assistant integration. HACS installs this folder.
card/                       TypeScript source of the dashboard card. Builds to custom_components/aurral/frontend/.
plugins/                    Aurral plugins. Each folder is one plugin and holds everything it needs.
tests/                      Tests that run without an Aurral or Home Assistant server.
tools/                      Helper scripts: the Spotify playlist batch import, and scripts for plugin development.
```

Run the tests with:

```sh
node tests/check-plugins.mjs
node tests/save-plays/run.mjs
python3 tests/import-spotify-playlists/run.py
```

The integration tests need Python 3.14:

```sh
python -m pip install -r requirements-test.txt
python -m pip install -c "$(python -c "import homeassistant, pathlib; print(pathlib.Path(homeassistant.__file__).parent / 'package_constraints.txt')")" -r requirements-test.txt home-assistant-frontend
python -m pytest tests/aurral
```

Build the card after changing `card/src`, and commit the built file:

```sh
cd card && npm ci && npm run check
```

Every pull request runs these tests, hassfest, HACS validation, and a CodeQL security scan.

## License

MIT. See [LICENSE](LICENSE).
