const test = require("node:test");
const assert = require("node:assert/strict");
const { plainMessage, errorMessage, failureKind } = require("../../.cache/learning-tests/errors.js");

test("a failed request never shows a status code or an HTTP reason phrase", () => {
  for (const status of [0, 400, 401, 403, 404, 408, 409, 429, 500, 502, 503, 504]) {
    const said = errorMessage(status, status >= 500 ? { error: "Internal Server Error", status } : {});
    assert.doesNotMatch(said, /\d{3}|Request failed|Internal Server Error|Bad Gateway|Not Found/, `${status}: ${said}`);
  }
});

test("a 4xx message written for people is kept; a 5xx message is replaced", () => {
  assert.equal(errorMessage(409, { message: "That email is already registered." }), "That email is already registered.");
  assert.equal(errorMessage(400, { message: ["Title is required", "Slug is required"] }), "Title is required, Slug is required");
  assert.equal(errorMessage(500, { message: "NullPointerException at LessonService" }), plainMessage(500));
  assert.equal(errorMessage(404, { error: "Not Found" }), plainMessage(404));
});

test("each failure leads to the right next step", () => {
  assert.equal(failureKind(404), "missing");
  assert.equal(failureKind(401), "access");
  assert.equal(failureKind(403), "access");
  for (const status of [0, 500, 502, 503, 429]) assert.equal(failureKind(status), "offline-or-server");
});
