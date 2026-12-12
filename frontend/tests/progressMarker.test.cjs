const test = require("node:test");
const assert = require("node:assert/strict");
const { markerClass, markerState } = require("../../.cache/learning-tests/progressMarker.js");

test("finished wins over next; next wins over started", () => {
  assert.equal(markerState(5, 5, true), "finished");
  assert.equal(markerState(2, 5, true), "next");
  assert.equal(markerState(2, 5, false), "started");
  assert.equal(markerState(0, 5, false), "todo");
  assert.equal(markerState(0, 0, false), "todo", "an empty topic is never finished");
});

test("only the next item wears the strong accent fill", () => {
  const fill = "bg-accent ";
  for (const state of ["finished", "started", "todo"]) assert.ok(!(markerClass(state) + " ").includes(fill), state);
  assert.ok((markerClass("next") + " ").includes(fill));
});

test("finished uses gold, the colour kept for completion", () => {
  assert.match(markerClass("finished"), /border-gold/);
});
