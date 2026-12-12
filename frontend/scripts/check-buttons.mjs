#!/usr/bin/env node
// Fails when a button's look is adjusted in place instead of chosen by name.
//
// A button is picked with a variant and, optionally, a size, all defined in src/index.css:
//   variant  btn (primary) · outline-btn (secondary) · btn-quiet (tertiary) · btn-danger (destructive, quiet)
//   size     btn-small (compact rows and toolbars)
// Anything else on the same element may only place it: margins, width, self-/order/flex placement, display.
// Classes that change its look (padding, text size or colour, background, border, radius, height, weight)
// make a one-off button nobody designed. Add or change a variant or size in index.css instead.
// A pill written out by hand (rounded-full and min-h-11 with no variant) fails too: it is a button or a choice
// chip (.filter-chip, pressed with aria-pressed or a checked radio inside) that skipped the names.
// Escape hatch: put `allow-button-override` and the reason in a comment on the same line.
// It reads class names in the source, so it runs in a second with no browser. A class name assembled at runtime from
// parts is not seen; the rendered audits in scripts/design-audit cover that (docs/decisions.md D6).
import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "src");
const FILES = new Set([".ts", ".tsx", ".js", ".jsx"]);
const BUTTON = /(?<![\w-])(?:btn|outline-btn|btn-quiet|btn-danger)(?![\w-])/;
const CHIP = /(?<![\w-])filter-chip(?![\w-])/;
const LOOK = [
  /^-?p[xytrblse]?-/, // padding
  /^text-(?:caption|callout|body|title|headline|display|hero|page-title|section-title|xs|sm|base|lg|xl)$/, // size
  /^text-(?:ink|muted|accent|accent-strong|danger|success|warning|on-accent|on-brand|gold|\[)/, // colour
  /^(?:bg|border|rounded|shadow|font|leading|tracking|min-h|h|ring|outline)(?:-|$)/,
];

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (FILES.has(extname(entry.name))) yield path;
  }
}

const problems = [];
for (const file of walk(SRC)) {
  const rel = relative(root, file).replace(/\\/g, "/");
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (line.includes("allow-button-override")) return;
      // Every quoted or template string on the line that names a button class is one element's class list.
      for (const m of line.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)) {
        const raw = m[1] ?? m[2] ?? m[3];
        const words = raw.split(/\s+/);
        // A tappable pill written out by hand: a button or chip nobody named.
        if (words.includes("rounded-full") && words.includes("min-h-11") && !BUTTON.test(raw) && !CHIP.test(raw)) {
          problems.push(`${rel}:${index + 1}  hand-written pill   in "${raw.trim()}"`);
          continue;
        }
        if (!BUTTON.test(raw)) continue; // also when the variant is picked inside ${...}
        const text = raw.replace(/\$\{[^}]*\}/g, " ");
        const bad = text
          .split(/\s+/)
          .map((token) => token.replace(/^(?:[\w-]+:)+/, "")) // hover:, lg: and other variants
          .filter((token) => token && !BUTTON.test(token) && LOOK.some((re) => re.test(token)));
        if (bad.length) problems.push(`${rel}:${index + 1}  ${bad.join(" ")}   in "${text.trim()}"`);
      }
    });
}

if (problems.length) {
  console.error(`lint:buttons: ${problems.length} button(s) change their look in place:`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error("Pick a variant (btn, outline-btn, btn-quiet, btn-danger) and size (btn-small) from src/index.css instead.");
  process.exit(1);
}
console.log("lint:buttons: every button's look comes from a named variant and size");
