const assert = require("node:assert/strict");
const { before, test } = require("node:test");
const { initialize, annotate, examples, resize } = require("./editor/page.cjs");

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
      node.attributes?.find((attr) => attr.name === name)?.value;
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
  const { markdown } = require("./editor/page.cjs");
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
    '<div className="embedSVG" style={{maxWidth: 230}} dangerouslySetInnerHTML={{__html: require("@site/static/img/generated/example.svg2")}}></div>';
  assert.equal(
    resize(source, "static/d2/example.d2", { width: 401, height: 109 }),
    source.replace("230", "401"),
  );
});
