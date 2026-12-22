const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { examples } = require("../../src/components/Examples/model.cjs");

const names = process.argv.slice(2);
for (const name of names) {
  if (!examples.some(({ slug }) => slug === name)) {
    throw new Error("Unknown example: " + name);
  }
}

const output = new Map();
for (const example of examples) {
  if (names.length && !names.includes(example.slug)) continue;
  const source = fs.readFileSync(`static/examples/${example.slug}.d2`, "utf8");
  console.log(`Rendering ${example.slug} with TALA`);
  if (example.render?.ascii) {
    const text = execFileSync(
      "d2",
      ["--layout=tala", "--stdout-format=ascii", "-", "-"],
      { input: source, encoding: "utf8", stdio: ["pipe", "pipe", "inherit"] },
    );
    // Omit padding at the right edge of the text canvas.
    output.set(
      `static/examples/ascii/${example.slug}.txt`,
      text.replace(/[ \t]+$/gm, ""),
    );
    continue;
  }
  const svg = execFileSync(
    "d2",
    [
      "--layout=tala",
      "--pad=18",
      "--bundle",
      "--omit-version",
      "--title",
      example.name,
      "--description",
      example.alt,
      "-",
      "-",
    ],
    { input: source, stdio: ["pipe", "pipe", "inherit"] },
  );
  output.set(`static/img/examples/${example.slug}.svg`, svg);
}

// A failed render should leave the last working set intact.
for (const [name, content] of output) {
  fs.mkdirSync(path.dirname(name), { recursive: true });
  fs.writeFileSync(name, content);
}
