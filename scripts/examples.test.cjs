const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { inflateRawSync } = require("node:zlib");
const {
  examples,
  fromFragment,
  matches,
  variants,
} = require("../src/components/Examples/model.cjs");
const inlineExamples = require("./inline-d2-examples.cjs");

const root = join(__dirname, "..");
const read = (name) => readFileSync(join(root, name), "utf8");
const files = (dir, ext) =>
  readdirSync(join(root, dir))
    .filter((name) => name.endsWith(ext))
    .sort();

test("the gallery, docs, downloads and rendered diagrams agree", () => {
  const index = inlineExamples(read("docs/examples/overview.md"), root);
  const names = examples.map(({ slug }) => slug);
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(
    files("docs/examples", ".md"),
    [...names, "overview"].map((name) => name + ".md").sort(),
  );
  assert.deepEqual(
    files("static/examples", ".d2"),
    names.map((name) => name + ".d2").sort(),
  );

  assert.deepEqual(
    files("static/img/examples/cards", ".jpg"),
    [...names, "overview"].map((name) => name + ".jpg").sort(),
  );
  const notices = read("static/examples/NOTICE.txt");
  const images = [];
  for (const example of examples) {
    const { slug, name } = example;
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(
      index.includes(`[${name}](https://d2lang.com/examples/${slug}/)`),
    );
    const source = read(`static/examples/${slug}.d2`);
    const doc = read(`docs/examples/${slug}.md`);
    const exported = inlineExamples(doc, root);
    assert.ok(exported.includes(source.trimEnd()), slug);
    assert.ok(exported.includes(`/img/examples/${slug}.svg`), slug);
    assert.ok(doc.includes(`image: /img/examples/cards/${slug}.jpg`), slug);
    if (example.source) {
      assert.ok(doc.includes(example.source), slug);
      assert.ok(notices.includes(example.source), slug);
    }
    const [, href] = exported.match(/\[Open in Playground\]\(([^)]+)\)/);
    const { searchParams } = new URL(href);
    assert.equal(searchParams.get("layout"), "tala");
    assert.equal(
      inflateRawSync(
        Buffer.from(searchParams.get("script"), "base64url"),
      ).toString(),
      source,
      slug,
    );
    for (const item of variants(example, source)) {
      // A plain "d2 file.d2" must use the same engine as the Playground.
      assert.deepEqual(
        item.source.match(/layout-engine:\s*\w+/g),
        ["layout-engine: tala"],
        slug,
      );
      if (item.file !== slug) {
        assert.equal(
          item.source,
          source.trimEnd() + "\n" + example.edit.line + "\n",
        );
      }
      images.push(`${item.file}.svg`);
      const svg = read(`static/img/examples/${item.file}.svg`);
      assert.match(svg, /<svg [^>]*role="img"/);
      assert.match(svg, /<title\b[^>]*>[^<]+<\/title>/);
      assert.match(svg, /<desc\b[^>]*>[^<]+<\/desc>/);
      assert.doesNotMatch(svg, /<image\b[^>]*href="https?:/);
    }
  }
  assert.deepEqual(files("static/img/examples", ".svg"), images.sort());
});

test("old gallery titles and fragment links still find the same projects", () => {
  for (const slug of [
    "bank-securities",
    "udp-tunnel",
    "llm-framework-architecture",
    "terraform-resources",
    "game-state-sequence",
    "golang-queue",
    "lambda-infra",
    "stripe",
  ]) {
    const item = fromFragment("#example-" + slug);
    assert.equal(item.slug, slug);
    assert.ok(matches(item, slug.replaceAll("-", " ")), slug);
  }
  assert.equal(fromFragment("#example-unlisted"), undefined);
  assert.equal(fromFragment("#something-else"), undefined);
});

test("filter by task, including acronyms, plurals and punctuation", () => {
  for (const [query, slug] of [
    ["ER diagram", "orders-erd"],
    ["SQL tables", "orders-erd"],
    ["database schema", "orders-erd"],
    ["flow chart", "release-flowchart"],
    ["CI/CD", "release-flowchart"],
    ["AWS Lambda", "lambda-infra"],
    ["sequence diagrams", "checkout-sequence"],
    ["Go queue", "golang-queue"],
  ]) {
    assert.ok(
      examples.some((item) => item.slug === slug && matches(item, query)),
      query,
    );
  }
  assert.ok(examples.every((item) => matches(item, "")));
  assert.ok(!examples.some((item) => matches(item, "no such example")));
});
