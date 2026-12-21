// Local tests for the Save plays plugin. No Aurral or Home Assistant needed.
//
//   node tests/save-plays/run.mjs
//
// Every case runs in dry run, where the plugin makes no network calls. The
// Home Assistant history below is made up, shaped like the answer of
// GET /api/history/period.

import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plugin from "../../plugins/save-plays/index.js";

const dataFolder = await mkdtemp(join(tmpdir(), "save-plays-"));

// Collects what the plugin logs during one call.
async function logsOf(run) {
  const lines = [];
  const keep = { log: console.log, warn: console.warn, error: console.error };
  console.log = console.warn = console.error = (...parts) => lines.push(parts.join(" "));
  try {
    await run();
  } finally {
    Object.assign(console, keep);
  }
  return lines;
}

const START = Date.parse("2026-01-10T18:00:00Z");
const at = (seconds) => new Date(START + seconds * 1000).toISOString();

function state(entityId, seconds, value, attributes = {}) {
  return {
    entity_id: entityId,
    state: value,
    attributes,
    last_changed: at(seconds),
    last_updated: at(seconds),
  };
}

const song = (artist, title, extra = {}) => ({
  media_artist: artist,
  media_title: title,
  media_album_name: "An Album",
  media_content_type: "music",
  media_duration: 200,
  ...extra,
});

const speaker = "media_player.kitchen";
const tv = "media_player.living_room_tv";
const history = [
  [
    state(speaker, 0, "idle"),
    state(speaker, 10, "playing", song("First Artist", "Full Song")),
    // The same song again: position updates never start a second play.
    state(speaker, 100, "playing", song("First Artist", "Full Song")),
    // On for 10 seconds, then skipped. Not a play.
    state(speaker, 210, "playing", song("Second Artist", "Skipped Song")),
    state(speaker, 220, "playing", song("Third Artist", "Paused Song")),
    state(speaker, 300, "paused", song("Third Artist", "Paused Song")),
    // A stream with no artist is not a song.
    state(speaker, 400, "playing", { media_title: "Some Radio Station", media_content_type: "music" }),
    state(speaker, 500, "idle"),
  ],
  [
    // YouTube on an Apple TV: no content type, and the "artist" is a channel.
    state(tv, 0, "playing", {
      media_artist: "Some Channel",
      media_title: "A Cooking Video",
      app_id: "com.google.ios.youtube",
      app_name: "YouTube",
    }),
    // A video app that claims to be music is still skipped by name.
    state(tv, 100, "playing", song("Some Channel", "Another Video", { app_id: "com.google.ios.youtube", app_name: "YouTube" })),
    state(tv, 200, "playing", { media_artist: "A Streamer", media_title: "A Stream", media_content_type: "video", app_name: "Twitch" }),
    state(tv, 300, "playing", song("Fourth Artist • Video Available", "TV Song", { app_id: "com.spotify.client", app_name: "Spotify" })),
    state(tv, 400, "playing", song("Fifth Artist", "Music App Song", { app_id: "com.google.ios.youtubemusic", app_name: "YouTube Music" })),
    // The speaker's song again on another player: saved once.
    state(tv, 500, "playing", song("First Artist", "Full Song", { app_name: "Spotify" })),
    state(tv, 600, "off"),
  ],
];

// --- Home Assistant job -----------------------------------------------------

const haLines = await logsOf(() =>
  plugin.scheduled({ settings: { haHistory: true, dryRun: true }, sampleHistory: history, dataFolder }),
);
const requested = haLines.filter((line) => line.endsWith("would be requested (dry run)"));
assert.deepEqual(requested, [
  "First Artist - Full Song would be requested (dry run)",
  "Third Artist - Paused Song would be requested (dry run)",
  "Fourth Artist - TV Song would be requested (dry run)",
  "Fifth Artist - Music App Song would be requested (dry run)",
]);
assert.equal(haLines.at(-1), "Home Assistant: 4 new songs played, 0 failed. Dry run, nothing changed.");
console.log("ok  Home Assistant history turns into the right plays");

// --- Jobs stay off until switched on ----------------------------------------

assert.deepEqual(await logsOf(() => plugin.scheduled({ settings: {}, sampleHistory: history, dataFolder })), []);
console.log("ok  scheduled does nothing with both switches off");

// --- Bad Home Assistant settings fail with a clear message ------------------

const failure = async (settings) => {
  try {
    await plugin.scheduled({ settings: { haHistory: true, ...settings }, dataFolder });
  } catch (error) {
    return error.message;
  }
  return null;
};
assert.match(await failure({ haUrl: "", haToken: "x" }), /^Enter the Home Assistant URL/);
assert.match(await failure({ haUrl: "ftp://ha.local", haToken: "x" }), /must start with http/);
assert.match(await failure({ haUrl: "http://ha.local:8123", haToken: "" }), /^Enter a Home Assistant long-lived access token/);
console.log("ok  bad Home Assistant settings are reported");

// --- Plays inside Aurral ------------------------------------------------------

const play = (overrides = {}) => ({
  settings: { dryRun: true },
  dataFolder,
  user: { id: 1, username: "alex" },
  track: { id: "1", title: "A Song", artist: "An Artist", album: null, durationMs: null },
  playedAt: START,
  source: "native-player",
  ...overrides,
});

assert.deepEqual(await logsOf(() => plugin.events["track.played"](play())), [
  "An Artist - A Song would be requested (dry run)",
]);
assert.deepEqual(
  await logsOf(() =>
    plugin.events["track.played"](play({ settings: { ignoreUsers: "Guest, Alex " } })),
  ),
  ["An Artist - A Song was skipped: the listener is on the skip list"],
);
assert.deepEqual(
  await logsOf(() =>
    plugin.events["track.played"](play({ track: { id: "1", title: "  ", artist: "An Artist" } })),
  ),
  ["Skipped a play with no artist or title"],
);
console.log("ok  play events: dry run, skipped user, missing title");

// --- A real play without API access fails with a thrown Error ---------------

await assert.rejects(
  () => logsOf(() => plugin.events["track.played"](play({ settings: {} }))),
  /Aurral API access is off/,
);
console.log("ok  a play without API access fails cleanly");

console.log("\nAll Save plays tests passed.");
