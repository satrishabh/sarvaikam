// Renders brand-sheet.html to brand-sheet.png.
// Needs Playwright and a browser: PLAYWRIGHT_PATH=<path to the playwright package> PW_CHANNEL=msedge node docs/brand/render-sheet.mjs
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const here = path.dirname(fileURLToPath(import.meta.url));

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, "brand-sheet.html")).href);
await page.evaluate(() => document.fonts.ready);
const missing = await page.evaluate(() =>
  ["600 20px Archivo", "700 20px Archivo", '500 20px "IBM Plex Mono"'].filter((f) => !document.fonts.check(f)),
);
if (missing.length) throw new Error(`fonts not loaded: ${missing.join(", ")}`);
await page.screenshot({ path: path.join(here, "brand-sheet.png"), fullPage: true });
await browser.close();
console.log("wrote brand-sheet.png");
