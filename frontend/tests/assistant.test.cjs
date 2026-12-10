const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createEventParser, conversationFor, endingNote } = require("../../.cache/learning-tests/assistantStream.js");

function parse(chunks) {
  const events = [];
  const parser = createEventParser((e) => events.push(e));
  for (const c of chunks) parser.push(c);
  parser.end();
  return events;
}

test("assistant events survive any split of the stream, including a split CRLF", () => {
  const stream = 'event:delta\r\ndata:{"text":"Binary "}\r\n\r\n: keep-alive\r\n\r\nevent:delta\r\ndata:{"text":"search"}\r\n\r\nevent:done\r\ndata:{"stopReason":"end_turn","used":1,"limit":30}\r\n\r\n';
  const whole = parse([stream]);
  assert.deepEqual(whole.map((e) => e.event), ["delta", "delta", "done"]);
  assert.equal(whole.map((e) => (e.event === "delta" ? JSON.parse(e.data).text : "")).join(""), "Binary search");
  for (let i = 1; i < stream.length; i++) assert.deepEqual(parse([stream.slice(0, i), stream.slice(i)]), whole, `split at ${i}`);
  assert.deepEqual(parse([...stream]), whole, "one character at a time");
});

test("keep-alive comments alone produce no events, and multi-line data is joined", () => {
  assert.deepEqual(parse([": keep-alive\n\n: keep-alive\n\n"]), []);
  assert.deepEqual(parse(["data: a\ndata: b\n\n"]), [{ event: "message", data: "a\nb" }]);
});

test("long conversations drop the oldest question and answer first and still start with the user", () => {
  const history = [];
  for (let i = 0; i < 30; i++) history.push({ role: "user", content: `q${i}` }, { role: "assistant", content: `a${i}` });
  const sent = conversationFor(history, "now");
  assert.equal(sent.length, 39);
  assert.equal(sent[0].role, "user");
  assert.equal(sent.at(-1).content, "now");
  const big = conversationFor([{ role: "user", content: "x".repeat(50_000) }, { role: "assistant", content: "y".repeat(9_000) }], "z".repeat(2_000));
  assert.deepEqual(big, [{ role: "user", content: "z".repeat(2_000) }]);
});

test("only answers that ended early get a note", () => {
  assert.equal(endingNote({ stopReason: "end_turn", refusalCategory: null, used: 1, limit: 30 }), null);
  assert.match(endingNote({ stopReason: "max_tokens", refusalCategory: null, used: 1, limit: 30 }), /length limit/);
  assert.match(endingNote({ stopReason: "refusal", refusalCategory: "cyber", used: 1, limit: 30 }), /declined/);
});

test("Learn links name a lesson by two slugs and nothing else", () => {
  const { learnLesson } = require("../../.cache/learning-tests/assistantStream.js");
  assert.deepEqual(learnLesson("java-dsa-interviews/binary-search"), {
    topic: "java-dsa-interviews",
    slug: "binary-search",
    json: "https://learn.sarvaikam.com/data/topics/java-dsa-interviews/lessons/binary-search.json",
    page: "https://learn.sarvaikam.com/topics/java-dsa-interviews/binary-search/",
  });
  for (const bad of [null, "", "java", "a/b/c", "../x/y", "java/../../etc", "//evil.example/x", "Java/Basics", "a/b?x=1", "a/b#c", "a /b"])
    assert.equal(learnLesson(bad), null, String(bad));
});
