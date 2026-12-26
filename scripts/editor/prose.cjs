// The page still belongs to React. Serialize only ordinary inline Markdown,
// never a whole rendered page, an MDX component or its generated controls.
const initial = new WeakMap();
const marks = {
  B: "**",
  STRONG: "**",
  I: "*",
  EM: "*",
  DEL: "~~",
  S: "~~",
  STRIKE: "~~",
};

function hashLink(node) {
  return node.tagName === "A" && node.classList.contains("hash-link");
}

function isCaret(node) {
  return (
    node.tagName === "SPAN" &&
    node.hasAttribute("data-de-caret") &&
    !node.childNodes.length
  );
}

function supports(element) {
  return [...element.children].every((child) => {
    if (hashLink(child) || isCaret(child)) return true;
    if (child.hidden || child.getAttribute("aria-hidden") === "true") return false;
    if (child.tagName === "CODE") return !child.children.length;
    if (child.tagName === "A") {
      return (
        child.hasAttribute("href") && !child.hasAttribute("download") && supports(child)
      );
    }
    return (child.tagName === "BR" || child.tagName in marks) && supports(child);
  });
}

function prepare(element, original) {
  if (!supports(element)) return false;
  const links = new Map();
  const anchors = [...element.querySelectorAll("a")].filter((a) => !hashLink(a));
  // Link examples written as inline code must not become destinations for
  // nearby auto-linked URLs or email addresses.
  if (
    anchors.length &&
    [...element.querySelectorAll("code")].some((code) => code.textContent.includes("]("))
  )
    return false;
  // Docusaurus rewrites ./page.md#part to /tour/page/#part. Recover the
  // original spelling, including optional link titles and balanced URL parens.
  const targets = [
    ...original.matchAll(
      /\]\((<[^>\n]*>|(?:[^\s()\\]|\\.|\([^()\n]*\))*(?:\s+"[^"\n]*")?)\)/g,
    ),
  ];
  if (anchors.length && targets.length && anchors.length !== targets.length) return false;
  for (const [i, anchor] of anchors.entries()) {
    const href = anchor.getAttribute("href");
    const target = targets[i]?.[1];
    if (target == null) {
      // A bare URL or email address becomes a link automatically in GFM.
      const label = anchor.textContent;
      if ((href !== label && href !== "mailto:" + label) || !original.includes(label)) {
        return false;
      }
    }
    if (links.has(href) && links.get(href) !== target) return false;
    links.set(href, target);
  }
  initial.set(element, { links, before: serialize(element, links) });
  return true;
}

// Match only the new input. Leave literal backticks in existing text alone.
function codeSpans(text, from = 0) {
  const spans = [];
  for (const match of text.matchAll(/(?<![\\`])`([^`\r\n]+)`(?!`)/g)) {
    const end = match.index + match[0].length;
    if (end <= from || !match[1].trim()) continue;
    // Markdown trims one space if both ends of a code span are padded.
    const value = match[1].replace(/^ (.*) $/, "$1");
    spans.push({ start: match.index, end, value });
  }
  return spans;
}

function inlineCode(text) {
  if (!text) return "";
  const ticks = "`".repeat(
    1 + Math.max(0, ...(text.match(/`+/g) || []).map((s) => s.length)),
  );
  const pad = /^`|`$|^ .*\S.* $/.test(text) ? " " : "";
  return ticks + pad + text + pad + ticks;
}

function escapeText(text) {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[\\`*~\[\]{}<|]|(?<!\w)_|_(?!\w)|&(?=#?\w+;)/g, "\\$&")
    .replace(/(?<!::):(?=[a-z])/gi, "\\:")
    .replace(/^( *)(?=#{1,6}(?:\s|$)|>|[+-](?:\s|$)|::|---|=)/gm, "$1\\")
    .replace(/^( *\d+)([.)])(?=\s|$)/gm, "$1\\$2")
    .replace(
      /^(import|export)(?=\s)/gm,
      (word) => "&#" + word.charCodeAt(0) + ";" + word.slice(1),
    );
}

function safeDestination(href) {
  if (!href || /[\s\\<>\u0000-\u001f]/.test(href) || href.startsWith("//")) return null;
  if (!/^(https?:\/\/|mailto:)/i.test(href) && /^[^/?#]*[:&]/.test(href)) return null;
  return href.replace(/[()]|&(?=#?\w+;)/g, "\\$&");
}

function serialize(element, links) {
  let result = "";
  const nodes = [...element.childNodes].filter((node) => !isCaret(node));
  let afterParagraph = false;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const tag = node.tagName;
    if ((node.nodeType !== 1 && node.nodeType !== 3) || hashLink(node)) continue;
    if (tag === "DIV" || tag === "P") {
      // Browsers insert an empty div with a placeholder br on Enter. Don't
      // accumulate blank lines when the user presses it twice.
      const value = serialize(node, links);
      if (value) {
        result += (result ? "\n\n" : "") + value;
        afterParagraph = true;
      }
      continue;
    }
    if (afterParagraph) {
      result += "\n\n";
      afterParagraph = false;
    }
    if (node.nodeType === 3) {
      let text = node.data;
      while (nodes[i + 1]?.nodeType === 3) text += nodes[++i].data;
      result += escapeText(text);
    } else if (tag === "BR") {
      // MDX emits a literal newline after <br>. Browser-created breaks
      // don't have one, and a trailing br just holds the caret.
      if (node.nextSibling && !hashLink(node.nextSibling)) {
        result += node.nextSibling.data?.startsWith("\n") ? "  " : "  \n";
      }
    } else if (tag === "CODE") {
      let text = node.textContent;
      while (nodes[i + 1]?.tagName === "CODE") text += nodes[++i].textContent;
      result += inlineCode(text);
    } else {
      let value = serialize(node, links);
      if (tag === "A") {
        const href = node.getAttribute("href");
        const target = links.get(href) ?? safeDestination(href);
        if (
          links.has(href) &&
          links.get(href) == null &&
          (value === href || "mailto:" + value === href)
        ) {
          result += value;
        } else if (value && target) {
          // A literal ! immediately before a link would create an image.
          if (result.endsWith("!")) result = result.slice(0, -1) + "\\!";
          result += "[" + value + "](" + target + ")";
        } else {
          result += value;
        }
      } else if (tag in marks) {
        // A selection extended across an existing mark can leave adjacent
        // <strong> and <b> tags. Four adjacent stars render as literal text.
        const mark = marks[tag];
        while (marks[nodes[i + 1]?.tagName] === mark)
          value += serialize(nodes[++i], links);
        result += value.trim()
          ? value.replace(/^(\s*)([\s\S]*?)(\s*)$/, "$1" + mark + "$2" + mark + "$3")
          : value;
      } else {
        result += value;
      }
    }
  }
  return result;
}

function toMarkdown(element, original) {
  const state = initial.get(element);
  const current = serialize(element, state?.links ?? new Map());
  if (current === state?.before) return original;
  if (element.tagName === "TD" || element.tagName === "TH") {
    // GFM still treats a pipe inside a code span as a cell separator.
    return current
      .replace(/\\*\|/g, (match) => (match.length % 2 ? "\\" + match : match))
      .replace(/\s*\n\s*/g, " ");
  }
  if (/^H[1-6]$/.test(element.tagName)) {
    return current.replace(/\s*\n\s*/g, " ").replace(/(\s)(#+)\s*$/, "$1\\$2");
  }
  return current;
}

module.exports = { supports, prepare, toMarkdown, safeDestination, codeSpans };
