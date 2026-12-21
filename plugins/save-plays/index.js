// Save plays: an Aurral plugin (plugin API 1).
//
// 1. On every track.played event, asks Aurral to keep the track in the Library
//    and to download a copy when the Library has none.
// 2. With "Download from Spotify imports" on, a scheduled run reads each user's
//    imported Spotify data, takes the artists played in the chosen window, adds
//    them to the Library, and has Aurral download each artist's top tracks.
//
// 3. With "Save songs played through Home Assistant" on, the same run reads
//    Home Assistant's history for your Music Assistant players and saves every
//    song they played, the same way as a play inside Aurral.
//
// Aurral's own download sources do the downloading and file the results in the
// Library folder. The plugin downloads nothing itself.

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

// An event has 10 seconds. A timeout counts as broken, a thrown Error doesn't.
const EVENT_TIMEOUT_MS = 8000;
// A scheduled run has 10 minutes. Stop starting new artists after 7.
const RUN_BUDGET_MS = 7 * 60 * 1000;
const RUN_REQUEST_TIMEOUT_MS = 60_000;
const DAY_MS = 86_400_000;
const RECENT_LIMIT = 50;
const MAX_TRIES = 3;
const MAX_FAILURES_IN_A_ROW = 5;
const DRY_RUN_ARTISTS = 15;
const STATE_FILE = "state.json";
const SPOTIFY_STATE_FILE = "spotify.json";
const HA_STATE_FILE = "home-assistant.json";
// Each run re-reads the last few minutes, so a song still playing when the
// previous run ended is counted once it has played long enough.
const HA_OVERLAP_MS = 5 * 60 * 1000;
// Home Assistant keeps 10 days of history unless told otherwise.
const HA_FIRST_LOOKBACK_MS = 10 * DAY_MS;
// Shorter than this is a skip, not a play.
const HA_MIN_PLAY_MS = 30_000;
const HA_SEEN_MS = DAY_MS;
// Apps whose plays are never songs, whatever type they report. YouTube Music is not on the list.
const VIDEO_APPS = /twitch|netflix|disney|hulu|youtube(?!\s?music)/i;
const HA_SEEN_LIMIT = 5000;

const MBID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const clean = (value) => (typeof value === "string" ? value.trim() : "");

const ignoredUsers = (settings) =>
  new Set(
    clean(settings?.ignoreUsers)
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean),
  );

const label = (track) => `${clean(track.artist)} - ${clean(track.title)}`;

