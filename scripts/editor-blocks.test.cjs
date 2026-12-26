const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { before, test } = require("node:test");
const {
  initialize,
  annotatePage,
  parse,
  preprocess,
  visit,
} = require("./editor/page.cjs");
const { blockPayload, move, fence, sourceFor } = require("./editor/blocks.cjs");

before(initialize);

// The same ranges and file associations that the editor reads from the page.
function fixture(source, diagrams = []) {
  const doc = { page: "docs/tour/example.md", version: "v", source, diagrams };
  const tree = parse(source);
  annotatePage(tree, doc.page, source, preprocess(source));
  const rows = [];
  for (const node of tree.children) {
    const attr = (name) => node.attributes?.find?.((a) => a.name === name)?.value;
    const id = attr("data-de-block");
    if (!id) continue;
    const files = [];
    visit(node, (child) => {
      const file = child.attributes?.find?.((a) => a.name === "data-d2-file")?.value;
      if (file) files.push(file);
    });
    rows.push({ id, kind: attr("data-de-kind"), files });
  }
  return {
    doc,
    rows,
    render: (blocks = rows, edits = {}) => blockPayload(doc, rows, blocks, edits),
    key(text) {
      const offset = source.indexOf(text);
      assert.notEqual(offset, -1);
      return offset + ":" + (offset + text.length);
    },
  };
}

test("deleting a notice preserves front matter, late imports, comments and CRLF", () => {
  const prefix =
    "---\r\nsidebar_label: Example\r\n---\r\n# Example\r\n\r\nimport Widget from './Widget';\r\n\r\n";
  const notice = ":::warning[AI DRAFT]\r\nTemporary text.\r\n:::";
  const rest = "{/* keep this comment */}\r\n\r\n<Widget />\r\n\r\nFinal paragraph.\r\n";
  const source = prefix + notice + "\r\n\r\n" + rest;
  const { rows, render, key } = fixture(source);
  const [title, warning, widget, last] = rows;
  const edits = { [key("Temporary text.")]: "Obsolete draft." };
  assert.equal(render().source, source);
  assert.equal(render([title, widget, last], edits).source, prefix + "\r\n\r\n" + rest);
  const updated = { ...warning, markdown: ":::tip[Changed]\nNew body.\n:::" };
  assert.equal(
    render([title, updated, widget, last], edits).source,
    source.replace(notice, ":::tip[Changed]\r\nNew body.\r\n:::"),
  );
});

test("moving an edited block uses its original ranges and keeps the title pinned", () => {
  const { rows, render, key } = fixture("# Guide\n\nFirst.\n\nSecond.\n\nLast.\n");
  const [title, first, second, last] = rows;
  assert.equal(move(rows, title.id, 2), rows);
  assert.equal(move(rows, first.id, 0), rows);
  const reordered = move(rows, last.id, 0);
  assert.deepEqual(reordered, [title, last, first, second]);
  const edits = {
    [key("Last.")]: "Moved up.",
    [key("First.")]: "A much longer first paragraph.",
  };
  assert.equal(
    render(reordered, edits).source,
    "# Guide\n\nMoved up.\n\nA much longer first paragraph.\n\nSecond.\n",
  );
  assert.deepEqual(rows, [title, first, second, last]);
});

test("only diagrams still present are saved, including shared sources and inline fences", () => {
  const file = "static/bespoke-d2/ports-orders.d2";
  const code = "<CodeBlock>{Demo}</CodeBlock>";
  const image = '<img src="/img/generated/ports-orders.svg" alt="Orders" />';
  const inline = fence("A -> B", "d2");
  const source = [
    "import Demo from '@site/" + file + "';",
    "# Guide",
    code,
    image,
    inline,
    "<DiagramPreview source={Demo} />",
  ].join("\n\n");
  const { doc, rows, render, key } = fixture(source, [
    { file, source: "A -> B\n", version: "original" },
  ]);
  const [title, pair, snippet, preview] = rows;
  const edits = { [file]: "Request -> Reply", ["inline:" + key("A -> B")]: "C -> D" };
  assert.equal(sourceFor(doc, snippet, edits), fence("C -> D", "d2"));
  const moved = render([title, preview, snippet], edits);
  assert.deepEqual(moved.diagrams, [
    { file, source: "Request -> Reply\n", version: "original" },
  ]);
  assert.deepEqual(moved.inline, ["C -> D"]);
  assert.ok(
    moved.source.endsWith("<DiagramPreview source={Demo} />\n\n" + fence("C -> D", "d2")),
  );
  const deleted = render([title, pair], edits);
  assert.deepEqual(deleted.inline, []);
  assert.equal(deleted.source.includes("C -> D"), false);
  assert.deepEqual(render([title], edits).diagrams, []);
});

test("mixed insertions serialize UUID diagram placeholders separately from D2 source", () => {
  const { rows, render } = fixture("# Guide\n\nReplace me.\n");
  const added = {
    id: "de-83e99848-0d53-462d-9a3b-bd32f9e9385c",
    kind: "d2",
    diagram: { source: "Start -> End", alt: "Start sends to End" },
  };
  const notice = { id: "notice", kind: "notice", markdown: ":::note\nAn example.\n:::" };
  const empty = { id: "blank", kind: "paragraph", markdown: "" };
  const divider = { id: "divider", kind: "divider", markdown: "---" };
  const edits = { [added.id]: "Left -> Right" };
  const result = render([rows[0], notice, empty, added, divider], edits);
  assert.equal(
    result.source,
    "# Guide\n\n" + notice.markdown + "\n\n{/* d2-editor:" + added.id + " */}\n\n---\n",
  );
  assert.deepEqual(result.newDiagrams, [
    { id: added.id, alt: added.diagram.alt, source: "Left -> Right" },
  ]);
  assert.deepEqual(render([rows[0]], edits).newDiagrams, []);
  assert.equal(render([rows[0], added]).newDiagrams[0].source, added.diagram.source);
});

test("overlapping ranges fail before blocks can overwrite one another", () => {
  const { doc, rows, render } = fixture("# Guide\n\nSample paragraph.");
  assert.throws(() => render(rows, { "10:16": "one", "15:18": "two" }), /Overlapping/);
  assert.throws(() => render(rows, { "5:16": "two blocks" }), /spans multiple blocks/);
  const overlapping = [rows[0], { id: "3:12", kind: "paragraph" }];
  assert.throws(() => blockPayload(doc, overlapping, overlapping, {}), /Page changed/);
});

test("the actual docs reassemble byte for byte, and every notice can be removed", () => {
  const docs = path.resolve(__dirname, "../docs");
  for (const page of fs
    .readdirSync(docs, { recursive: true })
    .filter((n) => /\.mdx?$/.test(n))) {
    const source = fs.readFileSync(path.join(docs, page), "utf8");
    const { rows, render } = fixture(source);
    assert.equal(render().source, source, page);
    for (const notice of rows.filter((row) => row.kind === "notice")) {
      const edited = render(rows.filter((row) => row !== notice)).source;
      assert.notEqual(edited, source, page);
      assert.doesNotThrow(() => parse(edited), page);
    }
  }
});
