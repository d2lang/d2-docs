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
  const url = new URL(playgroundURL(source, undefined, true));
  assert.equal(decode(url), source);
  assert.equal(url.searchParams.has("layout"), false);
  assert.equal(url.searchParams.get("ascii"), "1");
});
