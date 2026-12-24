# DJ

An [Aurral](https://github.com/lklynet/aurral) plugin that hosts your Library like a radio DJ. It picks a set of songs and plays a short spoken break ahead of every few.

> **Not affiliated with Aurral.** This plugin is an independent community project. The Aurral project and its maintainers did not make it and do not endorse or support it. Report problems in [this repository](https://github.com/cladkins/HA-Aurral/issues), not to Aurral.

> **Early draft. Needs Aurral 3.5.0 or newer.** The plugin uses listener access, action results, and plugin pages, which arrived in Aurral 3.5.0. Aurral 3.4.1 lists the plugin as one it can't load and leaves your other plugins alone.

## What it does

1. A listener opens the **DJ** page in their Library and presses **Start my mix**, or types a request such as `90s rock` and presses **Start DJ**.
2. The plugin picks the songs. With no request, it starts from the songs that listener plays most and adds Aurral's radio built from them. With a request, an LLM turns the words into artists, genres, and search phrases, and Aurral looks those up in the Library. A request for a holiday, season or occasion, such as Christmas music, works differently: the set takes only songs that carry the theme word in their title, album or genre, plus Library songs from your playlists named for it.
3. An LLM writes one short break for each group of songs.
4. A speech server reads each break into an MP3.
5. The plugin files the MP3s in the Library folder, has Aurral scan them in, and starts the set in the listener's player: break, songs, break, songs.

The whole set is built in one go, in a few seconds to a minute or two depending on your LLM and speech server. Aurral takes player commands from a listener only, so a plugin cannot add breaks to a queue in the background while music plays.

Every song comes from your Library. The plugin downloads nothing and plays no previews.

## What you need

- Aurral 3.5.0 or newer.
- An OpenAI-compatible LLM server. [Ollama](https://ollama.com) works: use its address with `/v1` on the end.
- An OpenAI-compatible speech server that can return MP3. [Kokoro-FastAPI](https://github.com/remsky/Kokoro-FastAPI) works.

Both servers must be reachable from the Aurral server. Nothing is sent anywhere else.

## Install

1. In Aurral, open **Settings > Plugins**.
2. Paste `https://github.com/cladkins/HA-Aurral/archive/refs/heads/plugins-dist.zip` and choose **DJ**. Use this link, not the repository's own address: it gets plugin updates as soon as they are published.
3. Fill in the LLM and speech server settings.
4. Turn the plugin on, and leave every one of its capabilities on. It needs admin access for the Library scan, listener access to pick songs and start the set, and pages for the DJ page.
5. Press **Test**. The message tells you whether both servers answered, and whether the model and voice exist.

To install by hand, copy this folder into the `plugins` folder of Aurral's data folder.

## Settings

| Setting | Use |
| --- | --- |
| LLM address | An OpenAI-compatible address that ends in `/v1`, like `http://192.168.1.10:11434/v1` for Ollama. |
| LLM model | The model name as your server lists it. |
| LLM key | Only for a server that needs one. |
| Speech server address | An OpenAI-compatible speech address that ends in `/v1`, like `http://192.168.1.10:8880/v1` for Kokoro-FastAPI. |
| Speech model | Empty means `kokoro`. |
| Voice | Empty means `af_bella`. |
| Voice volume | A percent, 50 to 400. Empty means the server's own level. Try 200 if the DJ is quieter than the music. |
| Speech server key | Only for a server that needs one. |
| DJ name | The name the DJ uses on air. Empty means `Aurral DJ`. Breaks show under this artist in the Library. |
| How the DJ talks | A few words on tone, such as `Warm, brief, a little dry`. |
| Songs per set | 4 to 60. Empty means 24. |
| Songs between breaks | 2 to 8. Empty means 4. |
| Hours to keep old breaks | 1 to 168. Empty means 24. |

Each listener also has one setting of their own under **Settings > My plugins**: **What the DJ calls you**.

## Things to know before you turn it on

- **Breaks are real Library tracks.** Each set adds a few small MP3s under `<Library folder>/<DJ name>/DJ set <code>/`. They show in the Library as an artist with one album per set. A daily run deletes the folders of sets older than **Hours to keep old breaks** and starts a quick scan, which drops them from the Library. Expect a set's breaks to stay for one to two days.
- **It deletes only its own folders.** The daily run removes a folder only when it is named `DJ set <code>` and sits one level under the DJ's artist folder inside the Library folder. It never deletes a Library track by ID.
- **Each set starts a quick Library scan.** On a large Library or slow storage the scan can take longer than the plugin waits. The set then plays without breaks, and the message says so.
- **Breaks count as plays.** Aurral records a play for each break. The plugin adds the break titles to the listener's taste exclusions, so breaks stay out of their recommendations. They still show in play history, and a scrobbler may still see them.
- **When a server is down, the music still plays.** With the LLM down, the DJ reads plain lines such as "Up next, Song by Artist". With the speech server down, the set plays without breaks.
- **It acts as an admin and as the listener.** The admin key is used for the Library scan only. Everything else runs as the listener who pressed the button: reading their plays, picking songs, and setting their taste exclusions.
- **Song titles go to your LLM, and break text goes to your speech server.** So does the listener's request and the name they chose. Use servers you trust.
- **Voice volume needs a server that supports it.** The plugin sends it as `volume_multiplier`, a Kokoro-FastAPI field. Another speech server may ignore it or refuse the request, and then the set plays without breaks. Leave it empty there. A high value can distort the voice. A change applies to new sets only.
- **Requests are loose.** The LLM suggests artists and genres, and Aurral matches them against what the Library has. A request the Library cannot match plays the listener's own mix, and the message says so. A themed request with fewer than 6 matches plays those first and fills the rest from the listener's mix.
- **Home Assistant speakers.** The set starts in the Aurral player of the listener who pressed the button. To start a set on a Home Assistant speaker, use the Home Assistant integration in this repository: its `aurral.play_dj` action, or the DJ button on its dashboard card.

## Where to watch it work

- **Settings > System > Logs**, filtered to `plugin:dj`. One line per set, such as `Set for sam: 24 songs, 6 of 6 breaks, LLM script, 14s`.
- The **DJ** page, which shows the listener's last set and plays it again.

## Tested live and tested only with stand-ins

| What | How it was tested |
| --- | --- |
| Building a set, filing breaks, scanning, the DJ page, taste exclusions, a regular non-admin listener | Live, on a test lab running the Aurral build from the day before 3.5.0, with a 2,029 track Library. Aurral 3.5.2 has the same plugin code as that build |
| The LLM and the speech server | Stand-in servers only. Not yet run against a real Ollama or Kokoro-FastAPI |
| The Aurral web player playing a set | Not yet. The lab checked the answer Aurral sends to the player, not the sound |
| The daily cleanup | Unit tests, plus a live check that a quick scan drops deleted breaks |

## Development

Tests that need no servers:

```sh
node tests/dj/run.mjs
```

The tests start three small servers on your machine that stand in for Aurral, the LLM, and the speech server.
