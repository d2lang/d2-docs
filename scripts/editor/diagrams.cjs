const path = require("node:path");
const { execFile } = require("node:child_process");
const { stripVTControlCharacters } = require("node:util");

// Keep these flags in step with ci/render.sh. Derive both flags and destination
// server-side, never from the image URL or options supplied by the browser.
function recipe(file) {
  if (typeof file !== "string") return null;
  const parts = /^static\/(d2|bespoke-d2)\/([\w-]+(?:\.[\w-]+)*)\.d2(\.txt)?$/.exec(file);
  if (!parts) return null;
  const [, directory, name, txt] = parts;
  const base = `static/img/generated/${name}`;
  const svg = (...args) => ({ output: base + ".svg", args: ["--omit-version", ...args] });
  const inline = (pad, ...args) => ({
    output: base + ".svg2",
    args: ["--omit-version", ...args, "-c", "--pad", String(pad)],
  });

  if (directory === "d2") {
    // These imports only declare classes or styles and have no standalone SVG.
    if (txt || name === "classes" || name === "imports-wrapper-template") return null;
    // Sequence examples are embedded without an XML declaration.
    const flags = name.startsWith("sequence-diagrams-") ? ["--no-xml-tag"] : [];
    return inline(0, "--dark-theme=200", ...flags);
  }
  if (txt) {
    if (name === "animate-grid-map") return svg("--pad", "8");
    if (/^(connection|grid-tour|layouts|hierarchy)-/.test(name)) {
      return svg("-l", "tala", "--pad", "16");
    }
    return null;
  }
  if (name === "anatomy" || /^(ports|cycle|annotation)-/.test(name)) {
    return svg("--pad", "16");
  }
  if (/^animate-/.test(name) || /^animation-(battery|recovery)$/.test(name)) {
    return svg("--pad", "8");
  }
  switch (name) {
    case "orion-tickets":
      return { ...svg(), output: "static/img/sequence-diagrams/orion-tickets.svg" };
    case "cache-stampede":
      return svg();
    case "night-signal":
      return { ...svg(), still: base + "-still.svg" };
    case "terminal-theme":
    case "theme-override":
      return inline(0, "--theme=300", "--dark-theme=200", "-l", "elk");
    case "classes-3":
      return inline(0, "--dark-theme=200", "-l", "elk");
    case "animated":
      return inline(0, "--animate-interval=1400", "-l", "elk");
    case "chicken":
      return inline(0, "--animate-interval=1400");
    case "pizza":
    case "johnwick":
      return inline(0, "--animate-interval=1600", "-l", "elk");
    case "tax":
      return inline(50, "--animate-interval=1600", "-l", "elk");
    case "grid-column-dominant":
    case "grid-row-dominant":
      return inline(0, "--animate-interval=400");
    case "grid-nested-connections":
      return { output: base + ".svg2", args: ["--omit-version", "--sketch"] };
    case "styles-animated":
      return inline(50);
    default:
      return null;
  }
}

function compile(
  source,
  args,
  { root, signal, bin = "d2", file, allowLocalFiles = false },
) {
  signal?.throwIfAborted();
  // The opt-in is a server startup flag. Request bodies cannot enable it.
  const directory = allowLocalFiles && file ? path.dirname(path.join(root, file)) : root;
  const executable = bin.includes("/") || bin.includes("\\") ? path.resolve(bin) : bin;
  return new Promise((resolve, reject) => {
    const child = execFile(
      executable,
      ["--allow-local-files=" + allowLocalFiles, "--bundle=false", ...args, "-", "-"],
      {
        cwd: directory,
        // Do not inherit D2_WATCH, D2_LAYOUT, D2_FONT_*, or other CLI overrides.
        env: {
          PATH: process.env.PATH,
          SystemRoot: process.env.SystemRoot,
          NO_COLOR: "1",
        },
        signal,
        timeout: 15000,
        killSignal: "SIGKILL",
        maxBuffer: 16 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        if (!error) return resolve(stdout);
        if (error.name === "AbortError") return reject(error);
        if (error.code === "ENOENT") return reject(new Error("D2 executable not found."));
        if (error.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") {
          return reject(new Error("D2 output exceeded 16 MiB."));
        }
        if (error.killed) return reject(new Error("D2 timed out after 15 seconds."));
        const message = stripVTControlCharacters(stderr)
          .trim()
          .replace(/^err: (failed to compile -: )?/, "")
          .replace(/^-:(\d+):(\d+): /, "Line $1, column $2: ");
        const hint =
          !allowLocalFiles && message.includes("localfile: access denied")
            ? "\nFor trusted diagrams with imports, restart the editor with --allow-local-files."
            : "";
        reject(
          new Error(
            (message.slice(0, 2000) || "D2 failed to render this diagram.") + hint,
          ),
        );
      },
    );
    // The compiler may close stdin early on cancellation or an invalid flag.
    child.stdin.on("error", (error) => {
      if (error.code !== "EPIPE") reject(error);
    });
    child.stdin.end(source);
  });
}

async function render(source, options) {
  const { file, still } = options;
  const spec = file == null ? { args: ["--omit-version", "--pad", "16"] } : recipe(file);
  if (!spec || (still && !spec.still)) throw new Error("Unsupported diagram source.");
  const args = still
    ? [...spec.args, "--target=steps.receipt", "--animate-interval=0"]
    : spec.args;
  let svg;
  try {
    svg = await compile(source, args, options);
  } catch (error) {
    // An inline snippet may describe several boards without an animation.
    if (
      file != null ||
      !error.message.includes("multiboard output cannot be written to stdout")
    ) {
      throw error;
    }
    svg = await compile(source, [...args, "--target="], options);
  }
  const match = /<svg\b[^>]*\bviewBox="[^"]*? ([\d.]+) ([\d.]+)"/.exec(svg);
  const width = Number(match?.[1]);
  const height = Number(match?.[2]);
  if (!(width > 0 && height > 0)) throw new Error("D2 returned an empty or invalid SVG.");
  return { svg, width, height };
}

module.exports = { recipe, render };
