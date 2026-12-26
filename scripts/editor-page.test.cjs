const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { before, test } = require("node:test");
const {
  initialize,
  annotate,
  annotatePage,
  examples,
  resize,
  parse,
  preprocess,
  markdown,
  visit,
} = require("./editor/page.cjs");

const file = "static/bespoke-d2/ports-demo.d2";
const declaration = "import Demo from '@site/" + file + "';\n\n";
const image =
  '<img alt="A > B" src="/img/generated/ports-demo.svg" data-width="2" width="1" height={2} />';
let processor;
before(async () => {
  await initialize();
  const { createProcessor } = await import("@mdx-js/mdx");
  const { default: gfm } = await import("remark-gfm");
  processor = createProcessor({ remarkPlugins: [gfm] });
});

function markers(source, name) {
  const tree = processor.parse(source);
  annotate(tree, "docs/tour/demo.md", source, source);
  const result = [];
  function walk(node) {
    const value =
      node.data?.hProperties?.[name] ??
      node.attributes?.find?.((attr) => attr.name === name)?.value;
    if (value)
      result.push([
        node.name || node.type,
        name === "data-d2-file" ? value : source.slice(...value.split(":")),
      ]);
    node.children?.forEach(walk);
  }
  walk(tree);
  return result;
}

test("literal examples cannot add imports or have their dimensions rewritten", () => {
  const prefix =
    declaration +
    "~~~mdx\nimport Fake from '@site/static/d2/fake.d2';\n" +
    image +
    "\n~~~\n\n" +
    "`" +
    image +
    "`\n\n{/* <AnnotationExample name='fake' /> */}\n\n";
  assert.deepEqual([...examples(prefix)], [["Demo", file]]);
  assert.equal(
    resize(prefix + image, file, { width: 42, height: 56 }),
    prefix + image.replace('width="1" height={2}', 'width="42" height={56}'),
  );
});

test("only the exact source alias or asset is annotated, never an ancestor", () => {
  const source =
    declaration +
    "<div>\n\n<CodeBlock>{Demo}</CodeBlock>\n\n" +
    "<DiagramPreview source={ Demo } />\n\n" +
    "<DiagramPreview source={DemoBackup} />\n\n" +
    "<CodeBlock>{Demo.trim()}</CodeBlock>\n\n" +
    image +
    "\n\n</div>";
  assert.deepEqual(markers(source, "data-d2-file"), [
    ["div", file],
    ["div", file],
    ["img", file],
  ]);
});

test("list markers, checkbox syntax, quote prefixes and nested lists stay outside text edits", () => {
  const source =
    "- First\n  line\n- [x] Done\n- Parent\n  - Child\n\n> Quote\n\n> Two\n> lines\n\n- Loose\n\n- Item\n";
  assert.deepEqual(markers(source, "data-d2-text"), [
    ["listItem", "First\n  line"],
    ["listItem", "Child"],
    ["paragraph", "Quote"],
    ["paragraph", "Loose"],
    ["paragraph", "Item"],
  ]);
});

test("inline D2 ranges exclude fences and preserve CRLF", () => {
  const source = "```d2\r\nA -> B\r\nB -> C\r\n```\r\n";
  assert.deepEqual(markers(source, "data-d2-inline"), [["div", "A -> B\r\nB -> C"]]);
});

test("animation and reduced motion dimensions stay independent", () => {
  const path = "static/bespoke-d2/night-signal.d2";
  const source = `import Night from '@site/${path}';

<picture>
  <source srcSet="/img/generated/night-signal-still.svg" width="1" />
  <img src="/img/generated/night-signal.svg" width="2" />
</picture>`;
  const animation = resize(source, path, { width: 40, height: 20 });
  const still = resize(animation, path, { width: 50, height: 21 }, true);
  assert.equal(
    still,
    source.replace('width="1"', 'width="50"').replace('width="2"', 'width="40"'),
  );
});

test("the source preview includes semantic Markdown and known examples, never executable MDX", async () => {
  const tree = await markdown(
    declaration +
      "# Example\n\n**Edit** this.\n\n<CodeBlock>{Demo}</CodeBlock>\n\n" +
      image +
      "\n\n{globalThis.draftCode()}\n\n<Widget onClick={handler} />\n",
    true,
  );
  assert.ok(tree.some((node) => node.tag === "h1" && node.children[0] === "Example"));
  assert.ok(tree.some((node) => node.tag === "p" && node.children[0].tag === "strong"));
  assert.deepEqual(
    tree.filter((node) => node.file).map((node) => [node.tag, node.file]),
    [
      ["CodeBlock", file],
      ["img", file],
    ],
  );
  assert.doesNotMatch(JSON.stringify(tree), /draftCode|handler|onClick/);
  await assert.rejects(markdown("# Heading\n\n{", true), /Markdown 3/);
});

