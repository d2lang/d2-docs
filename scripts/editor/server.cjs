const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const {
  digest,
  resize,
  initialize,
  markdown,
  parse,
  importsOf,
  diagramForTag,
  visit,
} = require("./page.cjs");
const { addDiagrams, draftFile } = require("./new-diagrams.cjs");
const { recipe, render } = require("./diagrams.cjs");

function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}

function read(root, relative) {
  const file = path.join(root, relative);
  check(
    file.startsWith(root + path.sep) &&
      fs.realpathSync(file) === file &&
      fs.statSync(file).isFile(),
    "Invalid editor file",
  );
  return fs.readFileSync(file, "utf8");
}

function pageSource(root, page) {
  check(
    typeof page === "string" && /^docs\/(?:[\w-]+\/)*[\w.-]+\.mdx?$/.test(page),
    "Invalid document",
  );
  return read(root, page);
}

function diagram(root, file) {
  const { output, still } = recipe(file);
  const source = read(root, file);
  const version = digest(
    [source, read(root, output), still && read(root, still)].map(digestOrEmpty).join(":"),
  );
  return { file, source, version, output };
}

function digestOrEmpty(value) {
  return value ? digest(value) : "";
}

// Removing a block leaves its imports and possibly shared files intact. Only
// diagrams still referenced by a rendered component belong in this editor.
function referencedFiles(source) {
  const tree = parse(source);
  const aliases = importsOf(tree);
  const files = new Set();
  visit(tree, (node) => {
    if (node.type !== "mdxJsxFlowElement" && node.type !== "mdxJsxTextElement") return;
    const target = diagramForTag(node, aliases);
    if (target) files.add(target);
  });
  return files;
}

function load(root, page) {
  const source = pageSource(root, page);
  const diagrams = Array.from(referencedFiles(source), (file) => diagram(root, file));
  return { source, version: digest(source), diagrams };
}

// Stage every changed file before replacing any. The synchronous commit section
// also keeps two saves in this process from interleaving after the version check.
function commit(root, changes, additions) {
  const staged = [],
    written = [];
  try {
    for (const [relative, value] of [...additions, ...changes]) {
      const dest = path.join(root, relative);
      const create = additions.has(relative);
      if (create)
        check(
          fs.realpathSync(path.dirname(dest)) === path.dirname(dest),
          "Invalid diagram destination",
        );
      const before = create ? null : read(root, relative);
      if (before === value) continue;
      const temp = dest + "." + randomUUID() + ".tmp";
      staged.push({ temp, dest, before });
      fs.writeFileSync(temp, value, {
        flag: "wx",
        mode: create ? 0o644 : fs.statSync(dest).mode,
      });
    }
    for (const entry of staged) {
      // Publish a new file atomically only if its name is still unused.
      if (entry.before === null) fs.linkSync(entry.temp, entry.dest);
      else fs.renameSync(entry.temp, entry.dest);
      written.push(entry);
    }
  } catch (error) {
    for (const { dest, before } of written.reverse()) {
      if (before === null) fs.unlinkSync(dest);
      else fs.writeFileSync(dest, before);
    }
    if (error.code === "EEXIST")
      check(false, "A new diagram file appeared during the save. Try saving again.", 409);
    throw error;
  } finally {
    for (const { temp } of staged) fs.rmSync(temp, { force: true });
  }
}

async function save(options, data) {
  const { root } = options;
  const { page, version, diagrams = [], inline = [], newDiagrams = [] } = data;
  const original = pageSource(root, page);
  let source = data.source;
  check(
    typeof source === "string" &&
      source.trim() &&
      Array.isArray(newDiagrams) &&
      Array.isArray(diagrams) &&
      Array.isArray(inline),
    "Expected a document and diagrams",
  );
  const allowed = referencedFiles(original);
  const verify = () => {
    check(
      digest(pageSource(root, page)) === version,
      "This page changed on disk. Reload before saving.",
      409,
    );
    for (const entry of diagrams) {
      check(
        allowed.has(entry.file) && typeof entry.source === "string",
        "Unknown diagram",
      );
      check(
        diagram(root, entry.file).version === entry.version,
        `${entry.file} or its generated image changed on disk. Reload before saving.`,
        409,
      );
    }
  };
  verify();
  const changes = new Map();
  const additions = new Map();
  if (newDiagrams.length || source.includes("/* d2-editor:de-")) {
    source = await addDiagrams(options, page, source, newDiagrams, additions);
  }
  const keep = diagrams.length && referencedFiles(source);
  for (const entry of diagrams) {
    if (!keep.has(entry.file)) continue;
    const { file } = entry;
    const { output, still } = recipe(file);
    const result = await render(entry.source, { ...options, file });
    changes.set(file, entry.source);
    changes.set(output, result.svg);
    source = resize(source, file, result);
    if (still) {
      const frame = await render(entry.source, { ...options, file, still: true });
      changes.set(still, frame.svg);
      source = resize(source, file, frame, true);
    }
  }
  for (const snippet of inline) {
    check(
      typeof snippet === "string" &&
        source.replace(/\r/g, "").includes(snippet.replace(/\r/g, "")),
      "Invalid inline example",
    );
    await render(snippet, options);
  }
  if (source !== original) {
    await markdown(source);
    changes.set(page, source);
  }
  options.signal?.throwIfAborted();
  verify();
  commit(root, changes, additions);
  return { saved: [...additions.keys(), ...changes.keys()] };
}

function middleware({ root, bin, allowLocalFiles = false }) {
  return async (req, res, next) => {
    if (!req.url.startsWith("/__d2edit/")) return next();
    const controller = new AbortController();
    res.once("close", () => controller.abort());
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    try {
      const host = `127.0.0.1:${req.socket.localPort}`;
      check(
        req.socket.remoteAddress === "127.0.0.1" &&
          req.headers.host === host &&
          req.headers.origin === "http://" + host &&
          req.method === "POST" &&
          req.headers["content-type"] === "application/json" &&
          req.headers["x-d2-editor"] === "1",
        "Only same-origin requests from the local editor are accepted.",
        403,
      );
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        check(body.length < 4 * 1024 * 1024, "Request too large", 413);
      }
      const data = JSON.parse(body);
      await initialize();
      const options = { root, bin, allowLocalFiles, signal: controller.signal };
      let result;
      switch (req.url) {
        case "/__d2edit/load":
          result = load(root, data.page);
          break;
        case "/__d2edit/markdown":
          check(typeof data.source === "string", "Expected Markdown");
          result = await markdown(
            data.source,
            true,
            data.page ? pageSource(root, data.page) : null,
          );
          break;
        case "/__d2edit/render":
          check(
            typeof data.source === "string" &&
              (data.file == null ||
                referencedFiles(pageSource(root, data.page)).has(data.file)),
            "Unknown diagram",
          );
          if (data.newDiagram === true) {
            check(data.file == null, "New diagrams cannot supply a filename.");
            pageSource(root, data.page);
            result = await render(data.source, {
              ...options,
              file: draftFile(data.page),
            });
          } else result = await render(data.source, { ...options, file: data.file });
          break;
        case "/__d2edit/save":
          result = await save(options, data);
          break;
        default:
          check(false, "Unknown editor action", 404);
      }
      res.end(JSON.stringify(result));
    } catch (error) {
      if (!res.destroyed) {
        res.statusCode = error.status || 400;
        res.end(JSON.stringify({ error: error.message }));
      }
    }
  };
}

module.exports = { load, save, middleware };
