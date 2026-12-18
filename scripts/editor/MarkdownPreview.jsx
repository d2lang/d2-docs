import React from "react";
import Admonition from "@theme/Admonition";

// Only the server's small vocabulary of Markdown elements is used here.
// No MDX imports, expressions, URLs or event handlers from a draft run.
export default function MarkdownPreview({ tree, doc, edits, previews }) {
  function show(node, key) {
    if (typeof node === "string") return node;
    const { tag, children, file } = node;
    if (file) {
      const item = doc.diagrams.find((d) => d.file === file);
      if (!item) return <code key={key}>{file}</code>;
      if (tag === "CodeBlock") return <pre key={key}>{edits[file] ?? item.source}</pre>;
      return (
        <img key={key} src={previews.get(file)?.url || item.output.slice(6)} alt={file} />
      );
    }
    if (tag === "alert")
      return (
        <Admonition type={node.type} title={node.title || undefined} key={key}>
          {children.map(show)}
        </Admonition>
      );
    if (tag === "br" || tag === "hr") return React.createElement(tag, { key });
    return React.createElement(tag, { key }, children.map(show));
  }
  return <div className="markdown de-md-preview">{tree.map(show)}</div>;
}
