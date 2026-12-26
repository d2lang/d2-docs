const assert = require("node:assert/strict");
const { test } = require("node:test");
const { patch, payload } = require("./editor/model.cjs");

test("text, fenced D2 and external file edits keep independent ranges and line endings", () => {
  const file = "static/bespoke-d2/demo.d2";
  const doc = {
    page: "docs/tour/demo.md",
    version: "page",
    source: "# Title\r\n\r\n~~~d2\r\nA -> B\r\n~~~\r\n",
    diagrams: [{ file, version: "diagram", source: "A\r\nB\r\n" }],
  };
  const result = payload(doc, {
    "2:7": "A much longer title",
    "inline:18:24": "X\nY",
    [file]: "C\nD",
  });
  assert.equal(result.source, "# A much longer title\r\n\r\n~~~d2\r\nX\r\nY\r\n~~~\r\n");
  assert.deepEqual(result.inline, ["X\nY"]);
  assert.deepEqual(result.diagrams, [{ file, version: "diagram", source: "C\r\nD\r\n" }]);
  assert.deepEqual(payload(doc, {}), { ...doc, diagrams: [], inline: [] });
  assert.throws(() => payload(doc, { "static/d2/other.d2": "X" }), /no longer/);
});

test("bad ranges cannot overwrite a neighboring block", () => {
  for (const edits of [{ "1:4": "one", "3:6": "two" }, { "0:7": "x" }, { "-1:3": "x" }]) {
    assert.throws(() => patch("Hello!", edits), /Overlapping/);
  }
});
