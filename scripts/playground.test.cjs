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

test("the Ports page and Markdown export open the complete anatomy example in TALA", () => {
  const root = path.resolve(__dirname, "..");
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
  const source = read("static/bespoke-d2/anatomy.d2");
  const url = playgroundURL(source, "tala");
  const markdown = inlineExamples(read("docs/tour/ports.md"), root);
  assert.ok(markdown.includes("[Open in Playground](" + url + ")"));
  assert.equal(new URL(url).origin, "https://play.d2lang.com");
  assert.equal(new URL(url).searchParams.get("layout"), "tala");
  assert.equal(decode(url), source);
});

test("Playground links preserve Unicode, optional layout and ASCII mode", () => {
  const source = "台北 -> São Paulo";
  const url = new URL(playgroundURL(source, undefined, true));
  assert.equal(decode(url), source);
  assert.equal(url.searchParams.has("layout"), false);
  assert.equal(url.searchParams.get("ascii"), "1");
});
