// node oklch.cjs [tokens.css] ["role,role|role,..."]
// Perceived lightness (OKLCH L, 0-100), chroma and hue of the colour roles in the light and dark themes.
// Roles that play the same part (the path tones, the status colours) should sit at about the same L; a scale
// that encodes order (none, some, all) must get steadily lighter or darker, never jump back. Hue carries no order.
const css = require("fs").readFileSync(process.argv[2] || require("path").join(__dirname, "../../src/styles/tokens.css"), "utf8");
const block = (sel) => { const i = css.indexOf(sel + " {"); return css.slice(i, css.indexOf("\n}", i)); };
const vals = (b) => Object.fromEntries([...b.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function oklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: +(L * 100).toFixed(1), C: +Math.hypot(A, B).toFixed(3), h: Math.round(((Math.atan2(B, A) * 180) / Math.PI + 360) % 360) };
}
const light = vals(block(":root")), dark = { ...light, ...vals(block(':root[data-theme="dark"]')) };
const groups = (process.argv[3] || "accent,tone-violet,tone-blue,success,warning,danger,gold|ink,ink-muted,line-strong,line,track,canvas,surface|accent-soft,tone-violet-soft,tone-blue-soft,gold-soft").split("|");
for (const [name, set] of [["light", light], ["dark", dark]]) {
  console.log(`== ${name}`);
  for (const g of groups) { for (const k of g.split(",")) if (set[k]) { const o = oklch(set[k]); console.log(`  ${k.padEnd(18)} ${set[k]}  L ${String(o.L).padStart(5)}  C ${o.C}  h ${o.h}`); } console.log(""); }
}
