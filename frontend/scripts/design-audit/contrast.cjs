// node contrast.cjs <distDir> <learnDataDir> [outJson]
// Renders key pages in each reachable theme and measures the WCAG contrast of every visible text element
// against the background actually behind it (alpha layers composited). Lists the failures, grouped.
const { writeFileSync } = require("node:fs");
const [dist, data, outJson] = process.argv.slice(2);
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();

const sampled = sample(data);
const lesson = sampled.lesson;
const appPages = ["/", "/paths/", sampled.topic, "/practice/", "/interview-prep/", "/skills/", "/reels/", "/settings/", "/design-system/", "/accessibility/", sampled.assistant];
// [label, device scheme, reader theme or null, pages]. "high contrast" is the site theme chosen in Settings.
const runs = [
  ["light", "light", null, [...appPages, lesson]],
  ["dark", "dark", null, [...appPages, lesson]],
  ["high contrast", "light", null, [...appPages, lesson]],
  ["reader White", "light", "day", [lesson, "/settings/"]],
  ["reader Dark", "light", "night", [lesson, "/settings/"]],
  ["reader Paper", "light", "paper", [lesson]],
  ["reader Slate", "light", "slate", [lesson]],
  ["reader White on dark device", "dark", "day", [lesson]],
];

function measure() {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
  };
  const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // The background behind an element: composite every ancestor's background colour from the page down.
  function background(el) {
    const chain = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.push(n);
    let bg = [255, 255, 255, 1];
    let image = false;
    for (const n of chain.reverse()) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none" && !/url\(/.test(cs.backgroundImage)) image = true;
      const c = parse(cs.backgroundColor);
      if (c && c[3] > 0) bg = over(c, bg);
      const o = parseFloat(cs.opacity);
      if (o < 1) image = image || false;
    }
    return { bg, image };
  }
  const out = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest("[aria-hidden=true], .sr-only, script, style, noscript, svg, [disabled], :disabled, mark")) continue;
    const cs = getComputedStyle(el);
    check(el, cs, cs.color, t.textContent);
  }
  // Placeholders aren't text nodes: measure their ::placeholder colour against the field (WCAG 1.4.3 applies).
  for (const el of document.querySelectorAll("input[placeholder], textarea[placeholder]")) {
    if (el.value || el.disabled) continue;
    check(el, getComputedStyle(el), getComputedStyle(el, "::placeholder").color, `placeholder: ${el.placeholder}`);
  }
  return out;

  function check(el, cs, color, text) {
    if (cs.visibility === "hidden" || cs.display === "none") return;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    if (opacity < 0.05) return;
    const { bg, image } = background(el);
    let fg = parse(color);
    if (!fg) return;
    fg = over([fg[0], fg[1], fg[2], fg[3] * opacity], bg);
    const r = ratio(fg, bg);
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const need = large ? 3 : 4.5;
    if (r >= need) return;
    const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 5).join(".");
    const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    out.push({ key: `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}`, text: text.trim().slice(0, 36), ratio: +r.toFixed(2), need, fg: hex(fg), bg: hex(bg), image });
  }
}

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const results = [];
  for (const [label, scheme, reader, pages] of runs) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" });
    await routeLearn(ctx, data);
    const page = await ctx.newPage();
    if (label === "high contrast") await page.addInitScript(() => localStorage.setItem("sarvaikam.appearance.v1", JSON.stringify({ theme: "contrast", text: 100 })));
    if (reader) await page.addInitScript((t) => localStorage.setItem("sarvaikam.reader.v1", JSON.stringify({ size: 18, font: "sans", theme: t, spacing: "comfortable" })), reader);
    for (const path of pages) {
      await page.goto(`http://localhost:${port}${path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      for (const f of await page.evaluate(measure)) results.push({ run: label, path, ...f });
    }
    await ctx.close();
  }
  // Group identical failures (same run, element kind, colours) across pages.
  const groups = new Map();
  for (const r of results) {
    const k = `${r.run}|${r.key}|${r.fg}|${r.bg}`;
    const g = groups.get(k);
    if (g) { g.count++; g.pages.add(r.path); } else groups.set(k, { ...r, count: 1, pages: new Set([r.path]) });
  }
  const rows = [...groups.values()].sort((a, b) => a.run.localeCompare(b.run) || a.ratio - b.ratio);
  for (const g of rows) console.log(`${g.run.padEnd(28)} ${String(g.ratio).padStart(5)}:1 (needs ${g.need})  ${g.fg} on ${g.bg}${g.image ? " [gradient]" : ""}  x${g.count}  "${g.text}"  ${g.key}  ${[...g.pages].join(" ")}`);
  console.log(`\n${rows.length} distinct failures (${results.length} text elements)`);
  if (outJson) writeFileSync(outJson, JSON.stringify(rows.map((r) => ({ ...r, pages: [...r.pages] })), null, 1));
  await browser.close();
  close();
});
