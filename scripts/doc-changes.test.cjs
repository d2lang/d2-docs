const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const changes = require("../src/docChanges.json");
const { docChange, releaseId } = require("../src/docChange.cjs");

test("every flagged page exists and gets exactly one release label", () => {
  const seen = new Set();
  for (const [group, ids] of Object.entries(changes)) {
    if (group === "version") continue;
    for (const id of ids) {
      const file = path.join(__dirname, "..", "docs", id);
      assert.ok(fs.existsSync(file + ".md") || fs.existsSync(file + ".mdx"), id);
      assert.ok(!seen.has(id), `Duplicate flag for ${id}`);
      seen.add(id);
      const change = docChange(id);
      assert.equal(change.label, group === "new" ? "New" : "Updated", id);
      assert.match(change.description, / in v\d+\.\d+/);
    }
  }
  assert.equal(docChange(releaseId).label, "New");
});

test("unflagged pages and sidebar links without a doc ID get no flag", () => {
  assert.equal(docChange("tour/no-such-page"), null);
  assert.equal(docChange(undefined), null);
});
