const { test } = require("node:test");
const assert = require("node:assert/strict");
const { codeSpans, prepare, supports, toMarkdown } = require("./editor/prose.cjs");

// Minimal browser-like nodes so these tests can run with the site's Node suite.
function el(tagName, ...content) {
  const childNodes = content.map((value) =>
    typeof value === "string" ? { nodeType: 3, data: value } : value,
  );
  const children = childNodes.filter((n) => n.nodeType === 1);
  childNodes.forEach((n, i) => (n.nextSibling = childNodes[i + 1]));
  return {
    tagName,
    childNodes,
    children,
    nodeType: 1,
    classList: { contains: () => false },
    getAttribute(key) {
      return this[key] ?? null;
    },
    hasAttribute(key) {
      return key in this;
    },
    querySelectorAll(tag) {
      return children.flatMap((n) => [
        ...(n.tagName === tag.toUpperCase() ? [n] : []),
        ...n.querySelectorAll(tag),
      ]);
    },
    get textContent() {
      return childNodes.map((n) => n.data ?? n.textContent).join("");
    },
  };
}

test("editing and undoing prose keep the original Markdown and relative links", () => {
  const link = Object.assign(el("A", el("CODE", "layout")), {
    href: "/tour/layouts/#grid",
  });
  const block = el("P", "A ", el("STRONG", "port"), " uses\n", link, ".");
  const source = "A **port** uses\n[`layout`](./layouts.md#grid).";
  assert.ok(prepare(block, source));
  block.childNodes[0].data = "Another ";
  assert.equal(toMarkdown(block, source), source.replace("A ", "Another "));
  block.childNodes[0].data = "A ";
  assert.equal(toMarkdown(block, source), source);
  link.href = "./grid-diagrams.md";
  assert.equal(toMarkdown(block, source), source.replace("./layouts.md#grid", link.href));
});

test("generated heading anchors, source spelling and wrapped lines survive no-op edits", () => {
  const hash = el("A", "\u200b");
  hash.classList.contains = (name) => name === "hash-link";
  const heading = el("H2", "Choose ", el("EM", "a side"), hash);
  const source = "Choose _a side_";
  assert.ok(prepare(heading, source));
  assert.equal(toMarkdown(heading, source), source);
  heading.childNodes[0].data = "Pick ";
  assert.equal(toMarkdown(heading, source), "Pick *a side*");
  const li = el("LI", "Connect to a port\non its left.");
  const wrapped = "Connect to a port\n  on its left.";
  assert.ok(prepare(li, wrapped));
  assert.equal(toMarkdown(li, wrapped), wrapped);
});

test("only a newly closed backtick pair formats existing prose", () => {
  const before = "Keep `literal` and type `layout: grid";
  assert.deepEqual(codeSpans(before + "`", before.length), [
    { start: before.lastIndexOf("`"), end: before.length + 1, value: "layout: grid" },
  ]);
  assert.deepEqual(codeSpans(before, before.length - 1), []);
  for (const text of [
    "unfinished `name",
    "\\`name\\`",
    "``",
    "` `",
    "`x\ny`",
    "```d2```",
  ])
    assert.deepEqual(codeSpans(text), [], text);
});

test("pasted code spans keep punctuation outside and MDX syntax inside", () => {
  const text = "Use `layout: grid`. Try ` API -> DB: {style.bold: true} ` and `<Tip />`.";
  const spans = codeSpans(text);
  assert.deepEqual(
    spans.map(({ value }) => value),
    ["layout: grid", "API -> DB: {style.bold: true}", "<Tip />"],
  );
  assert.deepEqual(
    spans.map(({ start, end }) => text.slice(start, end)),
    ["`layout: grid`", "` API -> DB: {style.bold: true} `", "`<Tip />`"],
  );
});

test("the caret after code never adds text or breaks adjacent code on save", () => {
  const caret = Object.assign(el("SPAN"), { "data-de-caret": "" });
  const block = el("P", "Use ", el("CODE", "layout: grid"), caret, ".");
  assert.ok(prepare(block, "Use `layout: grid`."));
  block.childNodes[0].data = "Declare with ";
  assert.equal(toMarkdown(block, ""), "Declare with `layout: grid`.");
  const parts = el("P", el("CODE", "x"), caret, el("CODE", "y"));
  assert.equal(toMarkdown(parts, ""), "`xy`");
  assert.equal(supports(el("P", el("SPAN", "unknown"))), false);
  assert.equal(toMarkdown(el("P", "Literal `x`."), ""), "Literal \\`x\\`.");
});

test("new browser formatting leaves surrounding whitespace outside delimiters", () => {
  const block = el(
    "P",
    el("B", "POST "),
    el("I", "here"),
    " ",
    el("DEL", "now"),
    el("BR"),
    el("CODE", "`name`"),
    el("DIV", el("SPAN", "Next")),
  );
  assert.equal(toMarkdown(block, ""), "**POST** *here* ~~now~~  \n`` `name` ``\n\nNext");
  assert.equal(toMarkdown(el("P", el("BR")), "old"), "");
});

