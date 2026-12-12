// node make-fixture.cjs <learnDataDir> [outDir]
// Copies the few content files the audited pages load into a small fixture (default: ./fixture next to this
// script), so CI can render real pages without Learn's full content build. Practice keeps three questions per
// category. Re-run it when the audited pages start loading other content.
const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

const [data, out = join(__dirname, "fixture")] = process.argv.slice(2);
if (!data) throw new Error("usage: node make-fixture.cjs <learnDataDir> [outDir]");
const FILES = [
  "categories.json",
  "paths.json",
  "reels.json",
  "topics/kubernetes.json",
  "topics/kubernetes/lessons/architecture.json",
  "topics/kubernetes/lessons/architecture/quick-check.json",
];
const write = (rel, text) => {
  mkdirSync(dirname(join(out, rel)), { recursive: true });
  writeFileSync(join(out, rel), text);
};
for (const rel of FILES) write(rel, readFileSync(join(data, rel), "utf8"));
const seen = {};
const practice = JSON.parse(readFileSync(join(data, "practice.json"), "utf8")).filter(
  (q) => (seen[q.category] = (seen[q.category] || 0) + 1) <= 3,
);
write("practice.json", JSON.stringify(practice));
console.log(`fixture: ${FILES.length + 1} files, ${practice.length} practice questions -> ${out}`);
