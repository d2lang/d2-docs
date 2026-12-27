const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { recipe, render } = require("./editor/diagrams.cjs");

const root = path.resolve(__dirname, "..");
const options = { root, bin: process.env.D2_BIN };

test("map docs sources to the matching renderer and asset type", () => {
  assert.deepEqual(recipe("static/bespoke-d2/ports-orders.d2"), {
    output: "static/img/generated/ports-orders.svg",
    args: ["--omit-version", "--pad", "16"],
  });
  assert.deepEqual(recipe("static/bespoke-d2/grid-tour-mapped.d2.txt"), {
    output: "static/img/generated/grid-tour-mapped.svg",
    args: ["--omit-version", "-l", "tala", "--pad", "16"],
  });
  for (const name of ["terminal-theme", "theme-override"]) {
    assert.deepEqual(recipe(`static/bespoke-d2/${name}.d2`), {
      output: `static/img/generated/${name}.svg`,
      args: ["--omit-version", "--dark-theme=200", "-c", "--pad", "0"],
    });
  }
  assert.deepEqual(recipe("static/d2/hello-world.d2"), {
    output: "static/img/generated/hello-world.svg",
    args: ["--omit-version", "--dark-theme=200", "-c", "--pad", "0"],
  });
  assert.deepEqual(recipe("static/bespoke-d2/shapes-array.d2.txt"), {
    output: "static/img/generated/shapes-array.svg",
    args: ["--omit-version", "-l", "tala", "--pad", "16"],
  });
  assert.deepEqual(recipe("static/bespoke-d2/classes-3.d2"), {
    output: "static/img/generated/classes-3.svg",
    args: ["--omit-version", "--dark-theme=200", "--pad", "16"],
  });
  assert.equal(
    recipe("static/bespoke-d2/night-signal.d2").still,
    "static/img/generated/night-signal-still.svg",
  );
  assert.equal(
    recipe("static/bespoke-d2/orion-tickets.d2").output,
    "static/img/sequence-diagrams/orion-tickets.svg",
  );
});

test("preview the same TALA animations as the docs build", () => {
  for (const [name, interval, pad] of [
    ["animated", 1400, 0],
    ["johnwick", 1600, 0],
    ["pizza", 1600, 0],
    ["tax", 1600, 50],
  ]) {
    assert.deepEqual(recipe(`static/bespoke-d2/${name}.d2`).args, [
      "--omit-version",
      `--animate-interval=${interval}`,
      "-l",
      "tala",
      "-c",
      "--pad",
      String(pad),
    ]);
  }
});

test("reject paths outside supported standalone diagrams", async () => {
  for (const file of [
    "../static/d2/x.d2",
    "static/d2/../../x.d2",
    "static/d2/x.d2/extra.d2",
    "static/d2/x.d2\n",
    "static/bespoke-d2/ports-x.svg",
    "static/bespoke-d2/cat.d2", // PDF
    "static/d2/classes.d2", // declarations only
  ]) {
    assert.equal(recipe(file), null, file);
    await assert.rejects(render("x", { ...options, file }), /Unsupported diagram/);
  }
});

test("canceled previews do not launch a compiler", async () => {
  await assert.rejects(render("x", { root, signal: AbortSignal.abort() }), {
    name: "AbortError",
  });
});

// The documentation build has no D2 binary. Run these as well when one is supplied.
const cli = { skip: !options.bin && "Set D2_BIN to exercise the local compiler" };

test("render a port, mapped cell, sequence and animation using stdin", cli, async () => {
  for (const file of [
    "static/bespoke-d2/ports-orders.d2",
    "static/bespoke-d2/grid-tour-mapped.d2.txt",
    "static/d2/sequence-diagrams-1.d2",
    "static/bespoke-d2/night-signal.d2",
  ]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    const { svg, width, height } = await render(source, { ...options, file });
    assert.ok(svg.includes(`viewBox="0 0 ${width} ${height}"`));
    if (recipe(file).still) {
      const still = await render(source, { ...options, file, still: true });
      assert.notEqual(still.svg, svg);
    }
  }
});

test(
  "render inline boards and report diagnostics without local file reads",
  cli,
  async () => {
    const { svg } = await render("A -> B; layers: {next: {X -> Y}}", options);
    assert.match(svg, /<svg\b/);
    await assert.rejects(render("A ->", options), /Line 1, column 1/);
    await assert.rejects(render("...@static/d2/hello-world", options), /access denied/);
  },
);

test(
  "trusted local imports resolve relative to their own files only after opt-in",
  cli,
  async () => {
    const file = "static/d2/imports-classes-main.d2";
    const source = fs.readFileSync(path.join(root, file), "utf8");
    await assert.rejects(render(source, { ...options, file }), /--allow-local-files/);
    const { svg } = await render(source, { ...options, file, allowLocalFiles: true });
    assert.match(svg, /<svg/);
  },
);
