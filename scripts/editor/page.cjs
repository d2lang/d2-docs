const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { recipe } = require("./diagrams.cjs");
const { wrapBlocks } = require("./block-map.cjs");
const { supportedNoticeTypes: noticeTypes } = require("./notice.cjs");

const digest = (str) => createHash("sha256").update(str).digest("hex");

let parser;
async function initialize() {
  if (parser) return;
  const [{ createProcessor }, ...plugins] = await Promise.all([
    import("@mdx-js/mdx"),
    import("remark-frontmatter"),
    import("remark-directive"),
    import("remark-gfm"),
  ]);
  parser = createProcessor({
    remarkPlugins: plugins.map((plugin) => plugin.default),
    rehypePlugins: [
      () => (tree, file) => {
        if (file.data.imports) file.data.preview = previewNodes(tree, file.data.imports);
      },
    ],
  });
}

// Parse, never evaluate, exactly the MDX the site will see. This also keeps
// examples in code fences, inline code, comments and front matter inert.
function preprocess(source) {
  const {
    escapeMarkdownHeadingIds,
    admonitionTitleToDirectiveLabel,
  } = require("@docusaurus/utils");
  return admonitionTitleToDirectiveLabel(escapeMarkdownHeadingIds(source), noticeTypes);
}

function parse(source) {
  const processed = preprocess(source);
  try {
    return parser.parse(processed);
  } catch (error) {
    throw new Error(
      `Markdown ${error.line || ""}:${error.column || ""}  ${error.reason || error.message}`,
    );
  }
}

// Capture plain markup after Markdown conversion and before MDX generates
// JavaScript. Never evaluate unsaved expressions or forward JSX attributes.
const allowedTags = new Set(
  "p h1 h2 h3 h4 h5 h6 a strong em del br hr blockquote ol ul li table thead tbody tr td th pre code".split(
    " ",
  ),
);
function previewNodes(node, imports) {
  return (node.children || []).flatMap((child) => {
    if (child.type === "text") {
      if (["table", "thead", "tbody", "tr"].includes(node.tagName) && !child.value.trim())
        return [];
      return [child.value];
    }
    if (child.type === "mdxjsEsm") return [];
    if (child.type === "mdxJsxFlowElement") {
      const file = diagramForTag(child, imports);
      if (file) return [{ file, tag: child.name }];
      if (child.name === "TabItem")
        return [
          { tag: "strong", children: [String(attribute(child, "label") || "")] },
          ...previewNodes(child, imports),
        ];
      if (!child.children.length)
        return [{ tag: "code", children: ["<" + child.name + " />"] }];
    }
    const children = previewNodes(child, imports);
    if (child.type === "element" && allowedTags.has(child.tagName))
      return [{ tag: child.tagName, children }];
    if (child.type === "element" && child.tagName === "admonition") {
      const { type, title } = child.properties;
      return [{ tag: "alert", type, title, children }];
    }
    return children;
  });
}

// Titles are directive labels in Markdown. Keep them separate from the body
// as Docusaurus does, but never evaluate expressions in an unsaved title.
function previewNotice(node) {
  if (node.type !== "containerDirective" || !noticeTypes.includes(node.name)) return;
  let title = "";
  if (node.children[0]?.data?.directiveLabel) {
    visit(node.children.shift(), (child) => {
      if (child.type === "text" || child.type === "inlineCode") title += child.value;
    });
  }
  node.data = {
    hName: "admonition",
    hProperties: { type: node.name, title: node.attributes?.title ?? title },
  };
}

async function markdown(source, preview = false, pageSource) {
  const tree = parse(source);
  if (preview) visit(tree, previewNotice);
  const data = preview
    ? {
        imports: pageSource
          ? new Map([...examples(pageSource), ...importsOf(tree)])
          : importsOf(tree),
      }
    : {};
  await parser.run(tree, { data });
  return data.preview;
}

function visit(node, fn) {
  fn(node);
  node.children?.forEach((child) => visit(child, fn));
}

const attribute = (node, name) =>
  node.attributes.find((attr) => attr.name === name)?.value;

function namedExample(node) {
  if (!["AnnotationExample", "AnimationExample"].includes(node.name)) return;
  const name = attribute(node, "name");
  if (typeof name === "string" && /^[\w-]+$/.test(name)) return node.name + ":" + name;
}

