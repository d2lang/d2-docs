const assert = require("node:assert/strict");
const { PassThrough } = require("node:stream");
const { text } = require("node:stream/consumers");
const { test } = require("node:test");
const { createElement: el } = require("react");
const { renderToPipeableStream, renderToString } = require("react-dom/server");
const checkHeadings = require("./check-headings.cjs");

function releasePage(padding) {
  return el(
    "article",
    null,
    el("p", null, "a".repeat(600)),
    el("p", null, "b".repeat(600)),
    el("p", null, "c".repeat(600)),
    el("p", null, "d".repeat(padding)),
    el("a", { "aria-label": "Direct link to Features 🚀", href: "#features-🚀" })
  );
}

test("streamed heading links preserve multibyte text across a buffer boundary", async () => {
  // In React 18 a split UTF-8 character left NUL bytes in release page HTML.
  const offset = renderToString(releasePage(0)).indexOf("🚀");
  for (let split = 0; split <= Buffer.byteLength("🚀"); split++) {
    const page = releasePage(2048 - offset - split);
    const stream = new PassThrough();
    const html = text(stream);
    const output = renderToPipeableStream(page, {
      onAllReady: () => output.pipe(stream),
      onError: (error) => stream.destroy(error),
    });
    assert.equal(await html, renderToString(page), `split at byte ${split}`);
  }
});

test("check generated heading targets and their accessible names before hydration", () => {
  const page =
    '<h2 id="features-🚀">Features <a class="hash-link" href="#features-%F0%9F%9A%80" aria-label="Features 🚀"></a></h2>';
  assert.equal(checkHeadings(page, "release"), 1);
  assert.throws(
    () => checkHeadings(page.replace("features-🚀", "broken"), "release"),
    /no target/
  );
  assert.throws(
    () => checkHeadings(page.replace("Features 🚀", "Features \uFFFD🚀"), "release"),
    /damaged/
  );
});

test("reject cached SVG markup that inserts headings into the search index", () => {
  const label =
    '<svg><foreignObject><div class="md"><h1>Label</h1></div></foreignObject></svg>';
  assert.throws(() => checkHeadings(label, "guide"), /diagram labels/);
  assert.equal(
    checkHeadings("<h1>Guide</h1>" + label.replaceAll("h1", "div"), "guide"),
    0
  );
});
