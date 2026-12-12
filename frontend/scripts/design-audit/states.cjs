// node states.cjs <distDir> <learnDataDir> <outDir>
// Forces loading (data held for 4s) and error (data requests fail) on key pages at phone width and screenshots them.
const { mkdirSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const [dist, data, out] = process.argv.slice(2);
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();
mkdirSync(out, { recursive: true });
const sampled = sample(data);
const pages = { home: "/", paths: "/paths/", topic: sampled.topic, lesson: sampled.lesson, practice: "/practice/", interview: "/interview-prep/", skills: "/skills/", reels: "/reels/", assistant: sampled.assistant };

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const notes = {};
  for (const mode of ["loading", "error"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await routeLearn(ctx, data);
    await ctx.route("**/sw.js", (r) => r.abort());
    await ctx.route("**/api/**", async (r) => {
      if (mode === "error") return r.abort("failed");
      await new Promise((ok) => setTimeout(ok, 4000));
      return r.continue();
    });
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(pages)) {
      await page.goto(`http://localhost:${port}${path}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(mode === "loading" ? 600 : 2500);
      await page.screenshot({ path: join(out, `${mode}-${name}.png`) });
      notes[`${mode}-${name}`] = await page.evaluate(() => {
        const main = document.querySelector("main") || document.body;
        return {
          busy: !!document.querySelector('[aria-busy="true"], [role="status"]'),
          alert: [...document.querySelectorAll('[role="alert"]')].map((a) => a.textContent.trim().slice(0, 80)),
          retry: [...document.querySelectorAll("button")].some((b) => /try again|retry|reload/i.test(b.textContent)),
          text: main.innerText.replace(/\s+/g, " ").trim().slice(0, 140),
        };
      });
    }
    await ctx.close();
  }
  writeFileSync(join(out, "notes.json"), JSON.stringify(notes, null, 1));
  for (const [k, v] of Object.entries(notes)) console.log(`${k.padEnd(18)} busy:${v.busy ? "y" : "-"} retry:${v.retry ? "y" : "-"} alert:${v.alert.length ? JSON.stringify(v.alert[0]) : "-"} | ${v.text}`);
  await browser.close();
  close();
});
