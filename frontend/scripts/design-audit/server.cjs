// Shared by the design-audit scripts: serves a built frontend dist/ and answers the app's API from a folder of
// Learn content JSON, so the pages render with real lessons and no backend.
//
//   <data> is the output of Learn's content build:  node scripts/build-content.mjs --out <data>  (in satrishabh/learn)
//   /api/content/<path>  -> <data>/<path>.json   (search answers [], admin and asset calls 404)
//   /api/auth/*          -> signed out (401), or a signed-in learner when AUDIT_SIGNED_IN=1
//   /api/progress/*      -> no progress, no bookmarks; with AUDIT_PROGRESS=1 too, a learner part-way through
//                           (who has also chosen a path and a daily goal, so onboarding is done)
//   /api/assistant/usage -> enabled with 5 of 20 questions used (signed in only)
//   https://learn.sarvaikam.com/data/* (the assistant page's lesson fetch) -> <data>, through routeLearn(context)
//
// Playwright isn't a dependency of the app. Install it outside the repo (npm i --no-save playwright@1.65.2) and
// point PLAYWRIGHT_PATH at that node_modules/playwright, or install it in frontend/ with --no-save.
const { createServer } = require("node:http");
const { readFileSync, existsSync, statSync } = require("node:fs");
const { join, extname, normalize } = require("node:path");

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".xml": "application/xml" };
const signedIn = process.env.AUDIT_SIGNED_IN === "1";
const user = {
  id: "audit-learner", email: "learner@example.com", name: "Audit Learner", role: "USER", permissions: [],
  businessStatus: "NONE", organization: "", businessWebsite: "", businessReason: "", reviewNote: "", reviewedAt: null,
  disabled: false, createdAt: "2026-01-01T00:00:00Z", readerPreferences: null,
  // A learner with progress has been through onboarding.
  learningPreferences: process.env.AUDIT_PROGRESS === "1" ? { path: "cloud", dailyGoal: 3 } : null,
};

function playwright() {
  return require(process.env.PLAYWRIGHT_PATH || "playwright");
}

/** A file inside root, or null: never serve outside it. */
function inside(root, rel) {
  const file = normalize(join(root, rel));
  return file.startsWith(normalize(root)) && existsSync(file) && statSync(file).isFile() ? file : null;
}

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function api(path, data, res) {
  if (path.startsWith("/api/content/")) {
    const rest = path.slice("/api/content/".length);
    if (rest.startsWith("search")) return json(res, 200, []);
    const file = inside(data, `${rest}.json`);
    return file ? (res.writeHead(200, { "content-type": "application/json" }), res.end(readFileSync(file))) : json(res, 404, { message: "Not found" });
  }
  if (path.startsWith("/api/auth/")) {
    if (!signedIn) return json(res, 401, { message: "Sign in" });
    if (path === "/api/auth/session/refresh") return json(res, 200, { token: "audit-token", user });
    if (path === "/api/auth/me") return json(res, 200, user);
    return json(res, 404, { message: "Not found" });
  }
  if (path.startsWith("/api/progress/")) {
    if (!signedIn) return json(res, 401, { message: "Sign in" });
    const done = progress(data);
    const topic = /\/topics\/([^/]+)$/.exec(path);
    if (topic) return json(res, 200, { completedLessonIds: done.filter((d) => d.topicSlug === topic[1]).map((d) => d.lessonId) });
    return json(res, 200, path === "/api/progress/me" ? done : []);
  }
  if (path === "/api/assistant/usage") {
    return signedIn ? json(res, 200, { enabled: true, model: "claude", used: 5, limit: 20, engineering: false }) : json(res, 401, {});
  }
  return json(res, 404, { message: "Not found" });
}

/** Completed lessons when AUDIT_PROGRESS=1: the first topic finished, kubernetes half done, one lesson in the second. */
function progress(data) {
  if (process.env.AUDIT_PROGRESS !== "1") return [];
  const topics = JSON.parse(readFileSync(join(data, "categories.json"), "utf8")).flatMap((c) => c.topics);
  const lessons = (slug) => JSON.parse(readFileSync(join(data, "topics", `${slug}.json`), "utf8")).lessons;
  // Kubernetes first, so it holds the most recent completions: the learner is part-way through it.
  const plan = [["kubernetes", 0.5], [topics[0].slug, 1], [topics[1].slug, 0]];
  // Days ago for each completion, so the last week shows every state against the default goal of 3:
  // today 1, yesterday 3, 3 days ago 4, 4 days ago 2, 6 days ago 1; the rest earlier.
  const daysAgo = [0, 1, 1, 1, 3, 3, 3, 3, 4, 4, 6];
  const noon = new Date();
  noon.setHours(12, 0, 0, 0);
  return plan
    .flatMap(([slug, share]) => {
      const all = lessons(slug);
      const n = share === 0 ? 1 : Math.ceil(all.length * share);
      return all.slice(0, n).map((l) => ({ lessonId: l.id, topicSlug: slug }));
    })
    .map((d, i) => ({ ...d, completedAt: new Date(noon - (daysAgo[i] ?? 10 + i) * 86400000).toISOString() }));
}

/** Starts the server on a free port. Resolves to { port, origin, close }. */
function start(dist, data) {
  if (!dist || !data) throw new Error("usage: <distDir> <learnDataDir> ...");
  if (!existsSync(join(data, "categories.json"))) throw new Error(`${data} has no categories.json: build Learn's content into it first`);
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.startsWith("/api/")) return api(path, data, res);
    // Files from dist/; every other path is an app route, served index.html like nginx does.
    const file = inside(dist, path) || inside(dist, join(path, "index.html")) || join(dist, "index.html");
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => {
    const port = server.address().port;
    ok({ port, origin: `http://localhost:${port}`, close: () => server.close() });
  }));
}

/** Answers the assistant page's fetch of a Learn lesson from <data> instead of the live Learn site. */
async function routeLearn(context, data) {
  await context.route("https://learn.sarvaikam.com/data/**", (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/data\//, "");
    const file = inside(data, rel);
    return file ? route.fulfill({ status: 200, contentType: "application/json", body: readFileSync(file) }) : route.fulfill({ status: 404, body: "" });
  });
}

/** A topic and its first lesson, for the pages every script visits. */
function sample(data, slug = "kubernetes") {
  const cats = JSON.parse(readFileSync(join(data, "categories.json"), "utf8"));
  const topics = cats.flatMap((c) => c.topics);
  const topicSlug = (topics.find((t) => t.slug === slug) || topics[0]).slug;
  const topic = JSON.parse(readFileSync(join(data, "topics", `${topicSlug}.json`), "utf8"));
  const lesson = topic.lessons[0].slug;
  return {
    topic: `/topics/${topicSlug}/`,
    lesson: `/topics/${topicSlug}/${lesson}/`,
    assistant: `/assistant?lesson=${topicSlug}/${lesson}`,
  };
}

module.exports = { start, routeLearn, sample, playwright };
