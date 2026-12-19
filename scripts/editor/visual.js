import { prepare, toMarkdown, safeDestination, codeSpans } from "./prose.cjs";
import { slice } from "./model.cjs";

export const diagramSelector = "[data-d2-file],[data-d2-inline]";
const textSelector = "[data-d2-text],[data-de-field]";
export const keyOf = (el) => el.dataset.d2File || "inline:" + el.dataset.d2Inline;

function insertCode(field, input) {
  if (!input?.includes("`")) return false;
  const selection = getSelection();
  if (!selection?.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const node = range.startContainer;
  const el = node.nodeType === 3 ? node.parentElement : node;
  if (!field.contains(range.commonAncestorContainer) || el.closest("code")) return false;

  // A typed closing backtick can finish a span in this text node. A pasted
  // sentence is self-contained and must never consume neighboring markup.
  const before =
    input === "`" && range.collapsed && node.nodeType === 3
      ? node.data.slice(0, range.startOffset)
      : "";
  const text = before + input;
  const spans = codeSpans(text, before.length);
  if (!spans.length) return false;

  // Use a native edit for undo/redo. Only our own elements are markup, even
  // if the pasted text contains an HTML tag or an MDX expression.
  const holder = document.createElement("div");
  function plain(chunk) {
    for (const [i, line] of chunk.split(/\r?\n/).entries()) {
      if (i) holder.append(document.createElement("br"));
      holder.append(line);
    }
  }
  let pos = Math.min(before.length, spans[0].start);
  for (const { start, end, value } of spans) {
    plain(text.slice(pos, start));
    const code = document.createElement("code");
    code.textContent = value.replace(/\u00a0/g, " ");
    holder.append(code);
    pos = end;
  }
  if (pos < text.length) plain(text.slice(pos));
  else {
    const caret = document.createElement("span");
    caret.dataset.deCaret = "";
    holder.append(caret);
  }
  if (before) range.setStart(node, spans[0].start);
  if (document.execCommand("insertHTML", false, holder.innerHTML)) return true;
  if (before) range.collapse(false);
  return false;
}

export function format(command) {
  const selection = getSelection();
  if (
    !selection.rangeCount ||
    !(
      selection.anchorNode?.nodeType === 1
        ? selection.anchorNode
        : selection.anchorNode?.parentElement
    )?.closest(textSelector)
  )
    return;
  const range = selection.getRangeAt(0);
  const element =
    range.startContainer.nodeType === 1
      ? range.startContainer
      : range.startContainer.parentElement;
  if (command === "link") {
    const link = element.closest("a");
    if (!link && range.collapsed) return;
    const url = window.prompt(
      "Link destination",
      link?.getAttribute("href") || "https://"
    );
    if (url == null) return;
    if (url && !safeDestination(url)) {
      window.alert("Enter a web address, email link, relative path or #section.");
      return;
    }
    if (link) range.selectNodeContents(link);
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand(url ? "createLink" : "unlink", false, url);
  } else if (command === "code") {
    const existing = element.closest("code");
    if (!existing && range.collapsed) return;
    if (existing) range.selectNode(existing);
    const tag = document.createElement(existing ? "span" : "code");
    tag.textContent = range.toString();
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand("insertHTML", false, tag.outerHTML);
  } else document.execCommand(command);
}

// Keep React's MDX nodes mounted (tabs, dialogs and copy controls have state).
// Only the editor's additions are removed on navigation.
export function bindArticle(article, doc, actions) {
  const rich = new Map(),
    diagrams = new Map(),
    snapshots = new Map();
  let editing = true;
  const abort = new AbortController();
  const on = (type, fn) =>
    article.addEventListener(type, fn, { capture: true, signal: abort.signal });

  function attach() {
    for (const el of article.querySelectorAll("[data-d2-text]")) {
      if (rich.has(el)) continue;
      if (el.closest('[data-de-kind="notice"]')) continue;
      const key = el.dataset.d2Text;
      const original = slice(doc.source, key);
      if (!prepare(el, original)) continue;
      rich.set(el, original);
      el.contentEditable = String(editing);
      if (snapshots.has(key))
        el.replaceChildren(...snapshots.get(key).map((node) => node.cloneNode(true)));
    }
    for (const el of article.querySelectorAll(diagramSelector)) {
      if (diagrams.has(el)) continue;
      const key = keyOf(el);
      if (!actions.supported(key)) continue;
      const previous = el.previousElementSibling;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "de-edit";
      button.textContent = "Edit D2";
      button.title = key.split("/").pop();
      button.onclick = (event) => {
        event.preventDefault();
        actions.open(key);
      };
      // A real button makes the editor keyboard accessible as well.
      if (!previous?.matches(diagramSelector) || keyOf(previous) !== key)
        el.before(button);
      diagrams.set(el, { key, button });
      actions.replay(el, key);
    }
    for (const [el, { button }] of diagrams)
      if (!article.contains(el)) {
        button.remove();
        diagrams.delete(el);
      }
    for (const el of rich.keys()) if (!article.contains(el)) rich.delete(el);
  }
  const observer = new MutationObserver(attach);
  observer.observe(article, { childList: true, subtree: true });
  attach();
  on("click", (event) => {
    if (!editing) return;
    const target = event.target;
    const block = target.closest(diagramSelector);
    if (
      diagrams.has(block) &&
      !target.closest("dialog, a, label, input, .Copy, .ExpandToggle")
    ) {
      event.preventDefault();
      event.stopPropagation();
      actions.open(keyOf(block));
    } else if (target.closest("a") && target.closest(textSelector)?.isContentEditable) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
  on("change", (e) => {
    const block = e.target.closest(diagramSelector);
    if (diagrams.has(block)) actions.replay(block, keyOf(block));
  });
  const isProse = (el) =>
    editing && el.isContentEditable && (rich.has(el) || el.matches("[data-de-field]"));
  on("beforeinput", (e) => {
    if (
      e.inputType === "insertText" &&
      e.cancelable &&
      !e.isComposing &&
      isProse(e.target) &&
      insertCode(e.target, e.data)
    )
      e.preventDefault();
  });
  on("paste", (e) => {
    if (!isProse(e.target)) return;
    e.preventDefault();
    let text = e.clipboardData.getData("text/plain");
    if (e.target.closest("li,blockquote,[data-de-field]"))
      text = text.replace(/\r?\n/g, " ");
    if (!insertCode(e.target, text)) document.execCommand("insertText", false, text);
  });
  on("drop", (e) => {
    if (e.target.closest(textSelector)) e.preventDefault();
  });
  on("keydown", (e) => {
    if (e.defaultPrevented || e.key !== "Enter" || !rich.has(e.target)) return;
    if (!e.target.matches("p") || e.target.closest("blockquote,li")) {
      e.preventDefault();
      e.target.blur();
    }
  });
  on("input", (e) => {
    const el = e.target;
    if (!isProse(el)) return;
    // Browsers keep typing inside a trailing </code>. An empty, non-editable
    // boundary gives the caret a plain-text position without invisible text.
    const end = el.querySelector("[data-de-caret]:not([contenteditable])");
    if (end) {
      end.contentEditable = "false";
      const range = document.createRange();
      range.setStartAfter(end);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (!rich.has(el)) return;
    const key = el.dataset.d2Text;
    const original = rich.get(el);
    let next = toMarkdown(el, original);
    if (el.matches("li") && next !== original) {
      const from = Number(key.split(":")[0]);
      const indent = from - doc.source.lastIndexOf("\n", from - 1) - 1;
      next = next.replace(/\n[ \t]*/g, "\n" + " ".repeat(indent));
    }
    snapshots.set(
      key,
      Array.from(el.childNodes, (node) => node.cloneNode(true))
    );
    actions.change(key, next, original);
  });
  return {
    editing(value) {
      if (editing === value) return;
      editing = value;
      for (const el of rich.keys()) el.contentEditable = String(editing);
    },
    close() {
      observer.disconnect();
      abort.abort();
      for (const el of rich.keys()) el.removeAttribute("contenteditable");
      for (const { button } of diagrams.values()) button.remove();
    },
  };
}

// Keep the checked-in rendition until there is an edit. Undo should bring
// back the site's exact image, highlighting, links and native controls.
const restore = new WeakMap();
export function display(el, preview) {
  restore.get(el)?.();
  restore.delete(el);
  if (!preview) return;
  const undo = [];
  const set = (element, name, value) => {
    const before = element.getAttribute(name);
    undo.push(() =>
      before == null ? element.removeAttribute(name) : element.setAttribute(name, before)
    );
    element.setAttribute(name, value);
  };
  restore.set(el, () => undo.forEach((fn) => fn()));
  for (const a of el.querySelectorAll("a[download]")) {
    set(
      a,
      "href",
      a.download.endsWith(".d2")
        ? "data:text/plain;charset=utf-8," + encodeURIComponent(preview.source)
        : preview.url
    );
  }
  // Never insert unsaved SVG markup into the page.
  const images = el.matches("img") ? [el] : el.querySelectorAll('img[src*="/img/"]');
  for (const image of images) {
    set(image, "data-de-preview", "1");
    set(image, "src", preview.url);
    set(image, "width", preview.width);
    set(image, "height", preview.height);
    set(image, "style", image.style.cssText + ";height:auto");
  }
  if (!images.length && (el.matches(".embedSVG") || el.dataset.d2Inline)) {
    const replacement = document.createElement("img");
    replacement.className = "de-preview";
    replacement.alt = "Current D2 preview";
    replacement.src = preview.url;
    el.append(replacement);
    undo.push(() => replacement.remove());
    if (el.matches(".embedSVG"))
      set(el, "style", el.style.cssText + ";max-width:" + preview.width + "px");
  }
  for (const pre of el.querySelectorAll(".CodeBlock pre")) {
    const draft = document.createElement("pre");
    draft.className = "de-draft";
    pre.after(draft);
    undo.push(() => draft.remove());
    set(pre, "hidden", "");
    const toggle = el.querySelector("label input[type=checkbox]");
    draft.textContent =
      toggle && !toggle.checked
        ? preview.source.split("\n# Appearance\n")[0].trimEnd()
        : preview.source;
  }
}
