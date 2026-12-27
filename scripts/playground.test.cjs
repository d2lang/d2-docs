const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { inflateRawSync } = require("node:zlib");
const playgroundURL = require("../src/playground.cjs");
const inlineExamples = require("./inline-d2-examples.cjs");

function decode(url) {
  const script = new URL(url).searchParams.get("script");
  return inflateRawSync(Buffer.from(script, "base64url")).toString();
}

for (const [page, sourceFile, image] of [
  ["ports", "anatomy.d2", "anatomy.svg"],
  [
    "connecting-to-connections",
    "connection-escrow.d2.txt",
    "connection-escrow.svg",
  ],
]) {
  test(`${page} exports the diagram and its complete TALA example`, () => {
    const root = path.resolve(__dirname, "..");
    const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
    const source = read("static/bespoke-d2/" + sourceFile);
    const url = playgroundURL(source, "tala");
    const markdown = inlineExamples(read(`docs/tour/${page}.md`), root);
    assert.ok(markdown.includes("https://d2lang.com/img/generated/" + image));
    assert.ok(markdown.includes("[Open in Playground](" + url + ")"));
    assert.ok(markdown.includes(source));
    assert.equal(new URL(url).origin, "https://play.d2lang.com");
    assert.equal(new URL(url).searchParams.get("layout"), "tala");
    assert.equal(decode(url), source);
  });
}

test("Playground links preserve Unicode, optional layout and ASCII mode", () => {
  const source = "台北 -> São Paulo";
  const url = new URL(playgroundURL(source, undefined, { ascii: true }));
  assert.equal(decode(url), source);
  assert.equal(url.searchParams.has("layout"), false);
  assert.equal(url.searchParams.get("ascii"), "1");
});

for (const [slug, kind] of [
  ["cycle-diagrams", "Cycle"],
  ["grid-diagrams", "Grid"],
  ["layouts", "Diagram"],
  ["hierarchical-diagrams", "Diagram"],
]) {
  test(`${slug} exports every diagram with its complete source`, () => {
    const root = path.resolve(__dirname, "..");
    const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
    const page = read(`docs/tour/${slug}.md`);
    const markdown = inlineExamples(page, root);
    const example = new RegExp(`<${kind}Example src="([^"]+)"`, "g");
    const diagrams = [...page.matchAll(example)];
    assert.ok(diagrams.length > 0);
    for (const [, tab] of page.matchAll(
      /<TabItem [^>]*>([\s\S]*?)<\/TabItem>/g,
    )) {
      assert.equal([...tab.matchAll(example)].length, 1);
    }
    for (const [, src] of diagrams) {
      const name = path.basename(src, ".svg");
      const ext =
        kind === "Cycle" && !name.startsWith("connection-") ? ".d2" : ".d2.txt";
      const code = read("static/bespoke-d2/" + name + ext);
      assert.ok(markdown.includes("https://d2lang.com" + src));
      assert.ok(markdown.includes(code), name);
    }
    assert.doesNotMatch(markdown, /Open in Playground/);
  });
}

test("published Playground links open with the current decoder and layout", () => {
  const root = path.resolve(__dirname, "..");
  let count = 0;
  for (const dir of ["blog", "docs/releases"]) {
    for (const file of fs.readdirSync(path.join(root, dir))) {
      if (!/\.mdx?$/.test(file)) continue;
      const contents = fs.readFileSync(path.join(root, dir, file), "utf8");
      for (const [link] of contents.matchAll(/https:\/\/play\.d2lang\.com\/\?[^\s)>"']+/g)) {
        const params = new URL(link).searchParams;
        if (!params.has("script")) continue;
        assert.ok(!params.has("layout") || params.get("layout") === "tala", file);
        assert.ok(decode(link).trim(), file);
        count++;
      }
    }
  }
  assert.ok(count > 0);
});
