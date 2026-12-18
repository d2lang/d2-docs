const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { before, test } = require("node:test");
const { annotate, resize, initialize } = require("./editor/page.cjs");
const { load, middleware, save } = require("./editor/server.cjs");

before(initialize);

const page = "docs/tour/ports.md";
const file = "static/bespoke-d2/ports-demo.d2";
const output = "static/img/generated/ports-demo.svg";
const source = `import Demo from '@site/${file}';

# Ports

<DiagramPreview source={Demo} width={1} height={2} />

<img src="/img/generated/ports-demo.svg" width="1" height="2" />
<img src="/img/unrelated.svg" width="1" height="2" />
`;

function fixture(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "d2-edit-")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (name, value) => {
    const dest = path.join(root, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, value);
  };
  write(page, source);
  write(file, "A -> B");
  write(output, "<svg/>");
  const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
  return { root, read, write, snapshot: () => [page, file, output].map(read) };
}

test("only documents and their own diagram files can be edited", async (t) => {
  const { root, snapshot } = fixture(t);
  const before = snapshot();
  for (const name of ["../outside.md", "docs/../outside.md", file, "README.md"]) {
    assert.throws(() => load(root, name), /Invalid document/);
  }
  const data = { page, ...load(root, page) };
  data.diagrams[0].file = "static/bespoke-d2/ports-other.d2";
  await assert.rejects(save({ root }, data), /Unknown diagram/);
  assert.deepEqual(snapshot(), before);

  fs.symlinkSync(path.join(root, file), path.join(root, "docs/link.md"));
  assert.throws(() => load(root, "docs/link.md"), /Invalid editor file/);
  fs.unlinkSync(path.join(root, output));
  fs.symlinkSync(path.join(root, file), path.join(root, output));
  assert.throws(() => load(root, page), /Invalid editor file/);
});

test("editor endpoints require a same-origin local POST with the editor header", async (t) => {
  const { root } = fixture(t);
  const server = http.createServer(middleware({ root })).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const post = (headers) =>
    fetch(origin + "/__d2edit/load", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ page }),
    });
  const headers = { origin, "x-d2-editor": "1" };
  assert.equal((await post({ ...headers, origin: "https://example.com" })).status, 403);
  assert.equal((await post({ origin })).status, 403);
  assert.equal((await (await post(headers)).json()).source, source);
});

test("changed pages, D2 sources and SVGs each invalidate a pending edit", async (t) => {
  const { root, write, read, snapshot } = fixture(t);
  for (const name of [page, file, output]) {
    const data = { page, ...load(root, page), source: source + "Edited\n" };
    write(name, read(name) + "\n");
    const before = snapshot();
    await assert.rejects(save({ root }, data), { status: 409 });
    assert.deepEqual(snapshot(), before);
  }
});

test("prose saves validate MDX and leave the other files untouched", async (t) => {
  const { root, snapshot } = fixture(t);
  const before = snapshot();
  const data = { page, version: load(root, page).version };
  await assert.rejects(save({ root }, { ...data, source: source + "{" }), /Markdown/);
  assert.deepEqual(snapshot(), before);
  const edited = source.replace("# Ports", "# Interfaces");
  await save({ root }, { ...data, source: edited });
  assert.deepEqual(snapshot(), [edited, ...before.slice(1)]);
});

test("source ranges preserve heading IDs and follow the raw CRLF text", async () => {
  const { createProcessor } = await import("@mdx-js/mdx");
  const raw = "## Port {#port}\r\n\r\nChoose a side.\r\n";
  const processed = raw.replace("{#", "\\{#");
  const tree = createProcessor().parse(processed);
  annotate(tree, page, raw, processed);
  const text = tree.children.slice(0, 2).map((node) => {
    const [start, end] = node.data.hProperties["data-d2-text"].split(":");
    return raw.slice(start, end);
  });
  assert.deepEqual(text, ["Port", "Choose a side."]);
});

test("resizing updates just the matching import and image", () => {
  assert.equal(
    resize(source, file, { width: 300, height: 150 }),
    source
      .replace("width={1} height={2}", "width={300} height={150}")
      .replace('width="1" height="2"', 'width="300" height="150"'),
  );
});

test(
  "a diagram and its page save together only after a valid render",
  { skip: !process.env.D2_BIN && "Set D2_BIN to test the local compiler" },
  async (t) => {
    const { root, read, snapshot } = fixture(t);
    const options = { root, bin: process.env.D2_BIN };
    const before = snapshot();
    const data = { page, ...load(root, page), source: source + "Edited\n" };
    data.diagrams[0].source = "Client ->";
    await assert.rejects(save(options, data), /Line 1/);
    assert.deepEqual(snapshot(), before);
    data.diagrams[0].source = "Client -> API";
    await save(options, data);
    assert.equal(read(file), "Client -> API");
    const [, width, height] = read(output).match(/viewBox="0 0 (\d+) (\d+)"/);
    assert.equal(read(page), resize(data.source, file, { width, height }));
  },
);
