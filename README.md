# HA-Aurral

Add-ons that connect [Aurral](https://github.com/lklynet/aurral), a self-hosted music server, with [Home Assistant](https://www.home-assistant.io/).

> **Not affiliated with Aurral.** This is an independent community project. It is not made, endorsed, or supported by the Aurral project or its maintainers, and it is not part of Home Assistant. "Aurral" and "Home Assistant" are the names of their own projects and are used here only to say what this software works with.
>
> For problems with this integration, card, or plugin, open an issue in [this repository](https://github.com/cladkins/HA-Aurral/issues). Do not report them to the Aurral project.

## What's here

| Part | Status | What it is |
| --- | --- | --- |
| [Save plays](plugins/save-plays/) | Available | An Aurral plugin that saves every song people play to your Library, including songs played on Home Assistant speakers, and can seed the Library from each user's Spotify import. |
| [DJ](plugins/dj/) | Early draft, needs Aurral 3.5.0 or newer | An Aurral plugin that hosts your Library like a radio DJ: a set of songs with a short spoken break ahead of every few, written by your own LLM and read by your own speech server. |
| [Spotify playlist batch import](#import-all-your-spotify-playlists) | Available | A script that imports many Spotify playlists into Aurral in one run. Aurral's web app imports one per pass. |
| [Home Assistant integration](#home-assistant-integration) | Phase 2 | A media player, sensors, and actions for one Aurral account. |
| [Dashboard card](#dashboard-card) | Phase 2 | Now playing, playback control, search, add to library, and play. Sized for wall tablets. |

## Install the Aurral plugin

This repository has two install links. Use the one for what you are installing.

| Installing | Where | Link |
| --- | --- | --- |
| Aurral plugins: Save plays, DJ | Aurral, **Settings > Plugins** | `https://github.com/cladkins/HA-Aurral/archive/refs/heads/plugins-dist.zip` |
| Home Assistant integration and card | HACS, custom repository | `https://github.com/cladkins/HA-Aurral` |

Do not paste the repository link into Aurral. It still installs the plugins, but they then update only when a Home Assistant release is published. If you installed that way, install once more from the plugins link to move over. Your plugin settings stay.

In Aurral, open **Settings > Plugins**, paste `https://github.com/cladkins/HA-Aurral/archive/refs/heads/plugins-dist.zip`, and choose **Save plays**. The plugin's [README](plugins/save-plays/README.md) covers settings and what to know before you turn it on.

**DJ** installs the same way on Aurral 3.5.0 or newer. On Aurral 3.4.1 it is listed as not loadable, and Save plays is unaffected. Its [README](plugins/dj/README.md) covers what it needs.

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
- If the list fails with `Spotify returned X of Y playlist items`, Spotify handed Aurral an empty page part way through your library and Aurral 3.4.1 stopped there. Put the playlists you want in a text file and run with `--from-file`. [Playlists you follow](#playlists-you-follow) shows the file format.
- Aurral gives Spotify 15 seconds per request. An import that times out is tried twice more, 10 seconds apart, before the script reports it as failed.
- The key is sent in a header to `AURRAL_URL` only. Over plain `http://` anyone on the same network can read it, so use the script on a network you trust.
- Built against Aurral 3.4.1. The routes it uses serve Aurral's web app, so an Aurral update can break it.

### Playlists you follow

Playlists you follow import the same way as your own, and they sync the same way afterwards.

When the list works, followed playlists show up in it next to your own. Pick them with `--only`, or leave them out with `--skip`.

When the list fails, or a followed playlist is missing from it, name the playlists in a text file:

1. In Spotify, right-click the playlist, choose **Share**, then **Copy link to playlist**.
2. Paste the link on its own line in a text file. Add a space, then the name the playlist should have in Aurral.
3. Repeat for each playlist. A bare playlist ID or a `spotify:playlist:` address works in place of the link.

```
# followed.txt. Lines that start with # are ignored.
https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4AsH4n Road Trip
spotify:playlist:5ABHKGoOzxkaa28ttQV9sE Gym Mix
1h0CEZCm6IbFTbxThn6Xcs Dinner Party
```

4. Look at what a run would do, then import a few as a test before the rest:

```sh
tools/import_spotify_playlists.py --from-file followed.txt
tools/import_spotify_playlists.py --from-file followed.txt --run --limit 3
tools/import_spotify_playlists.py --from-file followed.txt --run
```

What to know about followed playlists:

- Playlists owned by other people imported in testing against Aurral 3.4.1.
- Playlists made by Spotify, such as Daily Mix, Discover Weekly, This Is, and radio playlists, are untested. Spotify's documentation says apps read only playlists you own or co-edit, so Spotify may refuse some.
- A playlist Spotify refuses is reported as failed, and the run moves on to the next one. To bring that playlist in, copy its songs into a playlist of your own in Spotify and import the copy. The copy does not follow later changes to the original.
- Give every line its own name. Two playlists with one name are hard to tell apart in Aurral.
- Followed playlists tend to be long, and each import queues one download per missing track. Use `--limit` to import in batches.
- `--only`, `--skip`, `--limit`, and the results file work with `--from-file` too. Track counts show as `?`, because the script does not ask Spotify for them.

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

### Play on Home Assistant speakers

Aurral can play on any Home Assistant media player that plays a web address, including Music Assistant players. No Aurral tab has to be open, and only the API key is needed.

1. Open the Aurral integration and choose **Configure**.
2. Pick the speakers Aurral is allowed to use.
3. On the card, tap the playback device and pick a speaker. The media player's source selector does the same.

How it works:

- Home Assistant keeps the queue. It hands the speaker one track at a time and starts the next when a track ends.
- The speaker gets a Home Assistant address signed for that one track. The address expires after 12 hours. Home Assistant fetches the audio from Aurral with the API key and relays it, so no Aurral key, password, or session ever reaches a speaker.
- Aurral stays in step. Home Assistant saves the queue and position to Aurral's play queue, shares what is playing, and records a play in your Aurral history after half a track or at its end.
- With nothing queued, Play picks up Aurral's saved queue, at the saved position in the song when the speaker supports seeking.
- The position is saved when you pause, and when Home Assistant stops or the integration reloads. After a restart, press Play to carry on. A crash or power loss saves no position, so the song starts over.
- Pause, play, next, previous, shuffle, repeat, and the queue work on every speaker. Seek and volume work when the speaker supports them.
- The chosen playback device, shuffle, and repeat are remembered across Home Assistant restarts.

The **Stream format** option sends the original file by default. Choose MP3 or FLAC when a speaker cannot play your files. Aurral does the conversion. MP3 streams cannot seek.

Speakers need to reach Home Assistant on your network. Home Assistant uses the local network address set under **Settings > System > Network**.

### Play other people's playlists

The card has a **Playlists** button. It always lists the playlists of the account Home Assistant uses, and any playlist another person has shared with that account inside Aurral.

To also list the playlists of other Aurral users:

1. Open the Aurral integration and choose **Configure**.
2. Open the **Playlists from other users** section.
3. In **Aurral usernames**, type one username and press Enter. Repeat for each person. Use the name each person signs in to Aurral with.
4. Enter Aurral's **admin API key**, from **Settings > System > General** in Aurral.

The **Playlists** sensor shows how many playlists the card can play. Its attributes count them per owner and list any username that has no playlists, which is the quickest way to spot a typo.

Why an admin key: Aurral shows a playlist only to its owner, the people it is shared with, and an admin. A username alone gives no access.

What to know before you add the admin key:

- **The admin key has full control of Aurral.** Home Assistant stores it unencrypted in its `.storage` folder, as it does for every integration setting. Anyone who can read that folder, or a Home Assistant backup, can control Aurral.
- **The integration only reads with it.** It lists playlists, lists their tracks, fetches their artwork, and streams their audio. The code refuses to send anything but a read through the admin key, and the tests check this.
- **Only the usernames you list are shown.** Playlists of other users stay hidden, and the stream relay refuses playlist tracks it has not listed for those users.
- The safer route is sharing: each person adds the Home Assistant account to a playlist inside Aurral. That needs no admin key, and those playlists show up the same way.

Playing them:

- **On a Home Assistant speaker,** every track with a file plays.
- **On an open Aurral player,** only tracks that are also in the library play. An Aurral player fetches audio as its own account, so it cannot read another user's playlist files. The card says to pick a speaker when nothing in the playlist qualifies.
- Tracks Aurral has not downloaded are skipped.
- Tracks that need the admin key are left out of Aurral's saved play queue, because that queue belongs to the Home Assistant account.

### What you get

- **Media player.** Title, artist, album, artwork, position, and state of the Aurral player it follows, with play, pause, next, previous, seek, volume, mute, and shuffle. Pick which open Aurral player to follow with the source selector. The media browser lists library albums, and media search finds library tracks and albums.
- **Sensors.** Active downloads, queue length, and playlists.
- **Actions.** `aurral.search`, `aurral.add_track`, `aurral.add_album`, `aurral.browse_albums`, `aurral.browse_playlists`, `aurral.play_playlist`, `aurral.play_radio`, `aurral.play_dj`, `aurral.play_track`, `aurral.play_album`, `aurral.get_queue`, `aurral.queue_jump`, and `aurral.queue_remove`.
- **Diagnostics.** Download them from the integration page. The address, API key, and password are redacted.

### Dashboard card

The integration serves the card itself. No dashboard resource is needed. Edit a dashboard, choose **Add card**, and pick **Aurral**.

```yaml
type: custom:aurral-card
entity: media_player.aurral_homeassistant
```

The card opens on **Now playing**:

- **Device chips** along the top. Tap a chip to move playback to that speaker or open Aurral player. The chip in use is highlighted. Between two Home Assistant speakers the music moves with you: the old speaker stops, and the new one takes over the same song at the same position. Paused music stays paused and resumes on the new speaker when you press Play. A speaker without seek support starts the song over.
- **Cover art** across the full width, with the title, album, and artist under it.
- **Progress bar.** Tap it to seek.
- **Controls** in one row: shuffle, previous, play or pause, next, repeat.
- **Volume** as a wide bar.
- **Start radio**, the tower button beside the title, when the song on is a Library song.
- **DJ**, the round button on the other side of the title, when the card's "Show the DJ button" setting is on. One tap starts a mix built from the account's own plays. For a set from a request, use the DJ function button below.

**Function buttons** along the bottom switch what the card shows:

- **Search.** Finds songs, albums, and playlists. Playlists match by name or by owner and get Play and Shuffle. Songs and albums in the library get Play and Add to queue. Library songs and albums also get Start radio. Artists show as their own rows with Start radio. Other songs and albums get Add to library, which asks Aurral to download them. An album needs MusicBrainz IDs in the search result to be added, so a few albums show no button.
- **Library.** Albums by cover. Tap a cover to play the album.
- **Playlists.** Play or shuffle a playlist.
- **DJ.** Off until you turn on **Show the DJ button** in the visual editor, or set `show_dj: true`. Type what you want to hear, such as 90s rock, or leave the box empty for a mix built from your own plays. Press the button and the DJ builds a set, which takes from a few seconds to two minutes. The set starts on this card's default playback device, or on the device in use when the card has no default. It needs the DJ plugin, described under DJ below.
- **Queue.** What plays next. Tap a song's play button to jump to it, or the cross to remove it. With no device chosen, it shows Aurral's saved queue, read-only. Long queues show 100 songs around the current one.

Away from Now playing, a small strip at the top keeps the current song and a play or pause button in view.

The visual editor picks the Aurral media player, sets the library album order, and hides any of the device chips, the volume bar, the Start radio buttons, or the Search, Library, Playlists, and Queue buttons. It also turns on the DJ button.

**Radio.** Start radio builds a station from a song, an album, or an artist. Aurral picks the songs, from your Library only. A song station opens with the song itself. On a Home Assistant speaker the station asks Aurral for more songs when three or fewer are left, and ends when your Library has nothing new to offer. On an Aurral player the station is one batch of 50 songs. An artist outside your Library works when Aurral has a metadata source for similar artists. The `aurral.play_radio` action does the same from automations.

**DJ.** The `aurral.play_dj` action starts a DJ set on the playback device in use: songs from your Library with a short spoken break ahead of every few. It needs the [DJ plugin](plugins/dj/) installed and turned on in Aurral, which needs Aurral 3.5.0 or newer. The card's DJ buttons do the same: the round button on Now playing starts the mix with one tap, and the DJ function button takes a request. Both show a busy state while the plugin builds the set. When a set comes back without spoken breaks, Now playing shows the plugin's message for a minute, such as which server took too long.

```yaml
action: aurral.play_dj
data:
  request: 90s rock
```

- Leave `request` out for a mix built from the Aurral account's own plays. With one account for the whole house, that is the house's plays.
- Building a set takes from a few seconds to two minutes, and the action waits for it. Music you start while a set is being built stays: the newest request wins, and the late set is dropped. Asking the DJ twice plays the newer set only. In a voice script, start it from a script called with `script.turn_on`, which does not wait.
- On a Home Assistant speaker the DJ keeps going: with three or fewer tracks left, the integration asks the plugin for the next set. Set `keep_going: false` to stop after one set. On an Aurral player it is one set.
- Each new set costs one LLM call and a few speech calls on your own servers. Sets are asked for only while music plays.
- The breaks are tracks in the queue. Skip one like any song.

**Card size.** The card keeps one size while you move between Now playing, Search, Library, Playlists, and Queue. Long lists scroll inside the card.

- On a Sections dashboard, open the card editor and use the **Layout** tab. The card starts at 12 columns by 10 rows, and you drag it to any size from 6 rows up.
- On Masonry and other views, set "Card height" in the card editor, or `height: 700` in YAML. The value is in pixels, from 380 to 2000. Empty means 640.
- A short card hides the volume bar first, then the cover art, so the controls stay in view.

**Devices to show, per card.** In the visual editor, tick devices under "Devices to show". The list holds the devices the chosen Aurral player offers. In YAML:

```yaml
devices:
  - Kitchen
  - Living Room
```

The card then shows chips for those devices only. Leave the list empty to show every device. The list hides chips on this card. Other cards, and the default device below, are not affected.

**Default playback device, per card.** In the visual editor, pick a device under "Default playback device". In YAML, set `default_device: Kitchen`. Each card holds its own default, so the kitchen tablet sends music to the kitchen and the office tablet to the office.

- The card switches to its default device when it starts new music: Play on an album, song, or playlist, or the Play button while nothing is on.
- Music that is playing or paused on another device stays there when you press Play or add a song to the queue.
- Starting a new album, song, or playlist from the card moves the music to the card's default device. The player holds one queue, so the other device stops.
- A device chip you tap on the card wins over the default. The card keeps your pick for as long as the player stays on that device. When the player moves to another device from somewhere else, or the page reloads, the default applies again.
- The default chip shows a "default" tag. A name that matches no device does nothing.

The layout takes its cues from the Mediocre Media Player Cards project by Anton T. Adamsen. No code from that project is used.

### If the card looks out of date

Browsers and wall tablet apps keep copies of dashboard files. After an update, the card can keep showing its old layout.

- From version 0.6.1 on, the card checks itself. When the integration is newer than the card the browser is running, the card shows a yellow bar with a **Reload** button. Tap it.
- For a card older than 0.6.1, clear the copy by hand once. In a browser, hard-refresh with Ctrl+Shift+R, or Cmd+Shift+R on a Mac. In the Home Assistant app, open Settings, Companion app, Debugging, and reset the frontend cache.
- To see which version a browser is running, open its developer console. The card prints `AURRAL-CARD` and its version when it loads.

### Known limits

- **Speaker playback is one track at a time.** Home Assistant starts each track when the last one ends, so there is a short gap between tracks and no crossfade.
- **Track end is detected from the speaker's state.** A speaker that reports its state late or wrongly can skip late or stop at the end of a track. Some speakers, Music Assistant players among them, stay "playing" at the end of a song. The integration then moves on when the speaker reports a position back at the start, when a speaker that named the Aurral stream as its content names a song of its own instead, or 10 seconds after the song's length as a last resort. Music Assistant's "Don't stop the music" (Autoplay) starts such a song at the end of each track. Turn it off for speakers Aurral plays on, or you hear a moment of that song before the next Aurral track. Each play request also asks a speaker with its own queue to replace that queue. Stopping a speaker from its own app mid-track stops the queue and keeps it. Press Play to start that track again.
- **Repeat is offered on speakers only.** Open Aurral players offer shuffle. Aurral's player channel has no way to set a repeat mode directly.
- **A signed stream address works for 12 hours** for anyone on your network who sees it. It covers one track.
- **Open Aurral players are one account.** The integration sees only Aurral players signed in to the account it uses. Tablets signed in to a different Aurral account are invisible to it.
- **The live player channel is not part of Aurral's documented API.** Aurral may change it in any release. The integration checks every message and falls back to the saved play queue when something does not match.
- **Songs outside the library cannot be played in full.** Aurral only offers a 30 second preview for them. Add the song, wait for the download, then play it.
- **Home Assistant appears as a device** named "Home Assistant" in Aurral's device list, and as a signed-in session under **Devices**. The session is signed out when the integration unloads.
- **An unknown Aurral API version stops setup** with a clear message. Only version 2 has been tested.
- **Aurral's plugin installer may list `custom_components/aurral` as a folder it cannot load** when you install from the repository link and the latest release has no plugins zip yet. It is not a plugin. The plugins link never lists it.

### Tested live and tested only in unit tests

Checked against a real Aurral 3.4.1 server with a throwaway script, before the integration was written:

- API key sign-in, search, library browse, the saved play queue, and the active download count.
- Password sign-in and the websocket session.
- Seeing a browser player's state, and pause, play, seek, and next.
- Library audio streams and the 30 second preview for songs outside the library.

Checked on a real Home Assistant and Aurral pair after Phase 1 merged:

- Setup with API key, username, and password, the live player channel, both sensors, and Play from Home Assistant reaching a browser player.

Checked only by the automated tests, against a fake Aurral server:

- All of speaker playback: the signed stream relay, queue advance at track end, saving the queue and plays to Aurral, the speaker options, and switching between a speaker and an Aurral player. The speaker in the tests is a fake.
- Everything inside Home Assistant: the config flow, reauth, reconfigure, entities, actions, diagnostics, and the artwork proxy.
- Adding a track to the library, volume, mute, shuffle, starting playback of a track or album, and choosing a player.
- Reconnect and backoff, and signing in again after Aurral ends the session.
- The card, in a headless browser with fake data.
- Radio: the station request, the queue top-up, and the card buttons. No radio call has run against a real Aurral server.
- DJ: the request to the plugin, the set order with its breaks, asking for the next set, the error messages, the card's DJ button, and the card's note for a set without breaks. The request itself was also run by hand against the DJ plugin on an Aurral test lab with a personal API key. No DJ set has played on a real speaker.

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
node tests/dj/run.mjs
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

### Releases

The plugins and the Home Assistant integration ship apart.

**Home Assistant.** HACS reads this repository's releases. Publish a release to ship the integration and the card.

**Aurral plugins.** Aurral installs from the `plugins-dist` branch, through the link `https://github.com/cladkins/HA-Aurral/archive/refs/heads/plugins-dist.zip`. The branch holds the folders under `plugins/` and nothing else. To ship the plugins on main, open **Actions > Publish plugins** and press **Run workflow**. The workflow tests the plugins and moves the branch. It makes no release and no tag, so HACS sees nothing. Aurral checks the link for updates and compares each plugin's own version, so raise `version` in a plugin's `manifest.json` with every change.

**Older installs.** An Aurral server that installed from `https://github.com/cladkins/HA-Aurral` keeps reading the latest release. Each release still gets `aurral-plugins.zip` attached, about a minute after it is published, so those servers keep working. They get plugin changes only with a release. Install once from the link above to move a server to the branch.

To build the release zip yourself:

```sh
.github/scripts/package-plugins.sh dist/aurral-plugins.zip
```

## Affiliation

HA-Aurral is not affiliated with the [Aurral](https://github.com/lklynet/aurral) project. It talks to an Aurral server you run yourself, through Aurral's API. Parts of it rely on behavior Aurral does not document, so an Aurral update can break them without notice. When that happens, the fix belongs here, not with Aurral.

## License

MIT. See [LICENSE](LICENSE).
