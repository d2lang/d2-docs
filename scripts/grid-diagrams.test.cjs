const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const root = path.resolve(__dirname, "..");
const page = fs.readFileSync(
  path.join(root, "docs/tour/grid-diagrams.md"),
  "utf8",
);

test("each tab in a grid comparison changes the layout", () => {
  const groups = [...page.matchAll(/<Tabs\b[^>]*>([\s\S]*?)<\/Tabs>/g)];
  assert.ok(groups.length > 0);

  for (const [, group] of groups) {
    const seen = new Set();
    for (const [, src] of group.matchAll(/<GridExample src="([^"]+)"/g)) {
      const svg = fs.readFileSync(path.join(root, "static", src), "utf8");
      // Compare positions and sizes only. Different D2 sources, such as
      // weights 1 1 2 4 and 2 2 4 8, can produce exactly the same drawing.
      const cells = svg.match(
        /<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+"/g,
      );
      assert.ok(cells?.length > 1, src);
      const layout = cells.slice(1).sort().join("\n");
      assert.ok(
        !seen.has(layout),
        `${src} repeats a layout in this comparison`,
      );
      seen.add(layout);
    }
    assert.ok(seen.size >= 2);
  }
});

test("each grid preview uses the matching source and SVG dimensions", () => {
  const imports = new Map();
  for (const [, name, file] of page.matchAll(
    /import\s+(\w+)\s+from\s+['"]@site\/static\/bespoke-d2\/([\w-]+)\.d2\.txt['"]/g,
  )) {
    imports.set(name, file);
  }

  const examples = [...page.matchAll(/<GridExample\b[^>]*>/g)];
  assert.ok(examples.length > 0);
  for (const [example] of examples) {
    const src = /\bsrc="([^"]+)"/.exec(example)?.[1];
    const source = /\bsource=\{(\w+)\}/.exec(example)?.[1];
    assert.ok(src && source, example);
    assert.equal(imports.get(source), path.basename(src, ".svg"), src);

    const svg = fs.readFileSync(path.join(root, "static", src), "utf8");
    const width = /\bwidth=\{(\d+)\}/.exec(example)?.[1];
    const height = /\bheight=\{(\d+)\}/.exec(example)?.[1];
    assert.equal(
      /viewBox="([^"]+)"/.exec(svg)?.[1],
      `0 0 ${width} ${height}`,
      src,
    );
  }
});
