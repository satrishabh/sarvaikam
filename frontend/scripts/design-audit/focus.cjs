// node focus.cjs <distDir> <learnDataDir>
// Tabs through key pages with the keyboard, in light and dark, at desktop and phone width, and checks each focused
// element: a visible indicator (outline or box-shadow ring at least 2px), indicator contrast of 3:1 against the
// background behind it (WCAG 1.4.11), and that the element is not covered by sticky UI (WCAG 2.4.11).
const [dist, data] = process.argv.slice(2);
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();

const sampled = sample(data);
const pages = ["/", "/paths/", sampled.topic, sampled.lesson, "/practice/", "/interview-prep/", "/skills/", "/settings/", "/design-system/", "/accessibility/", sampled.assistant];
const TABS = 60;

function inspect() {
  let el = document.activeElement;
  if (!el || el === document.body) return null;
  // A visually hidden radio or checkbox inside a chip: the chip shows the focus ring (.filter-chip:has(...)).
  const own = el.getBoundingClientRect();
  if (own.width <= 1 && own.height <= 1 && el.closest("label")) el = el.closest("label");
  const parse = (c) => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const over = (t, u) => [0, 1, 2].map((i) => t[i] * t[3] + u[i] * (1 - t[3])).concat(1);
  const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgOf = (n) => { const chain = []; for (; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n); return chain.reduce((bg, x) => { const c = parse(getComputedStyle(x).backgroundColor); return c && c[3] > 0 ? over(c, bg) : bg; }, [255, 255, 255, 1]); };
  const cs = getComputedStyle(el);
  const label = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 30);
  const key = `${el.tagName.toLowerCase()}.${(el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 4).join(".")}`;
  const problems = [];
  // The indicator sits just outside the element, so compare it with the parent's background.
  const behind = bgOf(el.parentElement);
  const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 ? parse(cs.outlineColor) : null;
  const ring = /(\d+(\.\d+)?)px/.test(cs.boxShadow) && cs.boxShadow !== "none" ? cs.boxShadow : null;
  if (outline && outline[3] > 0) {
    const r = ratio(over(outline, behind), behind);
    if (r < 3) problems.push(`outline ${r.toFixed(2)}:1`);
  } else if (ring) {
    const c = parse(ring);
    const r = c ? ratio(over(c, behind), behind) : 0;
    if (r < 3) problems.push(`ring only, ${r.toFixed(2)}:1`);
  } else {
    problems.push("no visible focus indicator");
  }
  // Covered by sticky or fixed UI? Check the centre and the four inner corners.
  el.scrollIntoView({ block: "nearest" });
  const b = el.getBoundingClientRect();
  const pts = [[b.left + b.width / 2, b.top + b.height / 2], [b.left + 2, b.top + 2], [b.right - 2, b.top + 2], [b.left + 2, b.bottom - 2], [b.right - 2, b.bottom - 2]];
  const covered = pts.filter(([x, y]) => { const hit = document.elementFromPoint(x, y); return hit && hit !== el && !el.contains(hit) && !hit.contains(el); }).length;
  if (covered === pts.length) problems.push("fully covered by other UI");
  return { key, label, problems };
}

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const found = new Map();
  let focused = 0;
  for (const scheme of ["light", "dark"]) {
    for (const [size, viewport] of [["desktop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]]) {
      const ctx = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: "reduce" });
      await routeLearn(ctx, data);
      for (const path of pages) {
        // A fresh tab per page: one long-lived tab tabbing through every page can run out of memory and crash.
        const page = await ctx.newPage();
        console.error(`${scheme}/${size} ${path}`);
        try {
          await page.goto(`http://localhost:${port}${path}`, { waitUntil: "networkidle" });
          await page.waitForTimeout(300);
          const seen = new Set();
          for (let i = 0; i < TABS; i++) {
            await page.keyboard.press("Tab");
            await page.waitForTimeout(250); // let focus styles settle before reading them
            const r = await page.evaluate(inspect);
            if (!r || seen.has(r.key + r.label)) continue;
            seen.add(r.key + r.label);
            focused++;
            if (!r.problems.length) continue;
            const k = `${r.key}|${r.problems.join(",")}`;
            const g = found.get(k);
            if (g) { g.where.add(`${scheme}/${size} ${path}`); } else found.set(k, { ...r, where: new Set([`${scheme}/${size} ${path}`]) });
          }
        } catch (error) {
          console.log(`NOT CHECKED ${scheme}/${size} ${path}: ${String(error.message).split("\n")[0]}`);
        }
        await page.close().catch(() => {});
      }
      await ctx.close();
    }
  }
  for (const g of found.values()) console.log(`${g.problems.join("; ").padEnd(32)} "${g.label}"  ${g.key}  [${[...g.where].slice(0, 3).join(", ")}${g.where.size > 3 ? ` +${g.where.size - 3}` : ""}]`);
  console.log(`\n${found.size} distinct focus problems across ${focused} focus stops`);
  await browser.close();
  close();
});
