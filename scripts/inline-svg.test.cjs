const assert = require("node:assert/strict");
const { test } = require("node:test");
const inlineSvg = require("./inline-svg.cjs");

function render(svg, emitFiles = true) {
  const files = new Map();
  const output = inlineSvg.call(
    {
      getOptions: () => ({ baseUrl: "/docs/", emitFiles }),
      emitFile: (file, bytes) => files.set(file, bytes),
    },
    svg,
  );
  return { output, files };
}

test("inline diagrams omit the standalone XML declaration", () => {
  const svg = '<svg viewBox="0 0 32 32"><text>hello</text></svg>';
  const source = '<?xml version="1.0" encoding="utf-8"?>\n' + svg;
  for (const emit of [true, false]) {
    assert.equal(render(source, emit).output, svg);
    assert.equal(render(svg, emit).output, svg);
  }
});

test("inline imports share font URLs across diagrams and server rendering", () => {
  for (const [magic, ext] of [
    ["wOFF", "woff"],
    ["wOF2", "woff2"],
    ["\x00\x01\x00\x00", "ttf"],
  ]) {
    const bytes = Buffer.from(magic + "test font");
    const encoded = bytes.toString("base64");
    const legacy = `"data:application/font-woff;base64,${encoded}"`;
    const compact = `data:font/woff2;base64,${encoded}`;
    const svg = (name, url) =>
      `<svg><style>@font-face{font-family:${name};src:url(${url})}</style></svg>`;
    const { output, files } = render(svg("one", legacy));
    assert.equal(files.size, 1);
    const [file] = files.keys();
    assert.match(file, /^assets\/d2-fonts\/[a-f0-9]{64}\./);
    assert.ok(file.endsWith("." + ext));
    assert.deepEqual(files.get(file), bytes);
    const url = `"/docs/${file}"`;
    assert.equal(output, svg("one", url));
    assert.equal(render(svg("two", compact)).output, svg("two", url));
    const server = render(svg("one", legacy), false);
    assert.equal(server.output, output);
    assert.equal(server.files.size, 0);
  }
});

test("leaves unrelated resources and unsupported font sources as supplied", () => {
  const url = "url(data:font/woff2;base64,d09GMg==)";
  const svg =
    `<svg><text>@font-face{src:${url}}</text><style>` +
    `.example{src:${url}}@font-face{src:url(https://example.test/font.woff2)}` +
    `@font-face{src:url(data:font/woff2;base64,dW5rbm93bg==)}</style></svg>`;
  const { output, files } = render(svg);
  assert.equal(output, svg);
  assert.equal(files.size, 0);
});

test("large bitmaps shared between frames use one asset on the server and client", () => {
  const bytes = Buffer.alloc(9000, 127);
  const src = "data:image/jpeg;base64," + bytes.toString("base64");
  const frame = (url) =>
    `<svg><image href="${url}" width="15"/><image xlink:href='${url}'/></svg>`;
  const { output, files } = render(frame(src));
  assert.equal(files.size, 1);
  const [file] = files.keys();
  assert.match(file, /^assets\/d2-images\/[a-f0-9]{64}\.jpeg$/);
  assert.deepEqual(files.get(file), bytes);
  assert.equal(output, frame("/docs/" + file));
  const server = render(frame(src), false);
  assert.equal(server.output, output);
  assert.equal(server.files.size, 0);
});

test("small icons, links, nested SVGs and invalid data remain untouched", () => {
  const big = "A".repeat(9000);
  const input = `<svg><image href="data:image/png;base64,aWNvbg=="/>
    <image href="data:image/svg+xml;base64,${big}"/>
    <image href="data:image/png;base64,${big}A"/>
    <a href="data:image/png;base64,${big}"/>
    <image data-href="data:image/webp;base64,${big}"/></svg>`;
  const { output, files } = render(input);
  assert.equal(output, input);
  assert.equal(files.size, 0);
});

test("inline Markdown labels keep their appearance without taking over the article outline", () => {
  const input =
    "<svg><style>.diagram .md h1,.diagram .md h2 code{color:red}.other h1{color:blue}</style>" +
    '<foreignObject><div xmlns="http://www.w3.org/1999/xhtml" class="md color-N1">' +
    '<h1 id="title">A &amp; B</h1><h2><code>server</code></h2><p>Details</p>' +
    "</div></foreignObject><text>h1</text></svg>";
  const { output } = render(input);
  assert.match(output, /<div id="title" data-d2-heading="h1">A &amp; B<\/div>/);
  assert.ok(output.includes('<div data-d2-heading="h2"><code>server</code></div>'));
  assert.ok(
    output.includes(".md [data-d2-heading=h1],.diagram .md [data-d2-heading=h2] code"),
  );
  assert.ok(output.includes(".other h1{color:blue}"));
  assert.ok(output.includes("<text>h1</text>"));
  assert.equal(output, render(input, false).output);
  const nonMarkdown = input.replace('class="md color-N1"', 'class="example"');
  assert.equal(render(nonMarkdown).output, nonMarkdown);
});
