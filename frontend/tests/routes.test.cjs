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
