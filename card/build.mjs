// Builds the card to one file. The integration version is stamped into the
// card, so the card can tell when the browser is running an out-of-date copy.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";

const manifest = JSON.parse(
  await readFile(new URL("../custom_components/aurral/manifest.json", import.meta.url), "utf8"),
);

await build({
  entryPoints: ["src/aurral-card.ts"],
  bundle: true,
  format: "esm",
  target: "es2021",
  minify: true,
  outfile: "../custom_components/aurral/frontend/aurral-card.js",
  define: { __CARD_VERSION__: JSON.stringify(manifest.version) },
  logLevel: "info",
});
