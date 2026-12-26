const fs = require("node:fs");
const path = require("node:path");
const { parse, positions } = require("./page.cjs");
const { render, recipe } = require("./diagrams.cjs");

function draftFile(page, number = 1) {
  const slug = path
    .parse(page)
    .name.toLowerCase()
    .replace(/[^\w-]+/g, "-");
  return `static/d2/${slug}-${number}.d2`;
}

// The browser sends placeholder IDs, never filenames, paths or JS identifiers.
// Work from the MDX AST so examples of the marker in code fences stay inert.
async function addDiagrams(options, page, source, drafts, additions) {
  const tree = parse(source);
  const pos = positions(source);
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const markers = new Map();
  let codeBlock = false;
  let at = source.startsWith("\ufeff") ? 1 : 0;
  for (const node of tree.children) {
    if (node.type === "yaml" || node.type === "mdxjsEsm") {
      if (!source.slice(at, pos(node.position.start)).trim())
        at = source.indexOf("\n", pos(node.position.end)) + 1;
      for (const item of node.data?.estree?.body || []) {
        if (item.type !== "ImportDeclaration") continue;
        for (const binding of item.specifiers) {
          if (binding.local.name !== "CodeBlock") continue;
          if (
            item.source.value !== "@theme/CodeBlock" ||
            binding.type !== "ImportDefaultSpecifier"
          )
            throw new Error("The CodeBlock import name is in use.");
          codeBlock = true;
        }
      }
    }
    if (node.type !== "mdxFlowExpression" || node.position.start.column !== 1) continue;
    const match =
      /^\/\* d2-editor:(de-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}) \*\/$/.exec(
        node.value,
      );
    if (!match) continue;
    if (markers.has(match[1])) throw new Error("Duplicate D2 diagram placeholder.");
    markers.set(match[1], node.position);
  }
  const imports = codeBlock ? [] : ["import CodeBlock from '@theme/CodeBlock';"];
  const replacements = [];
  let n = 0;
  for (const { id, source: input, alt } of drafts) {
    const marker = markers.get(id);
    if (!marker) throw new Error("Missing or invalid D2 diagram placeholder.");
    markers.delete(id);
    if (typeof input !== "string" || !input.trim())
      throw new Error("Enter D2 source for the new diagram.");
    if (
      typeof alt !== "string" ||
      !alt.trim() ||
      alt.length > 1000 ||
      /[\u0000-\u001F]/.test(alt)
    )
      throw new Error("Enter a short, single-line description of the diagram.");
    let file, output, alias;
    do {
      file = draftFile(page, ++n);
      output = recipe(file).output;
      alias = "Diagram" + n;
    } while (
      source.includes(alias) ||
      [file, output].some((name) =>
        fs.lstatSync(path.join(options.root, name), { throwIfNoEntry: false }),
      )
    );
    const text = (input.endsWith("\n") ? input : input + "\n").replace(/\r?\n/g, eol);
    const { svg, width } = await render(text, { ...options, file });
    additions.set(file, text);
    additions.set(output, svg);
    imports.push(`import ${alias} from '@site/${file}';`);
    const label = alt
      .trim()
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    const block = [
      `<CodeBlock className="language-d2">{${alias}}</CodeBlock>`,
      "",
      `<div className="embedSVG overflow" role="img" aria-label="${label}" style={{maxWidth: ${width}}} dangerouslySetInnerHTML={{__html: require('@site/${output}?inline')}}></div>`,
    ].join(eol);
    const start = pos(marker.start),
      end = pos(marker.end);
    if (source.slice(start, end) !== "{/* d2-editor:" + id + " */}")
      throw new Error("The D2 placeholder moved. Check the Markdown.");
    replacements.push({ start, end, block });
  }
  if (markers.size) throw new Error("No diagram supplied for a D2 placeholder.");
  if (!drafts.length) return source;
  for (const { start, end, block } of replacements.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, start) + block + source.slice(end);
  }
  const remainder = source.slice(at);
  return (
    source.slice(0, at) +
    imports.join(eol) +
    eol +
    (remainder.startsWith(eol) ? "" : eol) +
    remainder
  );
}

module.exports = { addDiagrams, draftFile };
