// Renders the website's raster images from their sources (product.md W7):
//   share-image.html -> website/og-image.png (1200x630, the link preview)
//   app-icon.svg     -> website/icon-512.png (512x512, the logo in the home page's structured data)
// Needs Playwright and a browser: PLAYWRIGHT_PATH=<path to the playwright package> PW_CHANNEL=msedge node docs/brand/render-share.mjs
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const website = path.join(here, "..", "..", "website");

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});

const share = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await share.goto(pathToFileURL(path.join(here, "share-image.html")).href);
await share.evaluate(() => document.fonts.ready);
const missing = await share.evaluate(() =>
  ["400 20px Archivo", "600 20px Archivo", "700 20px Archivo", '500 20px "IBM Plex Mono"'].filter((f) => !document.fonts.check(f)),
);
if (missing.length) throw new Error(`fonts not loaded: ${missing.join(", ")}`);
await share.screenshot({ path: path.join(website, "og-image.png") });

const icon = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
const svg = fs.readFileSync(path.join(here, "app-icon.svg"), "utf8");
await icon.setContent(`<style>*{margin:0}svg{display:block;width:512px;height:512px}</style>${svg}`);
await icon.screenshot({ path: path.join(website, "icon-512.png"), omitBackground: true });

await browser.close();
for (const f of ["og-image.png", "icon-512.png"]) console.log(`wrote website/${f} (${fs.statSync(path.join(website, f)).size} bytes)`);
