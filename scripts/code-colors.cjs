const fs = require("node:fs/promises");
const path = require("node:path");
const { load } = require("cheerio");
const onig = require("vscode-oniguruma");
const textmate = require("vscode-textmate");
const themes = require("../src/theme/CodeBlock/themes.cjs");

const grammars = {
  "source.d2": "../src/d2-vscode/syntaxes/d2.tmLanguage.json",
  "text.html.markdown.d2": "../src/d2-vscode/syntaxes/markdown.tmLanguage.json",
  "source.json": "shiki/languages/json.tmLanguage.json",
  "source.js": "shiki/languages/javascript.tmLanguage.json",
  "source.go": "shiki/languages/go.tmLanguage.json",
  "source.shell": "shiki/languages/shellscript.tmLanguage.json",
  "source.yaml": "shiki/languages/yaml.tmLanguage.json",
};

let ready;
async function registry() {
  ready ??= fs
    .readFile(require.resolve("vscode-oniguruma/release/onig.wasm"))
    .then((data) => onig.loadWASM(data));
  await ready;
  return new textmate.Registry({
    onigLib: onig,
    loadGrammar: async (scope) => (grammars[scope] ? require(grammars[scope]) : null),
  });
}

// Keep the browser renderer and its VS Code color mapping. Only do the
// expensive part (finding run offsets and styles) when the site builds.
async function compute(reg, sources) {
  const data = { sources };
  for (const [mode, theme] of Object.entries(themes)) {
    reg.setTheme(theme);
    const blocks = [];
    for (const [scope, code] of sources) {
      const grammar = await reg.loadGrammar(scope);
      let state = textmate.INITIAL;
      const lines = code.split("\n").map((line) => {
        const result = grammar.tokenizeLine2(line, state);
        state = result.ruleStack;
        return Array.from(result.tokens);
      });
      blocks.push(lines);
    }
    data[mode] = { colors: reg.getColorMap(), blocks };
  }
  return data;
}

module.exports = function codeColors() {
  return {
    name: "d2-code-colors",
    async postBuild({ outDir, routesPaths }) {
      const reg = await registry();
      let pages = 0,
        total = 0;
      try {
        for (const url of new Set(routesPaths)) {
          if (!url.endsWith("/")) continue;
          const folder = path.join(outDir, url);
          const input = await fs.readFile(path.join(folder, "index.html"), "utf8");
          if (!input.includes("data-d2-scope")) continue;
          const $ = load(input);
          const sources = [];
          // The static HTML includes the initial code plus any downloadable
          // styling variant. Reuse both without repeating either in the markup.
          $("[data-d2-scope]").each((_, el) => {
            const scope = $(el).attr("data-d2-scope");
            const code =
              el.name === "a"
                ? decodeURIComponent($(el).attr("href").split(",", 2)[1])
                : $(el).text();
            if (!sources.some(([s, c]) => s === scope && c === code))
              sources.push([scope, code]);
          });
          if (!sources.length) continue;
          const result = await compute(reg, sources);
          await fs.writeFile(
            path.join(folder, "code-colors.json"),
            JSON.stringify(result)
          );
          pages++;
          total += sources.length;
        }
      } finally {
        reg.dispose();
      }
      console.log("Code colors", pages, "pages", total, "examples");
    },
  };
};
