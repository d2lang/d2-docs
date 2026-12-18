import { prepare, toMarkdown, safeDestination } from "./prose.cjs";
import { slice } from "./model.cjs";

export const diagramSelector = "[data-d2-file],[data-d2-inline]";
const textSelector = "[data-d2-text],[data-de-field]";
export const keyOf = (el) => el.dataset.d2File || "inline:" + el.dataset.d2Inline;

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
  on("paste", (e) => {
    if (!rich.has(e.target)) return;
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand(
      "insertText",
      false,
      e.target.closest("li,blockquote") ? text.replace(/\r?\n/g, " ") : text
    );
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
