// Checks every plugin folder the way Aurral does when it loads one.
//
//   node tests/check-plugins.mjs
//
// For each folder in plugins/: manifest.json parses, its id matches the folder,
// and index.js exports a function for everything the manifest promises. Aurral
// counts a missing function as a broken plugin.

import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const pluginsFolder = fileURLToPath(new URL("../plugins/", import.meta.url));
const SCHEDULES = ["15m", "1h", "6h", "24h"];
const SETTING_TYPES = ["text", "password", "number", "boolean", "tags", "select", "folder"];
// Host features a plugin can list under "requires" (plugin API 2).
const HOST_FEATURES = [
  "pages", "albumGroupPages", "userAccess", "actionResults", "actionForms", "personalSettings",
  "sections", "homePages", "search", "libraryEvents", "playbackEvents", "playerControl",
];

const folders = (await readdir(pluginsFolder, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
assert.ok(folders.length > 0, "plugins/ has no plugin folders");

for (const folder of folders) {
  const manifest = JSON.parse(await readFile(join(pluginsFolder, folder, "manifest.json"), "utf8"));
  const where = `plugins/${folder}`;

  assert.match(manifest.id, /^[a-z0-9-]+$/, `${where}: id must be lowercase letters, numbers and -`);
  assert.equal(manifest.id, folder, `${where}: id must match the folder name`);
  assert.ok([1, 2].includes(manifest.api), `${where}: api must be 1 or 2`);
  for (const feature of manifest.requires ?? []) {
    assert.equal(manifest.api, 2, `${where}: "requires" needs api 2`);
    assert.ok(HOST_FEATURES.includes(feature), `${where}: requires an unknown feature, ${feature}`);
  }
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/, `${where}: version must look like 1.2.3`);
  assert.ok(manifest.name && manifest.description, `${where}: name and description are required`);
  if (manifest.repository !== undefined) {
    assert.match(manifest.repository, /^https:\/\//, `${where}: repository must be an https link`);
  }

  for (const list of [manifest.settings ?? [], manifest.personalSettings ?? []]) {
    const keys = new Set();
    for (const setting of list) {
      assert.ok(setting.key && setting.label, `${where}: every setting needs a key and a label`);
      assert.ok(SETTING_TYPES.includes(setting.type), `${where}: setting ${setting.key} has an unknown type`);
      assert.ok(!keys.has(setting.key), `${where}: setting ${setting.key} is listed twice`);
      keys.add(setting.key);
    }
  }
  // Only an admin picks server folders.
  assert.ok(
    !(manifest.personalSettings ?? []).some((setting) => setting.type === "folder"),
    `${where}: a personal setting cannot be a folder`,
  );

  const { default: plugin } = await import(pathToFileURL(join(pluginsFolder, folder, "index.js")).href);
  assert.equal(typeof plugin, "object", `${where}: index.js needs a default export`);

  if (manifest.test) assert.equal(typeof plugin.test, "function", `${where}: test is missing`);
  for (const event of manifest.events ?? []) {
    assert.equal(typeof plugin.events?.[event], "function", `${where}: events["${event}"] is missing`);
  }
  for (const action of manifest.actions ?? []) {
    assert.equal(typeof plugin.actions?.[action.id], "function", `${where}: actions.${action.id} is missing`);
  }
  if (manifest.schedule) {
    assert.ok(SCHEDULES.includes(manifest.schedule), `${where}: schedule must be one of ${SCHEDULES.join(", ")}`);
    assert.equal(typeof plugin.scheduled, "function", `${where}: scheduled is missing`);
  }
  if (manifest.radio) assert.equal(typeof plugin.radio, "function", `${where}: radio is missing`);
  if (manifest.pages) assert.equal(typeof plugin.page, "function", `${where}: page is missing`);
  if (manifest.importList) {
    assert.equal(typeof plugin.importList?.fetch, "function", `${where}: importList.fetch is missing`);
  }
  if (manifest.downloadSource) {
    assert.equal(typeof plugin.downloadSource, "object", `${where}: downloadSource is missing`);
  }

  console.log(`ok  ${where} ${manifest.version}`);
}
