// node visual.cjs <baseDist> <headDist> <learnDataDir> <outDir>
// Visual regression check: renders the same pages from two builds (the base branch and this change) on the same
// machine, at phone and desktop width in light and dark, and compares them pixel by pixel. Writes report.md with
// the pages that changed and, for each, before/after/diff PNGs (changed pixels in red over a faded "after").
// Building both sides in one run means no stored baselines: fonts and rendering are identical on both sides.
// It reports and doesn't fail: a visual change is often the point of a change. Reviewers look at the diffs.
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();

const [baseDist, headDist, data, out] = process.argv.slice(2);
if (!out) throw new Error("usage: node visual.cjs <baseDist> <headDist> <learnDataDir> <outDir>");
mkdirSync(out, { recursive: true });

const s = sample(data);
const pages = {
  home: "/",
  paths: "/paths/",
  topic: s.topic,
  lesson: s.lesson,
  practice: "/practice/",
  interview: "/interview-prep/",
  skills: "/skills/",
  settings: "/settings/",
  design: "/design-system/",
  assistant: s.assistant,
};
const views = [
  ["desk", { width: 1280, height: 900 }, "light"],
  ["phone", { width: 390, height: 844 }, "light"],
  ["desk-dark", { width: 1280, height: 900 }, "dark"],
];
// Anti-aliasing and font hinting can move a channel by a few steps without anyone seeing it.
const TOLERANCE = 24;

async function shoot(browser, dist) {
  const { port, close } = await start(dist, data);
  const shots = {};
  for (const [view, viewport, scheme] of views) {
    const ctx = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: "reduce" });
    await routeLearn(ctx, data);
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(pages)) {
      await page.goto(`http://localhost:${port}${path}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      shots[`${name}-${view}`] = await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" });
    }
    await ctx.close();
  }
  close();
  return shots;
}

/** Compares two PNGs in the browser's canvas: no image library needed. */
async function compare(page, a, b) {
  return page.evaluate(
    async ({ a, b, tolerance }) => {
      const load = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
      const px = (img) => { const c = new OffscreenCanvas(w, h); const x = c.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
      const pa = px(ia), pb = px(ib);
      const diff = new OffscreenCanvas(w, h), dx = diff.getContext("2d");
      dx.globalAlpha = 0.25; dx.drawImage(ib, 0, 0); dx.globalAlpha = 1;
      const out = dx.getImageData(0, 0, w, h);
      let changed = 0;
      for (let i = 0; i < pa.length; i += 4) {
        const inA = (i / 4) % w < ia.width && Math.floor(i / 4 / w) < ia.height;
        const inB = (i / 4) % w < ib.width && Math.floor(i / 4 / w) < ib.height;
        const d = !inA || !inB || Math.abs(pa[i] - pb[i]) > tolerance || Math.abs(pa[i + 1] - pb[i + 1]) > tolerance || Math.abs(pa[i + 2] - pb[i + 2]) > tolerance;
        if (d) { changed++; out.data[i] = 230; out.data[i + 1] = 30; out.data[i + 2] = 40; out.data[i + 3] = 255; }
      }
      dx.putImageData(out, 0, 0);
      const blob = await diff.convertToBlob({ type: "image/png" });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return { changed, total: w * h, size: [ia.width, ia.height, ib.width, ib.height], diff: btoa(bin) };
    },
    { a, b, tolerance: TOLERANCE },
  );
}

(async () => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const before = await shoot(browser, baseDist);
  const after = await shoot(browser, headDist);
  const page = await browser.newPage();
  const rows = [];
  for (const key of Object.keys(after)) {
    const url = (buf) => `data:image/png;base64,${buf.toString("base64")}`;
    const r = await compare(page, url(before[key]), url(after[key]));
    const share = (100 * r.changed) / r.total;
    if (r.changed === 0) continue;
    writeFileSync(join(out, `${key}-before.png`), before[key]);
    writeFileSync(join(out, `${key}-after.png`), after[key]);
    writeFileSync(join(out, `${key}-diff.png`), Buffer.from(r.diff, "base64"));
    const [aw, ah, bw, bh] = r.size;
    rows.push(`| ${key} | ${share.toFixed(2)}% | ${aw}×${ah} → ${bw}×${bh} |`);
  }
  await browser.close();
  const report = rows.length
    ? [`### Visual changes: ${rows.length} of ${Object.keys(after).length} screenshots`, "", "| Page and view | Pixels changed | Size before → after |", "|---|---|---|", ...rows, "", "Before, after and diff images are in the visual-diff artifact."].join("\n")
    : `### Visual changes: none\n\nAll ${Object.keys(after).length} screenshots match the base branch.`;
  writeFileSync(join(out, "report.md"), report + "\n");
  console.log(report);
})();
