const assert = require("node:assert/strict");
const { before, test } = require("node:test");
const { admonitionTitleToDirectiveLabel } = require("@docusaurus/utils");
const { parseNotice, serializeNotice, noticeTypes } = require("./editor/notice.cjs");

let parser;
before(async () => {
  const { createProcessor } = await import("@mdx-js/mdx");
  const { default: directive } = await import("remark-directive");
  parser = createProcessor({ remarkPlugins: [directive] });
});

function parseBlock(source) {
  const { children } = parser.parse(admonitionTitleToDirectiveLabel(source, noticeTypes));
  assert.equal(children.length, 1);
  assert.equal(children[0].type, "containerDirective");
  return children[0];
}

test("add or edit a title-only AI draft warning without inventing a body", () => {
  const source = ":::warning[AI DRAFT]\n:::";
  const draft = { type: "warning", title: "AI DRAFT", body: "" };
  assert.deepEqual(parseNotice(source), draft);
  assert.equal(serializeNotice(draft), source);
  assert.equal(
    serializeNotice({ ...draft, type: "tip", title: "" }, source),
    ":::tip\n:::",
  );
  for (const type of noticeTypes) {
    assert.equal(parseBlock(serializeNotice({ type })).name, type);
  }
});

test("legacy titles, blank lines, indentation and line endings survive edits", () => {
  const raw = "  ::::info  `data`\r\n\r\n**One**\r\n\r\nTwo\r\n\r\n  :::::  \r\n";
  const notice = parseNotice(raw);
  assert.equal(notice.title, "`data`");
  assert.equal(serializeNotice(notice, raw), raw);
  assert.equal(
    serializeNotice({ ...notice, type: "note" }, raw),
    raw.replace("info", "note"),
  );
  assert.equal(
    serializeNotice({ ...notice, body: "A\nB" }, raw),
    "  ::::info  `data`\r\nA\r\nB\r\n  :::::  \r\n",
  );
  const block = parseBlock(
    serializeNotice({ ...notice, title: "[Ports](./ports.md)" }, raw),
  );
  assert.equal(block.children[0].children[0].type, "link");
});

test("nested directives and literal closing fences stay in the body", () => {
  const body = ":::info\nInner\n:::\n\n~~~md\n:::::\n~~~\n\nLast";
  const raw = serializeNotice({ body }, ":::note\nPrior\n:::");
  assert.equal(parseNotice(raw).body, body);
  assert.deepEqual(
    parseBlock(raw).children.map((child) => child.type),
    ["containerDirective", "code", "paragraph"],
  );
});

test("escaped or unmatched brackets cannot break a title or its attributes", () => {
  const source = ":::tip[Prior]{#example}\nHello\n:::";
  for (const title of [
    "Unmatched ]",
    "Unmatched [",
    "A [link](./demo.md)",
    "Escaped \\]",
    "Test\ntitle",
    "Slash \\",
  ]) {
    const block = parseBlock(serializeNotice({ ...parseNotice(source), title }, source));
    assert.equal(block.attributes.id, "example");
    assert.ok(block.children[0].data.directiveLabel);
    assert.equal(block.children[1].children[0].value, "Hello");
  }
});

test("unrecognized and incomplete notices are left to Markdown", () => {
  for (const raw of [
    "not a notice",
    ":::unknown\n:::",
    "::::tip\n:::",
    ":::note\nBody",
    ':::info{title="Example"}\n:::',
  ]) {
    assert.equal(parseNotice(raw), null);
  }
  assert.throws(() => serializeNotice({ type: "warning\n:::" }), /Unknown notice type/);
});
