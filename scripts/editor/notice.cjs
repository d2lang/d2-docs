// These helpers receive a single block already identified by remark. Keep the
// original fence and spelling around any part the author did not change.
const noticeTypes = ["note", "tip", "info", "warning", "danger", "caution"];
const supportedNoticeTypes = [...noticeTypes, "secondary", "success", "important"];

function parts(raw) {
  const open = /^( {0,3})(:{3,})([a-z]+)([^\r\n]*)(\r?\n)/.exec(raw);
  const close = /\n( {0,3})(:{3,})([ \t]*(?:\r?\n)?)$/.exec(raw);
  if (!open || !close) return null;
  const [firstLine, indent, fence, type, heading, newline] = open;
  const [, endIndent, endFence, suffix] = close;
  if (!supportedNoticeTypes.includes(type) || endFence.length < fence.length) return null;

  // Docusaurus accepts both :::info Title and :::info[Title]. Leave unusual
  // directives with title attributes to the full Markdown editor.
  const label = /^(?:\[(.*)\])?(\{[^{}]*\})?[ \t]*$/.exec(heading);
  if ((!label && !heading.startsWith(" ")) || /\btitle\s*=/.test(label?.[2] ?? ""))
    return null;
  const content = raw.slice(firstLine.length, close.index + 1);
  return {
    indent,
    fence,
    heading,
    newline,
    endIndent,
    endFence,
    suffix,
    content,
    attributes: label?.[2] ?? "",
    value: {
      type,
      title: label ? (label[1] ?? "") : heading.trimStart(),
      body: content.replace(/\r?\n$/, ""),
    },
  };
}

function parseNotice(raw) {
  return parts(raw)?.value ?? null;
}

// Keep Markdown links and escaped brackets intact. An unmatched bracket
// would turn the entire admonition into ordinary text.
function safeLabel(title) {
  const chars = title.replace(/[\r\n]+/g, " ").split("");
  const stack = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === "\\") {
      if (++i === chars.length) chars.push("\\");
    } else if (chars[i] === "[") stack.push(i);
    else if (chars[i] === "]" && stack.pop() == null) chars[i] = "\\]";
  }
  for (const i of stack) chars[i] = "\\[";
  return chars.join("");
}

function serializeNotice({ type = "note", title = "", body = "" }, originalRaw = "") {
  if (!supportedNoticeTypes.includes(type)) throw new Error("Unknown notice type");
  const original = parts(originalRaw);
  const { value, attributes = "", newline = "\n" } = original ?? {};
  const heading =
    value?.title === title
      ? original.heading
      : (title ? "[" + safeLabel(title) + "]" : "") + attributes;
  const content =
    value?.body === body
      ? original.content
      : body
        ? body.replace(/\r?\n/g, newline) + newline
        : "";

  // A standalone line of colons ends the directive even inside a code fence.
  let width = original?.fence.length ?? 3;
  for (const match of content.matchAll(/^ {0,3}(:{3,})[ \t]*$/gm)) {
    width = Math.max(width, match[1].length + 1);
  }
  const start = (original?.indent ?? "") + ":".repeat(width);
  const end =
    (original?.endIndent ?? "") +
    ":".repeat(Math.max(width, original?.endFence.length ?? 0));
  return start + type + heading + newline + content + end + (original?.suffix ?? "");
}

module.exports = { parseNotice, serializeNotice, noticeTypes, supportedNoticeTypes };
