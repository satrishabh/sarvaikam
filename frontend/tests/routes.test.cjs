const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..");
const app = readFileSync(join(root, "src/App.tsx"), "utf8");
const nginx = readFileSync(join(root, "nginx.conf"), "utf8");

test("nginx serves the app, with status 200, for every route the app defines", () => {
  const served = new Set(nginx.match(/location ~ \^\/\(([^)]+)\)\(\/\|\$\)/)[1].split("|"));
  const firsts = [...app.matchAll(/<Route\s+path="\/([^/:"*]+)/g)].map((m) => m[1]);
  assert.ok(firsts.length > 10, "routes found in App.tsx");
  const missing = [...new Set(firsts)].filter((first) => !served.has(first));
  assert.deepEqual(missing, [], "add these to the route list in nginx.conf, or a direct visit answers 404");
});

// The browser's confirm() looks like neither the site nor anything else the learner has seen on it (heuristic 4).
// Questions go through confirmAction in src/components/ConfirmDialog.tsx, the only place allowed to fall back to it.
test("no page asks with the browser's confirm()", () => {
  const { readdirSync } = require("node:fs");
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  const native = walk(join(root, "src"))
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith("ConfirmDialog.tsx"))
    .flatMap((file) => [...readFileSync(file, "utf8").matchAll(/(?<![\w.])(?:window\.)?confirm\(/g)].map(() => file.slice(root.length + 1)));
  assert.deepEqual(native, [], "use confirmAction from src/components/ConfirmDialog.tsx");
});
