const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

test("each tab in a grid comparison changes the layout", () => {
  const root = path.resolve(__dirname, "..");
  const page = fs.readFileSync(
    path.join(root, "docs/tour/grid-diagrams.md"),
    "utf8",
  );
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
