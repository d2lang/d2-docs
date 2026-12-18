const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

const local = path.resolve(
  "node_modules/.bin",
  process.platform === "win32" ? "d2.exe" : "d2",
);
const bin = process.env.D2_BIN || (fs.existsSync(local) ? local : "d2");
const test = spawnSync(bin, ["--version"], { encoding: "utf8" });
const help = spawnSync(bin, ["--help"], { encoding: "utf8" });
if (test.status !== 0 || !(help.stdout + help.stderr).includes("--allow-local-files")) {
  console.error(
    "Install the D2 v0.12+ CLI or set D2_BIN to a D2 executable. Use a current development build for unreleased examples.",
  );
  process.exit(1);
}
const port = process.env.PORT || "8890";
const args = process.argv.slice(2);
if (args.includes("--allow-local-files")) {
  console.warn("Trusted diagrams only. The D2 compiler can read local files.");
  process.env.D2_EDITOR_LOCAL_FILES = "1";
}
const target = (args.find((arg) => !arg.startsWith("--")) || "ports")
  .replace(/^\.?\/?(docs\/)?/, "")
  .replace(/\.mdx?$/, "")
  .replace(/\/$/, "");
if (!/^[\w-]+(?:[./][\w-]+)*$/.test(target)) {
  console.error("Use a page name or docs path, for example npm run edit -- ports");
  process.exit(1);
}
const route = target.includes("/") ? target : "tour/" + target;
process.env.D2_EDITOR_ROUTE = "/" + route + "/";
console.log(
  `Local editor  http://127.0.0.1:${port}/${route}/\nUsing ${bin} (${(test.stdout + test.stderr).trim()})`,
);
process.env.HTTPS = "false";
process.env.D2_BIN = bin;
process.env.D2_DOCS_EDITOR = "1";
process.env.NODE_ENV = "development";
const cli = path.resolve("node_modules/@docusaurus/core/bin/docusaurus.mjs");
process.argv = [process.execPath, cli, "start", "--host", "127.0.0.1", "--port", port];
if (args.includes("--no-open")) process.argv.push("--no-open");
import(require("node:url").pathToFileURL(cli).href);