test("an embedded SVG's measured width stays in sync", () => {
  const source =
    "import Flow from '@site/static/d2/example.d2';\n\n" +
    '<div className="embedSVG" style={{maxWidth: 230}} dangerouslySetInnerHTML={{__html: require("@site/static/img/generated/example.svg?inline")}}></div>';
  assert.equal(
    resize(source, "static/d2/example.d2", { width: 401, height: 109 }),
    source.replace("230", "401"),
  );
  assert.deepEqual(markers(source, "data-d2-file"), [["div", "static/d2/example.d2"]]);
  assert.deepEqual(markers(source.replace("?inline", "?other"), "data-d2-file"), []);
});

function mapped(source) {
  const tree = parse(source);
  annotatePage(tree, "docs/tour/demo.md", source, preprocess(source));
  return tree.children.flatMap((node) => {
    const attr = (name) => node.attributes?.find?.((a) => a.name === name)?.value;
    const range = attr("data-de-block");
    if (!range) return [];
    const [from, to] = range.split(":").map(Number);
    return [
      { from, to, kind: attr("data-de-kind"), source: source.slice(from, to), node },
    ];
  });
}

test("blocks preserve raw directive syntax, heading IDs and CRLF, leaving metadata and comments out", () => {
  const source = [
    "---",
    "sidebar_label: Demo",
    "---",
    declaration.trim(),
    "",
    "# Demo",
    "",
    ":::warning[AI DRAFT]",
    ":::",
    "",
    "{/* keep this */}",
    "",
    "## A heading {#same}",
    "",
    ":::info Old title",
    "Body",
    ":::",
    "",
    "- a",
    "- b",
    "",
    "~~~d2",
    "A -> B",
    "~~~",
    "",
  ].join("\r\n");
  const blocks = mapped(source);
  assert.deepEqual(
    blocks.map((b) => [b.kind, b.source]),
    [
      ["title", "# Demo"],
      ["notice", ":::warning[AI DRAFT]\r\n:::"],
      ["heading", "## A heading {#same}"],
      ["notice", ":::info Old title\r\nBody\r\n:::"],
      ["list", "- a\r\n- b"],
      ["d2", "~~~d2\r\nA -> B\r\n~~~"],
    ],
  );
  const inner = blocks[2].node.children[0].data.hProperties["data-d2-text"];
  assert.equal(source.slice(...inner.split(":")), "A heading");
});

test("matching source and image move as a pair in either order, with tabs kept intact", () => {
  const code = "<CodeBlock>{Demo}</CodeBlock>";
  const tabs = "<Tabs>\n<TabItem>\n\n" + image + "\n\n</TabItem>\n</Tabs>";
  const source =
    declaration + [code, image, tabs, image, code, "{/* barrier */}", image].join("\n\n");
  assert.deepEqual(
    mapped(source).map((b) => [b.kind, b.source]),
    [
      ["d2", code + "\n\n" + image],
      ["component", tabs],
      ["d2", image + "\n\n" + code],
      ["d2", image],
    ],
  );
});

test("Markdown notice previews carry the actual type and title without repeating the label in the body", async () => {
  const preview = await markdown(
    ":::warning[AI DRAFT]\n:::\n\n:::info About `data`\nAbout a record\n:::\n\n:::tip\nTry it\n:::",
    true,
  );
  assert.deepEqual(
    preview.filter((n) => n.tag === "alert"),
    [
      { tag: "alert", type: "warning", title: "AI DRAFT", children: [] },
      {
        tag: "alert",
        type: "info",
        title: "About data",
        children: [{ tag: "p", children: ["About a record"] }],
      },
      {
        tag: "alert",
        type: "tip",
        title: "",
        children: [{ tag: "p", children: ["Try it"] }],
      },
    ],
  );
});

test("all docs have non-overlapping block ranges containing their own editable spans", () => {
  const docs = path.resolve(__dirname, "../docs");
  for (const name of fs
    .readdirSync(docs, { recursive: true })
    .filter((n) => /\.mdx?$/.test(n))) {
    const source = fs.readFileSync(path.join(docs, name), "utf8");
    let end = 0;
    for (const block of mapped(source)) {
      const label = name + " " + block.kind + " at " + block.from;
      assert.ok(
        end <= block.from && block.from < block.to && block.to <= source.length,
        label,
      );
      end = block.to;
      visit(block.node, (child) => {
        const range =
          child.data?.hProperties?.["data-d2-text"] ??
          child.attributes?.find?.((a) => a.name === "data-d2-inline")?.value;
        if (!range) return;
        const [from, to] = range.split(":").map(Number);
        assert.ok(block.from <= from && from <= to && to <= block.to, label);
      });
    }
  }
});
