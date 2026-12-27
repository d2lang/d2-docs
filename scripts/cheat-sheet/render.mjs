// Run with D2_BIN=/path/to/d2 CHROME_BIN=/path/to/chromium node scripts/cheat-sheet/render.mjs.
// Uses the site's dependencies, Poppler (pdfinfo, pdftoppm) and cwebp.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "cheerio";
import colors from "../code-colors.cjs";
import themes from "../../src/theme/CodeBlock/themes.cjs";

const base = new URL("./", import.meta.url);
const chrome =
  process.env.CHROME_BIN ||
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "chromium");
const d2 = process.env.D2_BIN || "d2";
const $ = load(readFileSync(new URL("sheet.html", base), "utf8"));

// Each figure shows the actual CLI output of its printed source. Both
// spellings of the nested container should give the same diagram.
function renderFigures() {
  const flags = [
    "--sketch",
    "--background",
    "transparent",
    "--omit-version",
    "--pad",
    "3",
  ];
  $("figure").each((_, figure) => {
    const diagrams = $(figure)
      .find("pre")
      .toArray()
      .map((pre) =>
        execFileSync(d2, [...flags, "-", "-"], {
          input: $(pre).text(),
        }).toString("base64"),
      );
    if (new Set(diagrams).size !== 1 || !diagrams[0]) {
      throw new Error("Expected one result for " + $(figure).attr("class"));
    }
    $(figure).append(
      $("<img>").attr({
        alt: $(figure).find("pre").first().text(),
        src: "data:image/svg+xml;base64," + diagrams[0],
      }),
    );
  });
}

async function highlight() {
  const registry = await colors.registry();
  try {
    registry.setTheme(themes.light);
    const grammar = await registry.loadGrammar("source.d2");
    const palette = registry.getColorMap();
    $("pre").each((_, pre) => {
      const source = $(pre).text();
      const code = $("<code>");
      $(pre).empty().append(code);
      let state = null;
      source.split("\n").forEach((line, row) => {
        if (row) code.append("\n");
        const { tokens, ruleStack } = grammar.tokenizeLine2(line, state);
        state = ruleStack;
        for (let i = 0; i < tokens.length; i += 2) {
          // Foreground field from the TextMate token metadata.
          const color = palette[(tokens[i + 1] >>> 15) & 511];
          const text = line.slice(tokens[i], tokens[i + 2]);
          code.append($("<span>").text(text).css("color", color));
        }
      });
      if ($(pre).text() !== source) throw new Error("Source changed while highlighting");
    });
  } finally {
    registry.dispose();
  }
}

const temp = mkdtempSync(join(tmpdir(), "d2-cheat-sheet-"));
try {
  renderFigures();
  await highlight();
  $("head").prepend($("<base>").attr("href", base.href));
  const html = join(temp, "index.html");
  const pdf = join(temp, "sheet.pdf");
  const preview = join(temp, "sheet");
  writeFileSync(html, $.html());
  execFileSync(
    chrome,
    [
      "--headless",
      "--disable-background-networking",
      "--no-pdf-header-footer",
      "--user-data-dir=" + join(temp, "profile"),
      "--print-to-pdf=" + pdf,
      pathToFileURL(html).href,
    ],
    { stdio: "pipe" },
  );
  const info = execFileSync("pdfinfo", [pdf], { encoding: "utf8" });
  if (!/^Pages:\s+1$/m.test(info))
    throw new Error("The cheat sheet must fit on one page");
  execFileSync("pdftoppm", ["-singlefile", "-png", "-r", "180", pdf, preview]);
  execFileSync("cwebp", [
    "-quiet",
    "-lossless",
    preview + ".png",
    "-o",
    preview + ".webp",
  ]);
  const site = new URL("../../static/", base);
  copyFileSync(pdf, new URL("documents/d2_cheat_sheet.pdf", site));
  for (const suffix of [".png", ".webp"]) {
    copyFileSync(preview + suffix, new URL("img/screenshots/cheatsheet" + suffix, site));
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
