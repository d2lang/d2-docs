const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const inlineGrammar = require("./inline-grammar.cjs");

const root = path.resolve(__dirname, "..");
const notes = import("../src/components/Grammar/ruleNotes.mjs");

test("the Rule Atlas and Markdown export cover the published grammar", async () => {
  const { ruleNotes } = await notes;
  const { parseEbnf } = await import("../src/components/Grammar/parseEbnf.mjs");
  const names = ["structure", "lexical"].flatMap((file) =>
    parseEbnf(
      fs.readFileSync(
        path.join(root, "static/grammar", file + ".ebnf"),
        "utf8",
      ),
    ).map((rule) => rule.name),
  );
  assert.deepEqual(Object.keys(ruleNotes).sort(), names.sort());
  const markdown = inlineGrammar("<RuleAtlas />", root, ruleNotes);
  for (const [name, note] of Object.entries(ruleNotes)) {
    assert.ok(note.description.trim(), name);
    assert.ok(
      markdown.includes("### " + name + "\n\n" + note.description),
      name,
    );
    if (note.example == null) continue;
    if (note.companion) {
      const { name: file, source } = note.companion;
      assert.ok(
        markdown.includes(
          "`" + file + "`\n\n```d2-incomplete\n" + source + "\n```",
        ),
        name,
      );
      assert.ok(
        markdown.includes(
          "`main.d2`\n\n```d2-incomplete\n" + note.example + "\n```",
        ),
        name,
      );
    } else {
      assert.ok(markdown.includes("```d2\n" + note.example + "\n```"), name);
    }
  }
});

test(
  "each Rule Atlas example compiles with only the files shown",
  { skip: !process.env.D2_BIN && "Set D2_BIN to test the local compiler" },
  async (t) => {
    const { ruleNotes } = await notes;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "d2-grammar-"));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    for (const [name, { example, companion }] of Object.entries(ruleNotes)) {
      if (example == null) continue;
      const dir = path.join(tmp, name);
      fs.mkdirSync(dir);
      if (companion) {
        fs.writeFileSync(path.join(dir, companion.name), companion.source);
      }
      const entry = path.join(dir, "main.d2");
      fs.writeFileSync(entry, example);
      execFileSync(process.env.D2_BIN, ["validate", entry], { stdio: "pipe" });
    }
  },
);
