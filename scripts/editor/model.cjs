// All ranges refer to the same immutable document. Apply the edits from the
// end so text changes don't move the ranges of later diagrams or headings.
function slice(source, key) {
  const [from, to] = key.split(":").map(Number);
  return source.slice(from, to);
}
function patch(source, edits) {
  let end = source.length;
  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  for (const [key, value] of Object.entries(edits).sort(
    ([a], [b]) => parseInt(b) - parseInt(a),
  )) {
    const [from, to] = key.split(":").map(Number);
    if (!(0 <= from && from <= to && to <= end))
      throw new Error("Overlapping edits. Reload the page.");
    source = source.slice(0, from) + value.replace(/\r?\n/g, newline) + source.slice(to);
    end = from;
  }
  return source;
}
function payload(doc, edits) {
  const replacements = {},
    diagrams = [],
    inline = [];
  for (const [key, source] of Object.entries(edits)) {
    if (key.startsWith("static/")) {
      const original = doc.diagrams.find((d) => d.file === key);
      if (!original) throw new Error("The diagram is no longer on this page.");
      const text =
        original.source.endsWith("\n") && !source.endsWith("\n") ? source + "\n" : source;
      diagrams.push({
        file: key,
        source: original.source.includes("\r\n") ? text.replace(/\r?\n/g, "\r\n") : text,
        version: original.version,
      });
    } else {
      const range = key.replace(/^inline:/, "");
      replacements[range] = source;
      if (range !== key) inline.push(source);
    }
  }
  return {
    page: doc.page,
    version: doc.version,
    source: patch(doc.source, replacements),
    diagrams,
    inline,
  };
}
module.exports = { slice, patch, payload };
