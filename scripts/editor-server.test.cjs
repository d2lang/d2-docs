const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { before, test } = require("node:test");
const {
  annotate,
  annotatePage,
  parse,
  resize,
  initialize,
} = require("./editor/page.cjs");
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

test("the editor can load each checked-in page and its generated diagrams", () => {
  const root = fs.realpathSync(path.join(__dirname, ".."));
  const files = fs.readdirSync(path.join(root, "docs"), { recursive: true });
  for (const name of files.filter((name) => /\.mdx?$/.test(name))) {
    const page = "docs/" + name.split(path.sep).join("/");
    assert.doesNotThrow(() => load(root, page), page);
  }
});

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

const draft = {
  id: "de-9bc93ad7-9858-4829-bb8c-d72f1ab026ae",
  source: "Client -> API",
  alt: 'A "client" calls <API> & {db}',
};
const marker = ({ id }) => "{/* d2-editor:" + id + " */}";
const cli = { skip: !process.env.D2_BIN && "Set D2_BIN to test the local compiler" };

test("removing the last diagram reference leaves shared assets alone", async (t) => {
  const { root, read } = fixture(t);
  const data = { page, ...load(root, page) };
  data.source = data.source.split("<DiagramPreview")[0];
  data.diagrams[0].source = "Ignore this stale change";
  await save({ root }, data);
  assert.deepEqual(load(root, page).diagrams, []);
  assert.equal(read(file), "A -> B");
  assert.equal(read(output), "<svg/>");
  await assert.rejects(
    save({ root }, { ...data, version: load(root, page).version }),
    /Unknown diagram/,
  );
});

test("only valid, standalone D2 placeholders with a description may be materialized", async (t) => {
  const { root, snapshot } = fixture(t);
  const before = snapshot();
  const data = { page, version: load(root, page).version };
  const tag = marker(draft);
  for (const text of [
    tag + "\n\n" + tag,
    "",
    "~~~mdx\n" + tag + "\n~~~",
    "hello " + tag,
  ]) {
    await assert.rejects(
      save({ root }, { ...data, source: source + text, newDiagrams: [draft] }),
      /placeholder/,
    );
  }
  for (const invalid of [
    { ...draft, id: "../../../other" },
    { ...draft, alt: " " },
    { ...draft, source: "" },
  ]) {
    await assert.rejects(
      save({ root }, { ...data, source: source + tag, newDiagrams: [invalid] }),
      /placeholder|description|D2 source/,
    );
  }
  await assert.rejects(save({ root }, { ...data, source: source + tag }), /placeholder/);
  assert.deepEqual(snapshot(), before);
});

test("new D2 blocks save as native examples and are editable again", cli, async (t) => {
  const { root, write, read } = fixture(t);
  const options = { root, bin: process.env.D2_BIN };
  const second = {
    ...draft,
    id: "de-ad0c4158-9907-484e-ae15-3c78513c040a",
    source: "A -> C\nC -> D",
  };
  const old = "---\r\ntitle: Ports\r\n---\r\n" + source.replaceAll("\n", "\r\n");
  write(page, old);
  write("static/d2/ports-1.d2", "old");
  fs.symlinkSync("missing.svg", path.join(root, "static/img/generated/ports-2.svg"));
  const body =
    old + "\r\n" + marker(second) + "\r\n\r\n## Between\r\n\r\n" + marker(draft) + "\r\n";
  await save(options, {
    page,
    version: load(root, page).version,
    source: body,
    newDiagrams: [draft, second],
  });
  const doc = load(root, page);
  assert.match(doc.source, /^---\r\ntitle: Ports\r\n---\r\nimport /);
  assert.doesNotMatch(doc.source, /d2-editor:|(?<!\r)\n/);
  assert.match(
    doc.source,
    /aria-label="A &quot;client&quot; calls &lt;API&gt; &amp; \{db\}"/,
  );
  assert.match(doc.source, /\{Diagram4\}[\s\S]*## Between[\s\S]*\{Diagram3\}/);
  assert.equal(doc.diagrams.length, 3);
  const tree = parse(doc.source);
  annotatePage(tree, page, doc.source, doc.source);
  const groups = tree.children.filter(
    (node) =>
      node.attributes?.some?.((a) => a.name === "data-de-kind" && a.value === "d2") &&
      node.children.length === 2,
  );
  assert.equal(groups.length, 2);
  assert.equal(read("static/d2/ports-1.d2"), "old");
  assert.equal(
    fs.readlinkSync(path.join(root, "static/img/generated/ports-2.svg")),
    "missing.svg",
  );
  assert.equal(read("static/d2/ports-3.d2"), draft.source + "\r\n");
  assert.equal(read("static/d2/ports-4.d2"), "A -> C\r\nC -> D\r\n");
  const changed = doc.diagrams.find((d) => d.file === "static/d2/ports-3.d2");
  assert.equal(changed.output, "static/img/generated/ports-3.svg");
  assert.ok(doc.source.includes(`require('@site/${changed.output}?inline')`));
  const svg = read(changed.output);
  const width = svg.match(/viewBox="0 0 (\d+)/)[1];
  assert.ok(doc.source.includes("maxWidth: " + width + "}"));
  await save(options, {
    page,
    version: doc.version,
    source: doc.source,
    diagrams: [{ ...changed, source: "New -> API" }],
  });
  assert.notEqual(read(changed.output), svg);
  assert.equal(read(changed.file), "New -> API");
  assert.equal(read(page).match(/import CodeBlock/g).length, 1);
});

test("a stale filename collision rolls back every new asset", cli, async (t) => {
  const { root, write, snapshot } = fixture(t);
  const before = snapshot();
  write("static/d2/other.d2", "keep");
  const link = fs.linkSync;
  t.mock.method(fs, "linkSync", (temp, dest) => {
    if (dest.endsWith(".svg"))
      fs.writeFileSync(dest, "concurrent change", { flag: "wx" });
    return link(temp, dest);
  });
  const data = {
    page,
    version: load(root, page).version,
    source: source + marker(draft),
    newDiagrams: [draft],
  };
  await assert.rejects(save({ root, bin: process.env.D2_BIN }, data), { status: 409 });
  assert.deepEqual(snapshot(), before);
  assert.deepEqual(fs.readdirSync(path.join(root, "static/d2")), ["other.d2"]);
  assert.equal(
    fs.readFileSync(path.join(root, "static/img/generated/ports-1.svg"), "utf8"),
    "concurrent change",
  );
});

test("a symlinked diagram directory cannot redirect a save", cli, async (t) => {
  const { root, snapshot } = fixture(t);
  const before = snapshot();
  fs.symlinkSync("bespoke-d2", path.join(root, "static/d2"));
  const data = {
    page,
    version: load(root, page).version,
    source: source + marker(draft),
    newDiagrams: [draft],
  };
  await assert.rejects(
    save({ root, bin: process.env.D2_BIN }, data),
    /Invalid diagram destination/,
  );
  assert.deepEqual(snapshot(), before);
  assert.equal(fs.existsSync(path.join(root, "static/bespoke-d2/ports-1.d2")), false);
});
