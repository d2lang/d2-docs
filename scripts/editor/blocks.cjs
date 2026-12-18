const { patch, slice, payload } = require("./model.cjs");

// Block IDs from remark are ranges in the unchanged file. A block may contain
// several editable ranges, including D2 fences and text in different tabs.
function sourceFor(doc, block, edits) {
  if (block.diagram) return "{/* d2-editor:" + block.id + " */}";
  if (block.markdown != null) return block.markdown;
  const [from, to] = block.id.split(":").map(Number);
  const inside = {};
  for (const [key, value] of Object.entries(edits)) {
    const [a, b] = key
      .replace(/^inline:/, "")
      .split(":")
      .map(Number);
    if (a >= from && b <= to) inside[a - from + ":" + (b - from)] = value;
  }
  return patch(slice(doc.source, block.id), inside);
}

function activeEdits(initial, blocks, edits) {
  const ids = new Set(blocks.filter((b) => b.markdown == null).map((b) => b.id));
  const removed = initial.filter((b) => !ids.has(b.id));
  const keptFiles = new Set(initial.filter((b) => ids.has(b.id)).flatMap((b) => b.files));
  return Object.fromEntries(
    Object.entries(edits).filter(([key]) => {
      if (key.startsWith("de-")) return ids.has(key);
      if (key.startsWith("static/"))
        return keptFiles.has(key) || !removed.some((b) => b.files?.includes(key));
      const [a, b] = key
        .replace(/^inline:/, "")
        .split(":")
        .map(Number);
      return !removed.some(({ id }) => {
        const [from, to] = id.split(":").map(Number);
        return from <= a && b <= to;
      });
    }),
  );
}

// Whitespace between consecutive originals stays byte-for-byte intact. Preserve
// every non-block region (front matter, imports, comments and link definitions)
// even when the block next to it is removed.
function assemble(doc, initial, blocks, edits) {
  const newline = doc.source.includes("\r\n") ? "\r\n" : "\n";
  const normalize = (s) => s.replace(/\r?\n/g, newline);
  const parts = blocks
    .map((b) => {
      const text = normalize(sourceFor(doc, b, edits));
      return [b, b.tag ? text.trimEnd() : text];
    })
    .filter(([, s]) => s.trim());
  const present = new Set(parts.map(([block]) => block.id));
  const gaps = new Map();
  let first = 0,
    end = 0,
    carry = "",
    prior;
  for (const { id } of initial) {
    const [a, b] = id.split(":").map(Number);
    if (a < end || b < a || b > doc.source.length)
      throw new Error("Page changed. Reload before editing.");
    if (!prior) first = a;
    else {
      const gap = doc.source.slice(end, a);
      if (gap.trim()) carry += gap;
      if (present.has(id)) {
        gaps.set(id, { prior, space: gap, extra: carry });
        carry = "";
      }
    }
    prior = id;
    end = b;
  }
  if (!initial.length)
    return (
      doc.source +
      (parts.length
        ? newline.repeat(2) + parts.map(([, s]) => s).join(newline.repeat(2)) + newline
        : "")
    );
  let result = doc.source.slice(0, first);
  let previous;
  for (const [block, source] of parts) {
    const gap = gaps.get(block.id);
    if (gap?.extra) result += gap.extra;
    else if (previous) result += gap?.prior === previous ? gap.space : newline.repeat(2);
    result += source;
    previous = block.id;
  }
  return result + carry + doc.source.slice(end);
}

function blockPayload(doc, initial, blocks, edits) {
  const active = activeEdits(initial, blocks, edits);
  const result = payload(
    doc,
    Object.fromEntries(Object.entries(active).filter(([id]) => !id.startsWith("de-"))),
  );
  if (!initial.length) {
    if (blocks.length)
      result.source = assemble(
        { ...doc, source: result.source },
        initial,
        blocks,
        active,
      );
  }
  if (initial.length)
    for (const key of Object.keys(active)) {
      if (key.startsWith("static/") || key.startsWith("de-")) continue;
      const [a, b] = key
        .replace(/^inline:/, "")
        .split(":")
        .map(Number);
      if (
        !initial.some(({ id }) => {
          const [from, to] = id.split(":").map(Number);
          return a >= from && b <= to;
        })
      )
        throw new Error("An edit spans multiple blocks. Reload before editing.");
    }
  if (initial.length) result.source = assemble(doc, initial, blocks, active);
  result.newDiagrams = blocks
    .filter((b) => b.diagram)
    .map(({ id, diagram }) => ({
      id,
      alt: diagram.alt,
      source: active[id] ?? diagram.source,
    }));
  return result;
}

function move(blocks, id, index) {
  const moving = blocks.find((b) => b.id === id);
  if (!moving || moving.kind === "title") return blocks;
  const result = blocks.filter((b) => b !== moving);
  result.splice(Math.max(result[0]?.kind === "title" ? 1 : 0, index), 0, moving);
  return result.every((b, i) => b === blocks[i]) ? blocks : result;
}

function fence(source, language) {
  const ticks = "`".repeat(
    Math.max(3, ...Array.from(source.matchAll(/`+/g), (match) => match[0].length + 1)),
  );
  return ticks + language + "\n" + source + "\n" + ticks;
}

module.exports = { blockPayload, activeEdits, sourceFor, move, fence };