test("plain text cannot introduce MDX expressions, Markdown blocks or unsafe links", () => {
  const text = "### Header\n<W> {a} **b**\n1. list\n:::warning";
  const block = el("P", text);
  assert.equal(
    toMarkdown(block, ""),
    "\\### Header\n\\<W> \\{a\\} \\*\\*b\\*\\*\n1\\. list\n\\:::warning",
  );
  for (const href of [
    "javascript:alert(1)",
    "javascript&#58;alert(1)",
    "//host",
    "data:,abc",
  ]) {
    const link = Object.assign(el("A", "me"), { href });
    assert.equal(toMarkdown(el("P", link), ""), "me");
  }
});

test("leave structured or ambiguous source to the Markdown editor", () => {
  assert.equal(supports(el("P", el("IMG"))), false);
  assert.equal(supports(el("LI", "A", el("UL", el("LI", "B")))), false);
  const link = Object.assign(el("A", "database"), { href: "/tour/sql-tables/" });
  assert.equal(prepare(el("P", link), "[database][db]"), false);
  const email = Object.assign(el("A", "hi@example.org"), {
    href: "mailto:hi@example.org",
  });
  const example = el("P", el("CODE", "[foo](bar)"), " ", email);
  assert.equal(prepare(example, "`[foo](bar)` hi@example.org"), false);
});

test("enter and code spans cannot split a heading or a table row", () => {
  const cell = el("TD", el("CODE", "API|DB"), el("DIV", "or a | b"));
  assert.equal(toMarkdown(cell, ""), "`API\\|DB` or a \\| b");
  assert.equal(toMarkdown(el("H2", "First", el("DIV", "second")), ""), "First second");
});

test("prose around a bare email link preserves its source spelling", () => {
  const link = Object.assign(el("A", "hi@d2lang.com"), { href: "mailto:hi@d2lang.com" });
  const block = el("P", "Write to ", link, ".");
  const original = "Write to hi@d2lang.com.";
  assert.ok(prepare(block, original));
  block.childNodes[0].data = "Email ";
  assert.equal(toMarkdown(block, original), "Email hi@d2lang.com.");
});

test("preserve MDX hard breaks and paragraph boundaries after editing", () => {
  const block = el("P", "One", el("BR"), "\n", "two");
  const source = "One  \ntwo";
  assert.ok(prepare(block, source));
  block.childNodes.at(-1).data = "three";
  assert.equal(toMarkdown(block, source), "One  \nthree");
  const split = el("P", "One", el("DIV", el("BR")), el("DIV", "Two"), "Three");
  assert.equal(toMarkdown(split, ""), "One\n\nTwo\n\nThree");
});

test("merge adjacent rich text marks without losing literal syntax", () => {
  const block = el(
    "P",
    el("B", "A"),
    el("STRONG", "B"),
    " ",
    el("CODE", "a"),
    el("CODE", "b"),
  );
  assert.equal(toMarkdown(block, ""), "**AB** `ab`");
  assert.equal(toMarkdown(el("H3", "Heading ##"), ""), "Heading \\##");
});

test("edited prose round-trips in MDX, GFM tables and lists", async () => {
  const { createProcessor } = await import("@mdx-js/mdx");
  const { default: gfm } = await import("remark-gfm");
  const { default: directives } = await import("remark-directive");
  const parser = createProcessor({ remarkPlugins: [gfm, directives] });
  const link = Object.assign(el("A", "Ports"), { href: "./ports.md#api(1)" });
  const block = el("P", "im", "port {foo} <Bar/> :port!", link, el("DIV", "::alert"));
  const [first, second] = parser.parse(toMarkdown(block, "")).children;
  assert.equal(first.children[0].value, "import {foo} <Bar/> :port!");
  assert.equal(first.children[1].type, "link");
  assert.equal(first.children[1].url, link.href);
  assert.equal(second.children[0].value, "::alert");

  const cell = toMarkdown(el("TD", el("CODE", "a\\\\|b"), " | ", link), "");
  const [table] = parser.parse("| X | Y |\n| - | - |\n| " + cell + " | test |").children;
  assert.equal(table.children[1].children.length, 2);
  assert.equal(table.children[1].children[0].children[0].value, "a\\\\|b");
  const item = toMarkdown(el("LI", "[x] task\n2. option"), "");
  const [list] = parser.parse("- " + item.replace(/\n/g, "\n  ")).children;
  const entry = list.children[0];
  assert.equal(entry.checked, null);
  assert.equal(entry.children[0].children[0].value, "[x] task\n2. option");
});

test("preserve issue labels, identifiers and destination titles when editing nearby text", () => {
  const issue = Object.assign(el("A", "#3411"), {
    href: "https://github.com/d2lang/d2/pull/3411",
  });
  const block = el("P", "See ", issue, " for db_to_d2.");
  const original =
    'See [#3411](https://github.com/d2lang/d2/pull/3411 "PR title") for db_to_d2.';
  assert.ok(prepare(block, original));
  block.childNodes[0].data = "Read ";
  assert.equal(toMarkdown(block, original), original.replace("See", "Read"));
});
