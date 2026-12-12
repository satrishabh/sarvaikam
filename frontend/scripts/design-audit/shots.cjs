// node shots.cjs <distDir> <outDir> <learnDataDir>
// Serves a built Sarvaikam Learn dist/ like GitHub Pages and screenshots key pages at desktop and phone width.
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();

const [dist, out, data] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const sampled = sample(data);
const pages = {
  home: "/",
  paths: "/paths/",
  topic: sampled.topic,
  lesson: sampled.lesson,
  practice: "/practice/",
  interview: "/interview-prep/",
  design: "/design-system/",
  skills: "/skills/",
  assistant: sampled.assistant,
};
const sizes = { desk: { width: 1280, height: 900 }, phone: { width: 390, height: 844 } };

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const metrics = {};
  for (const [sizeName, viewport] of Object.entries(sizes)) {
    const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", colorScheme: process.env.SCHEME || "light" });
    await routeLearn(ctx, data);
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(pages)) {
      await page.goto(`http://localhost:${port}${path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      await page.screenshot({ path: join(out, `${name}-${sizeName}.png`) });
      metrics[`${name}-${sizeName}`] = await page.evaluate(() => ({
        height: document.documentElement.scrollHeight,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      }));
    }
    await ctx.close();
  }
  writeFileSync(join(out, "metrics.json"), JSON.stringify(metrics, null, 1));
  console.log(JSON.stringify(metrics));
  await browser.close();
  close();
});
