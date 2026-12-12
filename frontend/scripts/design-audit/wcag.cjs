// node wcag.cjs <distDir> <learnDataDir> [outJson]
// WCAG 2.2 AA checks that the other audits don't cover (contrast.cjs, targets.cjs and focus.cjs do colour, size
// and the focus ring). Renders each page at 1280px and at 320px (the reflow width, equal to 400% zoom on a 1280px
// screen), then checks:
//   axe        axe-core's WCAG A/AA rules, when AXE_PATH points at an axe-core folder (else skipped, and said so)
//   1.4.10     reflow: no sideways scrolling at 320px
//   1.4.12     text spacing: no text newly clipped with WCAG's spacing (line 1.5, letters .12em, words .16em,
//              paragraphs 2em after)
//   2.4.11     focus not obscured: tabbing forwards and backwards, a focused control is never fully covered
//   2.5.3      label in name: a control's accessible name contains the words it shows
//   2.1.1      keyboard: nothing that looks clickable (pointer cursor) is unreachable by Tab
//   2.4.2      every page has its own title
//   1.3.1/2.4.6 one h1 per page, no skipped heading levels
//   1.3.5      inputs for personal data say what they are (autocomplete)
//   3.2.6      consistent help: the contact link is on every page
// Prints the findings grouped by criterion. What no script can judge is listed in docs/accessibility.md.
// AUDIT_SIGNED_IN=1 renders the signed-in pages.
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const [dist, data, outJson] = process.argv.slice(2);
const { start, routeLearn, sample, playwright } = require("./server.cjs");
const { chromium } = playwright();

const s = sample(data);
const PAGES = ["/", "/paths/", s.topic, s.lesson, "/practice/", "/interview-prep/", "/skills/", "/reels/", "/settings/",
  "/design-system/", "/accessibility/", s.assistant, "/login/", "/privacy/", "/contact/",
  ...(process.env.AUDIT_SIGNED_IN === "1" ? ["/profile/"] : [])];
const VIEWS = [["desk", 1280, 900], ["320", 320, 640]];
const AXE = process.env.AXE_PATH ? join(process.env.AXE_PATH, "axe.min.js") : null;
const SPACING = `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}
p{margin-bottom:2em!important}`;
const findings = [];
let stops = 0;
const add = (sc, page, view, detail) => findings.push({ sc, page, view, detail });

// The text-bearing elements whose content is cut off by their own box (overflow hidden or clip).
const clipped = () => [...document.querySelectorAll("body *")].filter((el) => {
  const cs = getComputedStyle(el);
  if (!el.innerText?.trim() || el.closest(".sr-only,[aria-hidden=true]") || cs.position === "absolute" && cs.clip !== "auto") return false;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const y = /hidden|clip/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2;
  const x = /hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2;
  return x || y;
}).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")} "${el.innerText.trim().slice(0, 40)}"`);

async function focusWalk(p, page, view, back) {
  await p.evaluate((b) => { document.activeElement?.blur(); window.scrollTo(0, b ? document.body.scrollHeight : 0); }, back);
  if (back) await p.evaluate(() => { const end = document.createElement("span"); end.tabIndex = 0; end.id = "__end"; document.body.append(end); end.focus(); });
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    await p.keyboard.press(back ? "Shift+Tab" : "Tab");
    const r = await p.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el.id === "__end") return { done: true };
      const box = el.getBoundingClientRect();
      const id = `${el.tagName}|${el.getAttribute("href") || ""}|${(el.getAttribute("aria-label") || el.innerText || "").trim().slice(0, 30)}`;
      const L = Math.max(box.left, 0), R = Math.min(box.right, innerWidth), T = Math.max(box.top, 0), B = Math.min(box.bottom, innerHeight);
      if (R - L < 1 || B - T < 1) return { id, hidden: "off screen" };
      const pts = [[.5, .5], [.15, .2], [.85, .2], [.15, .8], [.85, .8]].map(([a, b]) => [L + (R - L) * a, T + (B - T) * b]);
      const shown = pts.some(([x, y]) => { const hit = document.elementFromPoint(x, y); return hit && (el.contains(hit) || hit.contains(el)); });
      if (shown) return { id };
      const by = document.elementFromPoint(pts[0][0], pts[0][1]);
      return { id, hidden: `under ${by?.closest("header,nav,footer,[role=dialog],aside")?.tagName.toLowerCase() || by?.tagName.toLowerCase()}` };
    });
    if (r.done || seen.has(r.id)) break;
    seen.add(r.id);
    stops++;
    if (r.hidden) add("2.4.11 focus not obscured", page, view, `${back ? "Shift+Tab" : "Tab"} to ${r.id.replace(/\|/g, " ")}: ${r.hidden}`);
  }
}

