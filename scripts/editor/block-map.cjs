const { supportedNoticeTypes: noticeTypes } = require("./notice.cjs");

// Keep the original MDX nodes mounted in each block. In particular, tabs,
// tables and notices are indivisible even when they contain editable text.
function kindOf(node) {
  switch (node.type) {
    case "paragraph":
      if (
        node.children.length === 1 &&
        ["image", "imageReference"].includes(node.children[0].type)
      )
        return "image";
      return "paragraph";
    case "list":
    case "heading":
    case "table":
      return node.type;
    case "thematicBreak":
      return "divider";
    case "blockquote":
      return "quote";
    case "code":
      return node.lang === "d2" ? "d2" : "code";
    case "containerDirective":
      return noticeTypes.includes(node.name) ? "notice" : "component";
    case "mdxJsxFlowElement":
      if (
        !node.name ||
        ["head", "Head", "meta", "script", "style", "link"].includes(node.name)
      )
        return;
      if (["img", "picture", "WebPImage"].includes(node.name)) return "image";
      if (node.name === "CodeBlock") return "code";
      return "component";
    // Front matter, definitions, imports and MDX comments stay in the source.
  }
}

// Find a single code example or figure, including <details> around code
// and <a><picture> around an image. A tab set is its own component.
function example(node) {
  if (!["div", "img", "details", "a", "picture"].includes(node.name)) return;
  const files = new Set();
  let code = false;
  function scan(child) {
    if (child.name === "CodeBlock") code = true;
    const file = child.attributes?.find?.((a) => a.name === "data-d2-file")?.value;
    if (file) files.add(file);
    child.children?.forEach(scan);
  }
  scan(node);
  if (files.size === 1) return { file: [...files][0], code };
}

// Annotation can replace a component with a new node that has no position.
// Take the ranges from the unwrapped tree and the examples from the result.
function wrapBlocks(nodes, originals, raw, processed, pos, marker) {
  const lines = raw.split(/\r?\n/);
  const parsed = processed.split(/\r?\n/);
  const title = originals.find((n) => n.type === "heading" && n.depth === 1);
  const result = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const original = originals[i];
    const kind = original && original === title ? "title" : kindOf(original);
    if (!kind || !original.position) {
      result.push(node);
      continue;
    }
    const { start, end } = original.position;
    // Escaped heading IDs and rewritten directive titles can change columns.
    // Only make complete lines movable, including their original syntax.
    if (
      parsed[start.line - 1].slice(0, start.column - 1).trim() ||
      parsed[end.line - 1].slice(end.column - 1).trim()
    ) {
      result.push(node);
      continue;
    }
    const from = pos({ line: start.line, column: 1 });
    const to = pos({ line: end.line, column: 1 }) + lines[end.line - 1].length;
    const diagram = example(node);
    const previous = result.at(-1);
    if (
      diagram &&
      previous?.diagram?.file === diagram.file &&
      diagram.code !== previous.diagram.code &&
      !raw.slice(previous.to, from).trim()
    ) {
      previous.children.push(node);
      previous.to = to;
      previous.diagram = null;
    } else {
      result.push({ kind: diagram ? "d2" : kind, from, to, diagram, children: [node] });
    }
  }
  return result.map((entry) =>
    entry.kind
      ? marker(
          {
            "data-de-block": entry.from + ":" + entry.to,
            "data-de-kind": entry.kind,
          },
          entry.children,
        )
      : entry,
  );
}
module.exports = { wrapBlocks };
