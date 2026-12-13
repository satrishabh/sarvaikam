// Checks the organisation site (docs/product.md, Part 3). No dependencies: node website/check-site.mjs
// The site has no build step, so each page carries its own copy of the header and footer. This keeps them identical
// and catches the mistakes a static site makes silently: a dead internal link, a page the Docker image doesn't copy,
// a sitemap that lists a draft or misses a published page.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
// Line endings are normalised: a Windows checkout may convert some files and not others.
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
const pages = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
const problems = [];
const fail = (page, msg) => problems.push(`${page}: ${msg}`);

const block = (html, tag) => (html.match(new RegExp(`<${tag} class="site-${tag}">[\\s\\S]*?</${tag}>`)) || [""])[0]
  .replace(/ aria-current="page"/g, "");
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

const home = read("index.html");
const titles = new Map();
const descriptions = new Map();
// A PNG's width and height are the two big-endian numbers after the IHDR chunk's name.
const pngSize = (file) => { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
for (const page of pages) {
  const html = read(page);
  for (const tag of ["header", "footer"]) {
    if (!block(html, tag)) fail(page, `no site-${tag}`);
    else if (block(html, tag) !== block(home, tag)) fail(page, `site-${tag} differs from index.html's`);
  }
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(page, `${h1s} h1 elements, expected 1`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!title) fail(page, "no title");
  else if (titles.has(title)) fail(page, `same title as ${titles.get(title)}`);
  else titles.set(title, page);
  // The 404 page is served at any missing address, so it has no canonical URL and stays out of search.
  if (page === "404.html") {
    if (!/<meta name="robots" content="noindex/.test(html)) fail(page, "must be noindex");
  } else if (!/<link rel="canonical" href="https:\/\/sarvaikam\.com\//.test(html)) fail(page, "no canonical URL");
  if (!/<a class="skip-link" href="#main">/.test(html) || !/<main id="main"/.test(html)) fail(page, "no skip link to #main");

  // Search and sharing (product.md 3.6, W7): a description of its own, and sharing tags that agree with the page.
  if (page !== "404.html") {
    const meta = (attr, name) => (html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`)) || [])[1];
    const description = meta("name", "description");
    if (!description) fail(page, "no meta description");
    else if (descriptions.has(description)) fail(page, `same description as ${descriptions.get(description)}`);
    else descriptions.set(description, page);
    if (description && description.length > 160) fail(page, `description is ${description.length} characters; search results cut it at about 160`);
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    if (meta("property", "og:url") !== canonical) fail(page, "og:url differs from the canonical URL");
    if (meta("property", "og:title") !== title?.replace(/&/g, "&amp;")) fail(page, "og:title differs from the title");
    if (meta("property", "og:description") !== description) fail(page, "og:description differs from the description");
    if (meta("name", "twitter:card") !== "summary_large_image") fail(page, "twitter:card is not summary_large_image");
    const image = meta("property", "og:image");
    const local = image && image.startsWith("https://sarvaikam.com/") && image.slice("https://sarvaikam.com/".length);
    if (!local || !fs.existsSync(path.join(dir, local))) fail(page, `og:image ${image} is not a file this site serves`);
    else {
      const [w, h] = pngSize(path.join(dir, local));
      if (`${w}x${h}` !== `${meta("property", "og:image:width")}x${meta("property", "og:image:height")}`) {
        fail(page, `og:image is ${w}x${h} but the tags say ${meta("property", "og:image:width")}x${meta("property", "og:image:height")}`);
      }
    }
    if (!meta("property", "og:image:alt")) fail(page, "no og:image:alt");
  }

  // Internal links and images must reach a file that exists and, with a fragment, an id on that page.
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href) || href === "#") continue;
    const [file, frag] = href.split("#");
    const target = file === "" ? page : file === "/" ? "index.html" : file.replace(/^\//, "");
    if (!fs.existsSync(path.join(dir, target))) { fail(page, `link to missing ${href}`); continue; }
    if (frag && target.endsWith(".html") && !ids(read(target)).has(frag)) fail(page, `link to missing anchor ${href}`);
  }
}

// The Docker image copies files by name, so every file the site serves must be listed there. Only the build and
// check files stay out of the image.
const notServed = new Set(["Dockerfile", "README.md", "nginx.conf", "check-site.mjs"]);
const copied = (read("Dockerfile").match(/^COPY (.+) \/usr\/share\/nginx\/html\/$/m) || [, ""])[1].split(/\s+/);
for (const file of fs.readdirSync(dir)) {
  if (fs.statSync(path.join(dir, file)).isFile() && !notServed.has(file) && !copied.includes(file)) {
    fail("Dockerfile", `does not copy ${file}`);
  }
}
for (const folder of ["brand", "fonts"]) {
  if (!new RegExp(`^COPY ${folder} /usr/share/nginx/html/${folder}$`, "m").test(read("Dockerfile"))) fail("Dockerfile", `does not copy ${folder}/`);
}

// Home's structured data must parse, name the organisation, and point at files this site serves.
const ld = (home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
if (!ld) fail("index.html", "no structured data (application/ld+json)");
else {
  try {
    const graph = JSON.parse(ld)["@graph"] || [];
    const org = graph.find((n) => n["@type"] === "Organization");
    if (!org || org.name !== "Sarvaikam") fail("index.html", "structured data has no Organization named Sarvaikam");
    for (const url of JSON.stringify(graph).match(/https:\/\/sarvaikam\.com\/[^"#]+\.(png|svg)/g) || []) {
      if (!fs.existsSync(path.join(dir, url.slice("https://sarvaikam.com/".length)))) fail("index.html", `structured data points at missing ${url}`);
    }
  } catch (e) {
    fail("index.html", `structured data is not valid JSON (${e.message})`);
  }
}

// The brand page offers the logo files from docs/brand (product.md 1.6), so the copies must stay identical.
const brandSource = path.join(dir, "..", "docs", "brand");
for (const file of fs.readdirSync(path.join(dir, "brand"))) {
  const source = path.join(brandSource, file);
  if (!fs.existsSync(source)) fail(`brand/${file}`, "has no source in docs/brand");
  else if (fs.readFileSync(source, "utf8").replace(/\r\n/g, "\n") !== read(`brand/${file}`)) fail(`brand/${file}`, "differs from docs/brand");
}

// The colours the brand page prints must be the tokens' light-theme values (its swatches draw from the tokens).
const tokens = read("tokens.css");
for (const [, token, hex] of read("brand.html").matchAll(/data-token="([\w-]+)">(#[0-9A-Fa-f]{6})</g)) {
  const value = (tokens.match(new RegExp(`--color-${token}: (#[0-9a-f]{6});`)) || [])[1];
  if (!value) fail("brand.html", `no --color-${token} in tokens.css`);
  else if (value.toLowerCase() !== hex.toLowerCase()) fail("brand.html", `${token} shows ${hex}; tokens.css has ${value}`);
}

// The sitemap lists exactly the pages that search engines may index.
const listed = new Set([...read("sitemap.xml").matchAll(/<loc>https:\/\/sarvaikam\.com\/([^<]*)<\/loc>/g)]
  .map((m) => m[1] || "index.html"));
for (const page of pages) {
  const noindex = /<meta name="robots" content="noindex/.test(read(page));
  if (noindex && listed.has(page)) fail("sitemap.xml", `lists ${page}, which is noindex`);
  if (!noindex && !listed.has(page)) fail("sitemap.xml", `misses ${page}`);
}
for (const page of listed) if (!pages.includes(page)) fail("sitemap.xml", `lists ${page}, which doesn't exist`);

// --live: the home page's proof line (data-count) must match Learn's live catalogue (product.md 3.4).
// A mismatch fails; Learn being unreachable only warns, so an outage elsewhere doesn't block this repository.
if (process.argv.includes("--live")) {
  const learn = "https://learn.sarvaikam.com/data";
  try {
    const get = async (f) => { const r = await fetch(`${learn}/${f}`); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.json(); };
    const [categories, paths] = await Promise.all([get("categories.json"), get("paths.json")]);
    const topics = categories.flatMap((c) => c.topics || []);
    const actual = { topics: topics.length, lessons: topics.reduce((n, t) => n + (t.lessonCount || 0), 0), paths: paths.length };
    const shown = Object.fromEntries([...home.matchAll(/data-count="(\w+)">(\d+)</g)].map((m) => [m[1], Number(m[2])]));
    for (const [key, value] of Object.entries(actual)) {
      if (shown[key] !== value) fail("index.html", `proof line shows ${shown[key]} ${key}; Learn has ${value}`);
    }
    if (!problems.length) console.log(`✓ proof line matches Learn: ${actual.topics} topics, ${actual.lessons} lessons, ${actual.paths} paths`);
  } catch (e) {
    console.warn(`! could not reach Learn to check the proof line (${e.message})`);
  }
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${pages.length} pages: same header and footer, one h1, unique titles and descriptions, sharing tags and structured data agree, links resolve, Dockerfile and sitemap match`);
