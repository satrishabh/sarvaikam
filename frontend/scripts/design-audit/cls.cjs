// node cls.cjs <distDir> <learnDataDir>
// Cumulative Layout Shift while each page loads its data over a slow connection (data held 1.5s).
// Lower is better; Google's "good" threshold is 0.1.
// AUDIT_SIGNED_IN=1 (and AUDIT_PROGRESS=1) measure a returning learner on a device that has signed in before.
const [dist, data] = process.argv.slice(2);
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();
const sampled = sample(data);
const pages = { home: "/", topic: sampled.topic, practice: "/practice/", lesson: sampled.lesson, paths: "/paths/", skills: "/skills/", assistant: sampled.assistant };

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  for (const [size, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 800 }]]) {
    const ctx = await browser.newContext({ viewport, reducedMotion: "reduce" });
    await ctx.route("**/sw.js", (r) => r.abort());
    await ctx.route("**/api/**", async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); return r.continue(); });
    // The assistant page reads its lesson from the Learn site: answer it locally, just as slowly.
    await routeLearn(ctx, data);
    await ctx.route("https://learn.sarvaikam.com/data/**", async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); return r.fallback(); });
    // Signed in: a device that has signed in before, as a returning learner's is (sessionSync signedInHere).
    if (process.env.AUDIT_SIGNED_IN === "1") await ctx.addInitScript(() => localStorage.setItem("sarvaikam.owner", "audit-learner"));
    await ctx.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
        .observe({ type: "layout-shift", buffered: true });
    });
    const page = await ctx.newPage();
    const row = [];
    for (const [name, path] of Object.entries(pages)) {
      await page.goto(`http://localhost:${port}${path}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(3500);
      row.push(`${name} ${(await page.evaluate(() => window.__cls)).toFixed(3)}`);
    }
    console.log(`${size.padEnd(8)} ${row.join("   ")}`);
    await ctx.close();
  }
  await browser.close();
  close();
});
