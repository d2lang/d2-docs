const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const codeColors = require("./code-colors.cjs");
const findColors = require("../src/theme/CodeBlock/find-colors.cjs");

test("prepare both themes once per distinct example and include styling variants", async (t) => {
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "d2-colors-"));
  t.after(() => fs.rm(outDir, { recursive: true, force: true }));
  const guide = path.join(outDir, "guide");
  const plain = path.join(outDir, "plain");
  await fs.mkdir(guide);
  await fs.mkdir(plain);

  const code = 'client -> server: "A & B"\n';
  const styled = code + "client.style.fill: red\n";
  const pre =
    '<pre data-d2-scope="source.d2">client -&gt; server: &quot;A &amp; B&quot;\n</pre>';
  await fs.writeFile(
    path.join(guide, "index.html"),
    pre +
      pre +
      `<a data-d2-scope="source.d2" download href="data:text/plain;charset=utf-8,${encodeURIComponent(
        styled
      )}">Download</a>` +
      '<pre data-d2-scope="source.shell">echo $HOME</pre>'
  );
  await fs.writeFile(path.join(plain, "index.html"), "<pre>plain</pre>");

  await codeColors().postBuild({
    outDir,
    routesPaths: ["/guide/", "/plain/", "/guide/"],
  });
  assert.deepEqual(await fs.readdir(plain), ["index.html"]);
  const data = JSON.parse(
    await fs.readFile(path.join(guide, "code-colors.json"), "utf8")
  );
  assert.deepEqual(data.sources, [
    ["source.d2", code],
    ["source.d2", styled],
    ["source.shell", "echo $HOME"],
  ]);
  for (const { colors, blocks } of [data.light, data.dark]) {
    assert.ok(colors.length > 1);
    assert.equal(blocks.length, data.sources.length);
    blocks.forEach((lines, i) => {
      assert.equal(lines.length, data.sources[i][1].split("\n").length);
      for (const tokens of lines) {
        assert.equal(tokens[0], 0);
        assert.equal(tokens.length % 2, 0);
        assert.ok(tokens.every(Number.isInteger));
      }
    });
  }
  for (const [i, [scope, source]] of data.sources.entries()) {
    const result = findColors(data, scope, source);
    assert.deepEqual(result.light.lines, data.light.blocks[i]);
    assert.deepEqual(result.dark.lines, data.dark.blocks[i]);
  }
  assert.equal(findColors(data, "source.shell", code), undefined);
  assert.equal(findColors(data, "source.d2", code + "edit"), undefined);
  data.dark.blocks[0].pop();
  assert.equal(findColors(data, "source.d2", code), undefined);
  assert.notDeepEqual(data.light.colors, data.dark.colors);
});