// Bind examples by import or generated asset, never by order on the page.
function importsOf(tree) {
  const imports = new Map();
  visit(tree, (node) => {
    if (node.type === "mdxjsEsm") {
      for (const item of node.data?.estree?.body ?? []) {
        if (item.type !== "ImportDeclaration" || !item.source.value.startsWith("@site/"))
          continue;
        const file = item.source.value.slice(6);
        const alias = item.specifiers.find((s) => s.type === "ImportDefaultSpecifier")
          ?.local.name;
        if (alias && recipe(file)) imports.set(alias, file);
      }
    } else if (node.type === "mdxJsxFlowElement") {
      const key = namedExample(node);
      if (key) {
        const [type, name] = key.split(":");
        const prefix = type === "AnimationExample" ? "animate" : "annotation";
        imports.set(key, `static/bespoke-d2/${prefix}-${name}.d2`);
      }
    }
  });
  return imports;
}

function examples(source) {
  return importsOf(parse(source));
}

function diagramForTag(node, imports, still = false) {
  const { name, children } = node;
  if (still && name !== "source" && name !== "img") return;
  if (name === "CodeBlock") {
    const [child] = children;
    if (children.length === 1 && child.type === "mdxFlowExpression")
      return imports.get(child.value.trim());
    return;
  }
  if (
    ["DiagramExample", "DiagramPreview", "GridExample", "CycleExample"].includes(name)
  ) {
    const alias = attribute(node, "source")?.value?.trim();
    return imports.get(alias);
  }
  if (name !== "img" && name !== "source" && name !== "div")
    return imports.get(namedExample(node));
  // Only the element's own attributes count. Never mark an entire container
  // merely because a nested image or example happens to have a matching URL.
  const asset =
    name === "div"
      ? attribute(node, "dangerouslySetInnerHTML")?.value?.match(
          /__html:\s*require\(['"]@site\/static(\/img\/[\w./-]+\.svg)\?inline['"]\)/,
        )?.[1]
      : attribute(node, name === "source" ? "srcSet" : "src");
  if (typeof asset !== "string") return;
  for (const file of imports.values()) {
    const spec = recipe(file);
    if ((still ? spec.still : spec.output) === "static" + asset) return file;
  }
}

// Docusaurus rewrites headings and old admonitions before remark runs.
// Map positions by line and column so later offsets still match the disk.
function positions(raw) {
  const offsets = [0];
  for (const newline of raw.matchAll(/\n/g)) offsets.push(newline.index + 1);
  return (point) => offsets[point.line - 1] + point.column - 1;
}

function resize(source, file, { width, height }, still = false) {
  const tree = parse(source);
  const imports = importsOf(tree);
  const pos = positions(source);
  const edits = [];
  visit(tree, (node) => {
    if (
      !["mdxJsxFlowElement", "mdxJsxTextElement"].includes(node.type) ||
      diagramForTag(node, imports, still) !== file
    )
      return;
    for (const { name, position } of node.attributes) {
      if (!["width", "height", "style"].includes(name)) continue;
      const a = pos(position.start),
        b = pos(position.end);
      const value = source.slice(a, b);
      if (
        name === "style" &&
        node.name === "div" &&
        /^style\s*=\s*\{\{\s*maxWidth:\s*\d+\s*\}\}$/.test(value)
      ) {
        edits.push([a, b, value.replace(/\d+/, width)]);
        continue;
      }
      if (/^(width|height)\s*=\s*["'{]\s*\d+(?:\.\d+)?\s*["'}]$/.test(value)) {
        edits.push([
          a,
          b,
          value.replace(/\d+(?:\.\d+)?/, name === "width" ? width : height),
        ]);
      }
    }
  });
  for (const [a, b, value] of edits.reverse())
    source = source.slice(0, a) + value + source.slice(b);
  return source;
}

function marker(attributes, children = []) {
  return {
    type: "mdxJsxFlowElement",
    name: "div",
    children,
    attributes: Object.entries(attributes).map(([name, value]) => ({
      type: "mdxJsxAttribute",
      name,
      value,
    })),
  };
}

const safeInline = (node) =>
  ["text", "inlineCode", "break"].includes(node.type) ||
  (["strong", "emphasis", "delete", "link"].includes(node.type) &&
    node.children.every(safeInline));

function annotate(tree, file, raw, processed, { blocks = false } = {}) {
  const lines = raw.split("\n");
  if (processed.split("\n").length !== lines.length) return;
  const pos = positions(raw);
  const imports = importsOf(tree);

  function walk(node, quoted = false, loose = false) {
    if (!node.position) return node;
    const { start, end } = node.position;
    let a = pos(start),
      b = pos(end);
    const value = raw.slice(a, b);
    const matched = value === processed.slice(start.offset, end.offset);
    if (node.type === "code" && node.lang === "d2" && matched && start.column === 1) {
      const from = value.indexOf("\n") + 1;
      const last = value.lastIndexOf("\n");
      const to = last - (value[last - 1] === "\r" ? 1 : 0);
      if (from && to >= from && value.slice(from, to) === node.value) {
        return marker({ "data-d2-inline": `${a + from}:${a + to}` }, [node]);
      }
    }
    if (
      (node.type === "mdxJsxFlowElement" ||
        (node.type === "mdxJsxTextElement" && node.name === "img")) &&
      matched
    ) {
      const target = diagramForTag(node, imports);
      if (target && ["img", "div"].includes(node.name)) {
        node.attributes.push({
          type: "mdxJsxAttribute",
          name: "data-d2-file",
          value: target,
        });
      } else if (target && node.name !== "source") {
        return marker({ "data-d2-file": target }, [node]);
      }
    }
    if (node.type === "blockquote") quoted = true;
    if (node.type === "list")
      loose = node.spread || node.children.some((child) => child.spread);
    // Tight list paragraphs render directly in <li>. A loose item has its
    // own <p>. Do not make the checkbox, marker or nested list editable.
    let inline = node;
    if (
      !loose &&
      node.type === "listItem" &&
      node.checked == null &&
      node.children.length === 1 &&
      node.children[0].type === "paragraph"
    ) {
      inline = node.children[0];
      a = pos(inline.position.start);
      b = pos(inline.position.end);
    }
    let editable = false;
    if (node.type === "heading" && start.line === end.line) {
      const line = lines[start.line - 1].slice(start.column - 1).replace(/\r$/, "");
      const m = /^(#{1,6}[ \t]+)(.+?)(?:\s+\{#[^}]+\})?(?:\s+#+)?\s*$/.exec(line);
      if (m) {
        a += m[1].length;
        b = a + m[2].length;
        editable = true;
      }
    } else if (inline.type === "paragraph" && matched && !inline.data?.directiveLabel) {
      // A single replacement cannot preserve continuation-line quote markers.
      editable =
        !(quoted || loose) || inline.position.start.line === inline.position.end.line;
    } else if (node.type === "tableCell" && node.children.length && matched) {
      a = pos(node.children[0].position.start);
      b = pos(node.children.at(-1).position.end);
      editable = true;
    }
    if (editable && inline.children.every(safeInline)) {
      node.data ||= {};
      node.data.hProperties ||= {};
      node.data.hProperties["data-d2-text"] = `${a}:${b}`;
      if (node.type === "listItem") return node;
    }
    if (node.children)
      node.children = node.children.map((child) => {
        if (
          node.type === "listItem" &&
          child.type === "paragraph" &&
          (!loose || node.checked != null)
        )
          return child;
        return walk(child, quoted, loose);
      });
    return node;
  }
  const nodes = tree.children.map((node) => walk(node));
  tree.children = blocks
    ? wrapBlocks(nodes, tree.children, raw, processed, pos, marker)
    : nodes;
  tree.children.push(marker({ "data-d2-page": file, "data-d2-version": digest(raw) }));
}

function annotatePage(tree, file, raw, processed) {
  annotate(tree, file, raw, processed, { blocks: true });
}

function remark() {
  return (tree, vfile) => {
    const file = path.relative(process.cwd(), vfile.path).split(path.sep).join("/");
    if (file.startsWith("docs/"))
      annotatePage(tree, file, fs.readFileSync(vfile.path, "utf8"), String(vfile));
  };
}

module.exports = {
  remark,
  annotatePage,
  annotate,
  digest,
  examples,
  resize,
  initialize,
  markdown,
  parse,
  preprocess,
  positions,
  importsOf,
  diagramForTag,
  visit,
};