// A whole number from a settings field, or the fallback when the field is empty.
function wholeNumber(value, fallback, min, max) {
  if (value === "" || value === null || value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

async function callAurral(api, path, { method = "GET", body, timeoutMs = EVENT_TIMEOUT_MS } = {}) {
  if (!api?.url || !api?.key) {
    throw new Error("Aurral API access is off. Turn it on for this plugin in Settings > Plugins.");
  }
  let response;
  try {
    response = await fetch(`${api.url}${path}`, {
      method,
      headers: {
        "X-Api-Key": api.key,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const reason = error?.name === "TimeoutError" ? "didn't answer in time" : error?.message;
    throw new Error(`Aurral's API ${reason || "couldn't be reached"}`);
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const detail = data?.message || data?.error || response.statusText;
    throw new Error(`Aurral answered ${response.status}${detail ? `: ${detail}` : ""}`);
  }
  return data ?? {};
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJson(folder, name, value) {
  await mkdir(folder, { recursive: true });
  const file = join(folder, name);
  await writeFile(`${file}.tmp`, JSON.stringify(value, null, 2));
  await rename(`${file}.tmp`, file);
}

// ---------------------------------------------------------------------------
// Plays
// ---------------------------------------------------------------------------

// What Aurral did with the request, in one word for the log and the counters.
function outcomeOf(result) {
  if (result.alreadyOwned) return "owned";
  if (result.reused) return "kept";
  if (result.alreadyQueued) return "alreadyQueued";
  if (result.queued) return "queued";
  if (result.monitored) return "monitored";
  if (result.skipped) return "skipped";
  return "requested";
}

const OUTCOME_TEXT = {
  owned: "is already in the Library",
  kept: "was kept in the Library from a file Aurral already had",
  alreadyQueued: "is already downloading",
  queued: "was queued for download",
  monitored: "is monitored and waiting for its album",
  skipped: "was skipped by Aurral",
  requested: "was requested",
  ignoredUser: "was skipped: the listener is on the skip list",
  dryRun: "would be requested (dry run)",
  failed: "couldn't be requested",
};

// Events can overlap inside one process, so writes to the state file take turns.
let stateTurn = Promise.resolve();

async function readState(dataFolder) {
  const state = await readJson(join(dataFolder, STATE_FILE), null);
  return {
    counts: state?.counts && typeof state.counts === "object" ? state.counts : {},
    recent: Array.isArray(state?.recent) ? state.recent : [],
  };
}

function remember(dataFolder, entry) {
  if (!dataFolder) return Promise.resolve();
  const turn = stateTurn.then(async () => {
    const state = await readState(dataFolder);
    state.counts[entry.outcome] = (state.counts[entry.outcome] || 0) + 1;
    state.recent = [entry, ...state.recent].slice(0, RECENT_LIMIT);
    await writeJson(dataFolder, STATE_FILE, state);
  });
  // A state file that can't be written must never fail a play.
  stateTurn = turn.catch((error) => {
    console.warn(`Couldn't update ${STATE_FILE}: ${error?.message}`);
  });
  return stateTurn;
}

async function savePlay({ settings, api, dataFolder, user, track, source }) {
  const artist = clean(track?.artist);
  const title = clean(track?.title);
  if (!artist || !title) {
    console.warn("Skipped a play with no artist or title");
    return { outcome: "skipped" };
  }
  const username = clean(user?.username);
  const entry = {
    at: Date.now(),
    user: username || null,
    artist,
    title,
    album: clean(track.album) || null,
    source: clean(source) || null,
  };
  const finish = async (outcome, detail) => {
    const line = `${label(track)} ${OUTCOME_TEXT[outcome] || outcome}${detail ? `: ${detail}` : ""}`;
    if (outcome === "failed") console.error(line);
    else console.log(line);
    await remember(dataFolder, { ...entry, outcome, ...(detail && { detail }) });
    return { outcome };
  };

  if (username && ignoredUsers(settings).has(username.toLowerCase())) {
    return finish("ignoredUser");
  }
  if (settings?.dryRun === true) return finish("dryRun");

  let result;
  try {
    result = await callAurral(api, "/library/downloads/track", {
      method: "POST",
      body: {
        artistName: artist,
        trackName: title,
        albumName: clean(track.album) || null,
        artistMbid: clean(track.artistMbid) || null,
        albumMbid: clean(track.albumMbid) || null,
        trackMbid: clean(track.trackMbid) || null,
        durationMs: Number.isFinite(track.durationMs) && track.durationMs > 0 ? track.durationMs : null,
      },
    });
  } catch (error) {
    await finish("failed", error.message);
    throw new Error(`Couldn't save ${label(track)}: ${error.message}`);
  }
  return finish(outcomeOf(result));
}

// ---------------------------------------------------------------------------
// Spotify imports
// ---------------------------------------------------------------------------

// Aurral's API gives a plugin no way to read another user's Spotify import, so
// this opens Aurral's database read-only. The data folder is
// <data>/plugin-data/<id>, and the database is <data>/aurral.db.
const databasePath = (dataFolder) =>
  process.env.AURRAL_DB_PATH || join(dataFolder, "..", "..", "aurral.db");

async function readSpotifyImports(dataFolder) {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = await import("node:sqlite"));
  } catch {
    throw new Error("This Aurral's Node has no built-in SQLite, so Spotify imports can't be read");
  }
  let database;
  try {
    database = new DatabaseSync(databasePath(dataFolder), { readOnly: true, timeout: 5000 });
    return database
      .prepare(
        `SELECT u.username AS username, s.artist AS artist, s.plays AS plays,
                s.last_played_at AS lastPlayedAt
         FROM spotify_import_artists s
         JOIN users u ON u.id = s.user_id
         WHERE s.last_played_at IS NOT NULL AND s.plays > 0 AND u.status = 'active'`,
      )
      .all();
  } catch (error) {
    throw new Error(`Couldn't read Spotify imports from Aurral's database: ${error.message}`);
  } finally {
    try {
      database?.close();
    } catch {
      // Already closed.
    }
  }
}

// One key for "Beyoncé", "Beyonce" and "BEYONCE", so names compare cleanly.
function nameKey(name) {
  const folded = clean(name)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return folded || clean(name).toLowerCase();
}

// The artists each user played in the last `days` of their own import, most
// played first. The window ends at that user's newest play, not at today.
function spotifyPlan(rows, settings) {
  const days = wholeNumber(settings?.spotifyDays, 30, 1, 36500);
  const skipped = ignoredUsers(settings);
  const byUser = new Map();
  for (const row of rows) {
    const username = clean(row.username);
    if (!username || skipped.has(username.toLowerCase())) continue;
    if (!byUser.has(username)) byUser.set(username, []);
    byUser.get(username).push(row);
  }
  const artists = new Map();
  const users = [];
  for (const [username, userRows] of byUser) {
    const newest = Math.max(...userRows.map((row) => Number(row.lastPlayedAt) || 0));
    const cutoff = newest - days * DAY_MS;
    let inWindow = 0;
    for (const row of userRows) {
      if (Number(row.lastPlayedAt) < cutoff) continue;
      const name = clean(row.artist);
      const key = nameKey(name);
      if (!key) continue;
      inWindow += 1;
      const known = artists.get(key);
      const plays = Number(row.plays) || 0;
      if (!known) artists.set(key, { key, name, plays, users: [username] });
      else {
        known.plays += plays;
        if (!known.users.includes(username)) known.users.push(username);
      }
    }
    users.push({ username, artists: inWindow, newest });
  }
  return {
    days,
    users,
    artists: [...artists.values()].sort((left, right) => right.plays - left.plays),
  };
}

async function readSpotifyState(dataFolder) {
  const state = await readJson(join(dataFolder, SPOTIFY_STATE_FILE), null);
  return { artists: state?.artists && typeof state.artists === "object" ? state.artists : {} };
}

const isSettled = (entry) =>
  Boolean(entry) && (entry.status !== "failed" || (entry.tries || 0) >= MAX_TRIES);

// Finds the MusicBrainz artist for a Spotify artist name. Only an exact name
// match counts, so a near miss never downloads the wrong artist.
async function findArtist(api, name) {
  const query = new URLSearchParams({ q: name, scope: "artist", limit: "8" });
  const found = await callAurral(api, `/search?${query}`, { timeoutMs: RUN_REQUEST_TIMEOUT_MS });
  const wanted = nameKey(name);
  const items = Array.isArray(found?.items) ? found.items : [];
  // The id goes into later request paths, so only a real MusicBrainz ID is accepted.
  return items.find((item) => MBID.test(item?.id) && nameKey(item.name) === wanted) || null;
}

async function seedArtist({ api, artist, topTracks, dryRun }) {
  const match = await findArtist(api, artist.name);
  if (!match) return { status: "noMatch" };
  const monitoring = await callAurral(api, `/library/artists/${match.id}/monitoring`, {
    timeoutMs: RUN_REQUEST_TIMEOUT_MS,
  });
  // Someone already chose what to download for this artist. Leave it alone.
  if (monitoring?.monitored === true) return { status: "alreadyMonitored", mbid: match.id };
  const body = {
    artistName: match.name || artist.name,
    monitoring: {
      monitored: true,
      useDefault: false,
      rules: { catalog: "none", newReleases: false, topTracks },
    },
  };
  if (dryRun) {
    // Aurral's own preview of these rules. It checks them and changes nothing.
    const preview = await callAurral(api, `/library/artists/${match.id}/monitoring/preview`, {
      method: "POST",
      timeoutMs: RUN_REQUEST_TIMEOUT_MS,
      body,
    });
    const tracks = preview?.monitoring?.topTracks;
    const count = Array.isArray(tracks) ? tracks.length : Number(tracks);
    return {
      status: "dryRun",
      mbid: match.id,
      ...(Number.isFinite(count) && { detail: `${count} top track${count === 1 ? "" : "s"} to download` }),
    };
  }
  await callAurral(api, `/library/artists/${match.id}`, {
    method: "PUT",
    timeoutMs: RUN_REQUEST_TIMEOUT_MS,
    body,
  });
  return { status: "requested", mbid: match.id };
}

const SEED_TEXT = {
  requested: "added, top tracks queued",
  alreadyMonitored: "already monitored, left as set",
  noMatch: "no exact artist match, skipped",
  dryRun: "would be added (dry run)",
  failed: "failed",
};

async function seedFromSpotify({ settings, api, dataFolder, sampleImports }) {
  const dryRun = settings?.dryRun === true;
  const topTracks = wholeNumber(settings?.spotifyTopTracks, 10, 1, 50);
  // sampleImports is for test_plugin only: rows shaped like the database's, used
  // in place of real imports. Aurral never sends it, and it only works in a dry run.
  const rows =
    dryRun && Array.isArray(sampleImports) ? sampleImports : await readSpotifyImports(dataFolder);
  const plan = spotifyPlan(rows, settings);
  if (!plan.users.length) {
    console.log("No user has imported Spotify data yet");
    return;
  }
  const state = await readSpotifyState(dataFolder);
  let waiting = plan.artists.filter((artist) => !isSettled(state.artists[artist.key]));
  if (!waiting.length) return;
  if (dryRun) waiting = waiting.slice(0, DRY_RUN_ARTISTS);

  const started = Date.now();
  const tally = {};
  let failuresInARow = 0;
  let lastError = null;
  let handled = 0;
  for (const artist of waiting) {
    if (Date.now() - started > RUN_BUDGET_MS) break;
    let result;
    try {
      result = await seedArtist({ api, artist, topTracks, dryRun });
      failuresInARow = 0;
    } catch (error) {
      result = { status: "failed", detail: error.message };
      lastError = error.message;
      failuresInARow += 1;
    }
    handled += 1;
    tally[result.status] = (tally[result.status] || 0) + 1;
    const line = `Spotify: ${artist.name} (${artist.users.join(", ")}) ${SEED_TEXT[result.status]}${
      result.detail ? `: ${result.detail}` : ""
    }`;
    if (result.status === "failed") console.warn(line);
    else console.log(line);
    if (!dryRun) {
      const tries = (state.artists[artist.key]?.tries || 0) + 1;
      state.artists[artist.key] = {
        name: artist.name,
        status: result.status,
        at: Date.now(),
        tries,
        ...(result.mbid && { mbid: result.mbid }),
        ...(result.status === "requested" && { topTracks }),
        ...(result.detail && { detail: result.detail }),
      };
      await writeJson(dataFolder, SPOTIFY_STATE_FILE, state);
    }
    // Aurral or its metadata source is down. The next run picks up from here.
    if (failuresInARow >= MAX_FAILURES_IN_A_ROW) break;
  }
  const left = plan.artists.filter((artist) => !isSettled(state.artists[artist.key])).length;
  const parts = Object.entries(tally).map(([status, count]) => `${count} ${SEED_TEXT[status]}`);
  console.log(
    `Spotify: handled ${handled} of ${waiting.length} artist${waiting.length === 1 ? "" : "s"} this run (${parts.join("; ")}). ${
      dryRun ? "Dry run, nothing changed." : `${left} left for later runs.`
    }`,
  );
  if (failuresInARow >= MAX_FAILURES_IN_A_ROW) {
    throw new Error(`Stopped the Spotify run after ${failuresInARow} failures in a row: ${lastError}`);
  }
}

async function spotifySummary(settings, dataFolder) {
  if (settings?.spotifyHistory !== true) return "Spotify imports are off.";
  const plan = spotifyPlan(await readSpotifyImports(dataFolder), settings);
  if (!plan.users.length) return "Spotify imports are on. No user has imported Spotify data yet.";
  const state = await readSpotifyState(dataFolder);
  const count = (status) =>
    plan.artists.filter((artist) => state.artists[artist.key]?.status === status).length;
  const left = plan.artists.filter((artist) => !isSettled(state.artists[artist.key])).length;
  const who = plan.users.map((user) => `${user.username} (${user.artists})`).join(", ");
  return (
    `Spotify imports are on: ${plan.artists.length} artist${plan.artists.length === 1 ? "" : "s"} ` +
    `in the last ${plan.days} days of listening for ${who}. ` +
    `${count("requested")} added, ${count("alreadyMonitored")} already monitored, ` +
    `${count("noMatch")} with no match, ${left} waiting.`
  );
}

// ---------------------------------------------------------------------------
// Home Assistant
// ---------------------------------------------------------------------------

function homeAssistantUrl(settings) {
  const raw = clean(settings?.haUrl).replace(/\/+$/, "");
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter the Home Assistant URL, like http://192.168.1.10:8123");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The Home Assistant URL must start with http:// or https://");
  }
  return raw;
}

async function callHomeAssistant(settings, path) {
  const base = homeAssistantUrl(settings);
  const token = clean(settings?.haToken);
  if (!token) throw new Error("Enter a Home Assistant long-lived access token");
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(RUN_REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error?.name === "TimeoutError") throw new Error("Home Assistant didn't answer in time");
    const detail = error?.cause?.code || error?.message;
    throw new Error(`Home Assistant couldn't be reached at ${base}${detail ? ` (${detail})` : ""}`);
  }
  if (response.status === 401) throw new Error("Home Assistant refused the token");
  if (!response.ok) throw new Error(`Home Assistant answered ${response.status}`);
  try {
    return await response.json();
  } catch {
    throw new Error("Home Assistant sent an answer that isn't JSON");
  }
}

// The players to watch: the ones named in settings, or every player that comes
// from Music Assistant when the field is empty.
async function homeAssistantPlayers(settings) {
  const named = clean(settings?.haPlayers)
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter((id) => /^media_player\.[a-z0-9_]+$/.test(id));
  if (named.length) return [...new Set(named)];
  const states = await callHomeAssistant(settings, "/api/states");
  return (Array.isArray(states) ? states : [])
    .filter(
      (state) =>
        typeof state?.entity_id === "string" &&
        state.entity_id.startsWith("media_player.") &&
        state.attributes?.mass_player_type !== undefined,
    )
    .map((state) => state.entity_id);
}

const songKey = (artist, title) => `${nameKey(artist)}|${nameKey(title)}`;

// Turns Home Assistant history (one list of states per player) into plays. A
// play starts when a player shows a new song while playing, and counts once
// that song has stayed on for 30 seconds.
function playsFromHistory(history, now) {
  const plays = [];
  for (const rows of Array.isArray(history) ? history : []) {
    if (!Array.isArray(rows)) continue;
    const sorted = rows
      .map((row) => ({ row, at: Date.parse(row?.last_updated || row?.last_changed) }))
      .filter((entry) => Number.isFinite(entry.at))
      .sort((left, right) => left.at - right.at);
    let current = null;
    const close = (endedAt) => {
      if (current && endedAt - current.playedAt >= HA_MIN_PLAY_MS) plays.push(current);
      current = null;
    };
    for (const { row, at } of sorted) {
      const attributes = row.attributes || {};
      // Spotify on an Apple TV tacks a note onto some artist names.
      const artist = clean(attributes.media_artist).replace(/\s*[•·]\s*Video Available$/i, "");
      const title = clean(attributes.media_title);
      const type = clean(attributes.media_content_type);
      const app = `${clean(attributes.app_id)} ${clean(attributes.app_name)}`;
      // Only what the player itself calls music counts. YouTube on an Apple TV
      // reports no type at all, and its "artist" is a channel name.
      const isSong =
        row.state === "playing" && artist && title && type === "music" && !VIDEO_APPS.test(app);
      if (!isSong) {
        close(at);
        continue;
      }
      const key = songKey(artist, title);
      if (current?.key === key) continue;
      close(at);
      const seconds = Number(attributes.media_duration);
      current = {
        key,
        artist,
        title,
        album: clean(attributes.media_album_name) || null,
        durationMs: Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : null,
        playedAt: at,
        player: clean(row.entity_id) || null,
      };
    }
    close(now);
  }
  return plays.sort((left, right) => left.playedAt - right.playedAt);
}

async function readHomeAssistantState(dataFolder) {
  const state = await readJson(join(dataFolder, HA_STATE_FILE), null);
  return {
    since: Number.isFinite(state?.since) ? state.since : null,
    seen: state?.seen && typeof state.seen === "object" ? state.seen : {},
  };
}

async function saveFromHomeAssistant({ settings, api, dataFolder, sampleHistory }) {
  const dryRun = settings?.dryRun === true;
  const now = Date.now();
  const state = await readHomeAssistantState(dataFolder);
  let history;
  // sampleHistory is for test_plugin only: history shaped like Home Assistant's
  // answer. Aurral never sends it, and it only works in a dry run.
  if (dryRun && Array.isArray(sampleHistory)) {
    history = sampleHistory;
  } else {
    const players = await homeAssistantPlayers(settings);
    if (!players.length) {
      console.log("Home Assistant: no Music Assistant players found");
      return;
    }
    const start = state.since === null ? now - HA_FIRST_LOOKBACK_MS : state.since - HA_OVERLAP_MS;
    const query = new URLSearchParams({
      filter_entity_id: players.join(","),
      end_time: new Date(now).toISOString(),
      significant_changes_only: "0",
    });
    history = await callHomeAssistant(
      settings,
      `/api/history/period/${encodeURIComponent(new Date(start).toISOString())}?${query}`,
    );
  }

  const fresh = [];
  const inThisRun = new Set();
  for (const play of playsFromHistory(history, now)) {
    if (inThisRun.has(play.key)) continue;
    inThisRun.add(play.key);
    if (now - (state.seen[play.key] || 0) < HA_SEEN_MS) continue;
    fresh.push(play);
  }

  let failed = 0;
  let failuresInARow = 0;
  let lastError = null;
  for (const play of fresh) {
    try {
      await savePlay({
        settings,
        api,
        dataFolder,
        user: null,
        track: { title: play.title, artist: play.artist, album: play.album, durationMs: play.durationMs },
        source: `home-assistant:${play.player || "player"}`,
      });
      failuresInARow = 0;
      if (!dryRun) state.seen[play.key] = now;
    } catch (error) {
      failed += 1;
      failuresInARow += 1;
      lastError = error.message;
      if (failuresInARow >= MAX_FAILURES_IN_A_ROW) break;
    }
  }
  if (fresh.length) {
    console.log(
      `Home Assistant: ${fresh.length} new song${fresh.length === 1 ? "" : "s"} played, ${failed} failed.${
        dryRun ? " Dry run, nothing changed." : ""
      }`,
    );
  }
  if (dryRun) return;
  // After a stop, keep the old starting point so the next run tries again.
  if (failuresInARow < MAX_FAILURES_IN_A_ROW) state.since = now;
  const kept = Object.entries(state.seen)
    .filter(([, at]) => now - at < HA_SEEN_MS)
    .sort((left, right) => right[1] - left[1])
    .slice(0, HA_SEEN_LIMIT);
  state.seen = Object.fromEntries(kept);
  await writeJson(dataFolder, HA_STATE_FILE, state);
  if (failuresInARow >= MAX_FAILURES_IN_A_ROW) {
    throw new Error(`Stopped the Home Assistant run after ${failuresInARow} failures in a row: ${lastError}`);
  }
}

async function homeAssistantSummary(settings) {
  if (settings?.haHistory !== true) return "Home Assistant is off.";
  const hello = await callHomeAssistant(settings, "/api/");
  if (!hello?.message) throw new Error("That address doesn't answer like Home Assistant");
  const players = await homeAssistantPlayers(settings);
  if (!players.length) return "Home Assistant is on, but no Music Assistant players were found.";
  const names = players.map((id) => id.replace("media_player.", "")).join(", ");
  return `Home Assistant is on: watching ${players.length} player${players.length === 1 ? "" : "s"} (${names}).`;
}

// ---------------------------------------------------------------------------

export default {
  async test({ settings, api, libraryFolder, dataFolder }) {
    // Any authenticated read proves the key works before the first play.
    const active = await callAurral(api, "/library/downloads/active");
    const downloading = Array.isArray(active?.tracks) ? active.tracks.length : 0;
    const { counts } = await readState(dataFolder);
    const saved =
      (counts.queued || 0) + (counts.kept || 0) + (counts.monitored || 0) + (counts.requested || 0);
    const skipped = [...ignoredUsers(settings)];
    const parts = [
      `Connected to Aurral. Played songs are saved to ${libraryFolder}.`,
      `${saved} saved so far, ${counts.owned || 0} already in the Library, ${counts.failed || 0} failed.`,
      `${downloading} track download${downloading === 1 ? "" : "s"} active now.`,
      await spotifySummary(settings, dataFolder),
      await homeAssistantSummary(settings),
    ];
    if (skipped.length) parts.push(`Skipping users: ${skipped.join(", ")}.`);
    if (settings?.dryRun === true) parts.push("Dry run is on, so nothing is requested.");
    return { message: parts.join(" ") };
  },
  events: {
    async "track.played"(input) {
      await savePlay(input);
    },
  },
  async scheduled(input) {
    // The two jobs are independent: one failing never stops the other.
    const problems = [];
    if (input.settings?.haHistory === true) {
      try {
        await saveFromHomeAssistant(input);
      } catch (error) {
        problems.push(error.message);
      }
    }
    if (input.settings?.spotifyHistory === true) {
      try {
        await seedFromSpotify(input);
      } catch (error) {
        problems.push(error.message);
      }
    }
    if (problems.length) throw new Error(problems.join(" | "));
  },
};