start(dist, data).then(async ({ port, close }) => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const titles = {};
  if (!AXE) console.log("axe-core skipped: set AXE_PATH to an axe-core folder to include it.");
  for (const [view, width, height] of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    await routeLearn(ctx, data);
    const p = await ctx.newPage();
    for (const page of PAGES) {
      await p.goto(`http://localhost:${port}${page}`, { waitUntil: "networkidle" });
      await p.waitForTimeout(400);

      if (AXE) {
        await p.addScriptTag({ path: AXE });
        const v = await p.evaluate(() => window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"],
        }).then((r) => r.violations.map((x) => ({ id: x.id, tags: x.tags, nodes: x.nodes.map((n) => n.target.join(" ")) }))));
        for (const x of v) {
          const sc = x.tags.find((t) => /^wcag\d{3,4}$/.test(t))?.replace(/^wcag(\d)(\d)(\d+)$/, "$1.$2.$3") || "";
          for (const n of x.nodes) add(`axe ${x.id} ${sc}`.trim(), page, view, n);
        }
      }

      const info = await p.evaluate(() => {
        const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden"; };
        const focusable = "a[href],button,input,select,textarea,summary,label,[tabindex]:not([tabindex='-1']),[contenteditable=true]";
        const words = (t) => (t || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
        // The words a control shows, leaving out decoration hidden from assistive tech (an "Aa" sample, an icon).
        const shown = (el) => [...el.childNodes].map((n) => n.nodeType === 3 ? n.textContent
          : n.nodeType === 1 && n.getAttribute("aria-hidden") !== "true" && getComputedStyle(n).display !== "none" ? ` ${shown(n)} ` : "").join("");
        const out = { title: document.title, reflow: null, h1: 0, skips: [], mismatch: [], pointer: [], autocomplete: [], help: false };
        if (document.documentElement.scrollWidth > innerWidth + 1) {
          const wide = [...document.querySelectorAll("body *")].filter((el) => visible(el) && el.getBoundingClientRect().right > innerWidth + 1
            && !el.closest("[class*=overflow-x-auto],[class*=overflow-x-scroll],[class*=overflow-auto]"));
          out.reflow = `${document.documentElement.scrollWidth}px wide; ${wide.slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")}`).join(", ")}`;
        }
        let last = 0;
        for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
          if (!visible(h) && !h.closest(".sr-only")) continue;
          const n = +h.tagName[1];
          if (n === 1) out.h1++;
          if (last && n > last + 1) out.skips.push(`h${last} -> h${n} "${h.innerText.trim().slice(0, 40)}"`);
          last = n;
        }
        for (const el of document.querySelectorAll("a[href],button,[role=button],[role=link],[role=tab],[role=menuitem]")) {
          const label = el.getAttribute("aria-label");
          const text = words(shown(el));
          if (!label || !visible(el) || !/\p{L}{2}/u.test(text)) continue;
          if (!words(label).includes(text)) out.mismatch.push(`"${text.slice(0, 40)}" is named "${label.slice(0, 60)}"`);
        }
        for (const el of document.querySelectorAll("body *")) {
          if (!visible(el) || getComputedStyle(el).cursor !== "pointer" || el.closest(focusable) || el.querySelector(focusable)) continue;
          if (el.parentElement && getComputedStyle(el.parentElement).cursor === "pointer" && !el.parentElement.closest(focusable)) continue;
          out.pointer.push(`${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")} "${(el.innerText || "").trim().slice(0, 30)}"`);
        }
        for (const el of document.querySelectorAll("input:not([type=hidden],[type=checkbox],[type=radio],[type=file],[type=search]),textarea")) {
          const label = el.labels?.[0] ? shown(el.labels[0]).replace(el.value || "\u0000", "") : "";
          const kind = `${el.type} ${el.name} ${el.id} ${el.getAttribute("aria-label") || ""} ${label}`.toLowerCase();
          if (/email|password|tel\b|phone|full name|your name|organi[sz]ation|website|url/.test(kind) && !el.getAttribute("autocomplete"))
            out.autocomplete.push(`${el.type} "${(el.labels?.[0]?.innerText || el.name || el.id).trim().slice(0, 40)}"`);
        }
        out.help = !!document.querySelector('a[href$="/contact"],a[href$="/contact/"]');
        return out;
      });
      // A page that sent the visitor elsewhere (signed in at /login) is the other page's title, not a duplicate.
      const landed = new URL(p.url()).pathname.replace(/(.)\/+$/, "$1");
      if (view === "desk" && landed === new URL(page, "http://x").pathname.replace(/(.)\/+$/, "$1")) (titles[info.title] ||= []).push(page);
      if (view === "320" && info.reflow) add("1.4.10 reflow", page, view, info.reflow);
      if (view === "desk") {
        if (info.h1 !== 1) add("1.3.1/2.4.6 headings", page, view, `${info.h1} h1 elements`);
        for (const k of info.skips) add("1.3.1/2.4.6 headings", page, view, `skipped level: ${k}`);
        for (const k of info.autocomplete) add("1.3.5 input purpose", page, view, `no autocomplete on ${k}`);
        if (!info.help) add("3.2.6 consistent help", page, view, "no contact link");
      }
      for (const k of info.mismatch) add("2.5.3 label in name", page, view, k);
      for (const k of info.pointer) add("2.1.1 keyboard (pointer, not focusable)", page, view, k);

      const before = new Set(await p.evaluate(clipped));
      const tag = await p.addStyleTag({ content: SPACING });
      await p.waitForTimeout(100);
      for (const k of await p.evaluate(clipped)) if (!before.has(k)) add("1.4.12 text spacing", page, view, `clipped: ${k}`);
      await tag.evaluate((el) => el.remove());

      await focusWalk(p, page, view, false);
      await p.goto(`http://localhost:${port}${page}`, { waitUntil: "networkidle" });
      await p.waitForTimeout(300);
      await focusWalk(p, page, view, true);
    }
    await ctx.close();
  }
  for (const [title, pages] of Object.entries(titles)) if (pages.length > 1) add("2.4.2 page titled", pages.join(" "), "desk", `shared title "${title}"`);

  const by = {};
  for (const f of findings) (by[f.sc] ||= []).push(f);
  for (const [sc, list] of Object.entries(by).sort()) {
    console.log(`\n${sc}: ${list.length}`);
    const seen = new Set();
    for (const f of list) { const k = `${f.detail}`; if (seen.has(k)) continue; seen.add(k); console.log(`  ${f.page} [${f.view}] ${f.detail}`); }
  }
  console.log(`\n${findings.length} findings on ${PAGES.length} pages x ${VIEWS.length} widths, ${stops} focus stops checked${AXE ? "" : " (axe-core not run)"}`);
  if (outJson) writeFileSync(outJson, JSON.stringify(findings, null, 2));
  await browser.close();
  close();
});
