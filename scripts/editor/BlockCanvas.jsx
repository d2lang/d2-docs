import React, { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { sourceFor, move } from "./blocks.cjs";
import { prepare, toMarkdown } from "./prose.cjs";
import { BlockMenu, names, types } from "./BlockMenu";
import BlockDialog from "./BlockDialog";
import MarkdownPreview from "./MarkdownPreview";
import { diagramSelector, keyOf } from "./visual";
import "./blocks.scss";

const rowSelector = "[data-de-block]";
export function readBlocks(article) {
  return Array.from(article.querySelectorAll(":scope > " + rowSelector), (el) => ({
    id: el.dataset.deBlock,
    kind: el.dataset.deKind,
    files: Array.from(el.querySelectorAll("[data-d2-file]"), (n) => n.dataset.d2File),
    el,
  }));
}
const draftID = () => "de-" + crypto.randomUUID();
const copies = (element) => Array.from(element.childNodes, (n) => n.cloneNode(true));
const formats = {
  paragraph: ["p", ""],
  heading: ["h2", "## "],
  subheading: ["h3", "### "],
  quote: ["blockquote", "> "],
};

function richDraft(type, nodes = [], body = "") {
  const [tag, prefix] = formats[type];
  return {
    kind: type === "subheading" ? "heading" : type,
    tag,
    prefix,
    nodes,
    markdown: body ? prefix + body : "",
  };
}

function Inline({ block, edit, onChange }) {
  const node = useRef(null),
    initial = useRef("");
  useLayoutEffect(() => {
    const el = node.current;
    el.replaceChildren(...block.nodes.map((n) => n.cloneNode(true)));
    initial.current = block.markdown.slice(block.prefix.length);
    prepare(el, initial.current);
  }, [block.tag, block.seed]);
  const Tag = block.tag;
  return (
    <Tag
      ref={node}
      data-de-field=""
      contentEditable={edit}
      role="textbox"
      aria-label={names[block.kind]}
      data-placeholder={
        block.kind === "paragraph"
          ? "Type something or press / for blocks"
          : names[block.kind]
      }
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand(
          "insertText",
          false,
          e.clipboardData.getData("text/plain").replace(/\r?\n/g, " ")
        );
      }}
      onDrop={(e) => e.preventDefault()}
      onInput={(e) => {
        const body = toMarkdown(e.currentTarget, initial.current);
        onChange({
          ...block,
          nodes: copies(e.currentTarget),
          markdown: body ? block.prefix + body : "",
        });
      }}
    />
  );
}

function Draft({ block, editor, edit, onChange, editBlock }) {
  if (block.tag) return <Inline block={block} edit={edit} onChange={onChange} />;
  if (block.diagram) {
    const preview = editor.previews.get(block.id);
    return (
      <div className="de-new-d2" onClick={() => edit && editor.openDiagram(block.id)}>
        {edit && (
          <button type="button" className="de-edit">
            Edit D2
          </button>
        )}
        <pre>{editor.edits[block.id] ?? block.diagram.source}</pre>
        {preview && (
          <img
            src={preview.url}
            width={preview.width}
            height={preview.height}
            alt={block.diagram.alt || "D2 diagram preview"}
          />
        )}
      </div>
    );
  }
  if (block.kind === "divider") return <hr />;
  return (
    <div onClick={() => edit && editBlock(block)} className="de-draft-block">
      {block.image ? (
        <img src={block.image.url} alt={block.image.alt} />
      ) : (
        <MarkdownPreview tree={block.tree || []} {...editor.previewProps()} />
      )}
    </div>
  );
}

export default class BlockCanvas extends React.Component {
  state = {};
  undo = [];
  redo = [];
  elements = new Map();
  abort = new AbortController();
  get editor() {
    return this.props.editor;
  }
  get rows() {
    return this.editor.blocks;
  }
  get editing() {
    return this.editor.state.mode === "Edit" && !this.editor.state.saving;
  }
  source(block) {
    return sourceFor(this.editor.doc, block, this.editor.edits);
  }

  componentDidMount() {
    const { article } = this.editor;
    const options = { capture: true, signal: this.abort.signal };
    article.addEventListener(
      "click",
      (e) => {
        if (
          !this.editing ||
          e.target.closest(".de-tools, a, button, input, label," + diagramSelector)
        )
          return;
        const row = this.at(e.target);
        if (row?.kind === "notice" && row.markdown == null) {
          e.stopPropagation();
          e.preventDefault();
          this.edit(row);
        }
      },
      options
    );
    document.addEventListener("keydown", (e) => this.keys(e), options);
    article.addEventListener("dragover", (e) => this.drag(e), options);
    article.addEventListener("drop", (e) => this.drop(e), options);
    article.addEventListener(
      "focusin",
      (e) => {
        const block = this.at(e.target);
        if (block) this.focused = block.id;
      },
      options
    );
    this.layout();
  }
  componentDidUpdate() {
    if (!this.editing && this.state.menu) this.setState({ menu: null });
    this.layout();
  }
  componentWillUnmount() {
    this.abort.abort();
    for (const [id, el] of this.elements) {
      if (id.startsWith("de-")) el.remove();
      else {
        el.hidden = false;
        el.classList.remove("de-replaced");
      }
    }
  }
  at(target) {
    const id = target.closest(rowSelector)?.dataset.deBlock;
    return this.rows.find((row) => row.id === id);
  }
  // Reorder only complete top-level wrappers. MDX children (especially
  // tabs, code controls and inline SVGs) retain their React state.
  layout() {
    const active = new Set(this.rows.map((b) => b.id));
    for (const [id, el] of this.elements) el.hidden = !active.has(id);
    let previous;
    for (const row of this.rows) {
      const el = this.elements.get(row.id);
      el.dataset.deKind = row.kind;
      el.classList.toggle("de-replaced", row.markdown != null || !!row.diagram);
      let next = previous
        ? previous.nextElementSibling
        : this.editor.article.querySelector(":scope > " + rowSelector);
      while (next?.hidden) next = next.nextElementSibling;
      if (next !== el)
        this.editor.article.insertBefore(el, next || this.editor.props.stamp);
      previous = el;
    }
  }
  focus(row, caret = false) {
    const el = this.elements.get(row?.id);
    if (!el) return;
    el.scrollIntoView({ block: "nearest" });
    const target =
      el.querySelector(".de-insert [contenteditable=true]") ||
      el.querySelector("[contenteditable=true]");
    if (target && caret) {
      target.focus({ preventScroll: true });
      const r = document.createRange();
      r.selectNodeContents(target);
      r.collapse(false);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
    }
  }
  commit(rows, focus, caret = false) {
    if (rows === this.rows) return;
    this.undo.push(this.rows);
    if (this.undo.length > 100) this.undo.shift();
    this.redo = [];
    this.apply(rows, focus, caret);
  }
  apply(rows, focus, caret) {
    this.editor.blocks = rows;
    this.setState({ dialog: null, menu: null });
    const selected = this.editor.state.selected;
    this.editor.setState(
      {
        error: "",
        selected: selected && this.editor.liveKey(selected) ? selected : null,
      },
      () => {
        if (focus) this.focus(focus, caret);
      }
    );
  }
  travel(back) {
    const from = back ? this.undo : this.redo;
    if (!from.length) return;
    (back ? this.redo : this.undo).push(this.rows);
    const rows = from.pop();
    this.apply(
      rows,
      rows.find((r, i) => r !== this.rows[i])
    );
  }
  update(row) {
    this.editor.blocks = this.rows.map((r) => (r.id === row.id ? row : r));
    this.redo = [];
    this.editor.setState({ error: "" });
  }
  place(data, index, replace, caret = false) {
    const draft = { id: data.diagram ? draftID() : replace?.id || draftID(), ...data };
    if (draft.tag) draft.seed = draftID();
    const rows = this.rows.slice();
    rows.splice(index, replace ? 1 : 0, draft);
    this.commit(rows, draft, caret);
    if (draft.diagram) this.editor.openDiagram(draft.id);
  }
  remove(row, focus = false) {
    const index = this.rows.indexOf(row);
    this.commit(
      this.rows.filter((r) => r.id !== row.id),
      focus ? this.rows[index - 1] : null,
      focus
    );
  }
  keys(e) {
    if (
      !this.editing ||
      this.state.dialog ||
      this.state.menu ||
      e.isComposing ||
      e.target.closest(".cm-editor,input,textarea,select")
    )
      return;
    const row = this.at(e.target);
    const field = e.target.closest("[contenteditable=true]");
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z" && (!field || !field.textContent)) {
      if ((e.shiftKey ? this.redo : this.undo).length) {
        e.preventDefault();
        this.travel(!e.shiftKey);
      }
      return;
    }
    if (!row || !field) return;
    if (mod && e.key.toLowerCase() === "d" && row.kind !== "title") {
      e.preventDefault();
      this.duplicate(row, this.rows.indexOf(row));
      return;
    }
    const index = this.rows.indexOf(row);
    if (mod && e.shiftKey && ["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      this.commit(
        move(this.rows, row.id, index + (e.key === "ArrowUp" ? -1 : 1)),
        row,
        true
      );
      return;
    }
    if (mod && e.key === "/") {
      e.preventDefault();
      this.menu(field, "insert", index + 1);
      return;
    }
    if (!["paragraph", "heading", "quote", "title"].includes(row.kind)) return;
    const empty = !field.textContent.trim();
    if (empty && row.kind !== "title" && e.key === "Backspace" && index > 0) {
      e.preventDefault();
      this.remove(row, true);
      return;
    }
    const selection = getSelection();
    if (!selection.rangeCount || !selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const before = range.cloneRange(),
      after = range.cloneRange();
    before.setStart(field, 0);
    after.setEnd(field, field.childNodes.length);
    if (e.key === "/" && !mod && !before.toString().trim()) {
      e.preventDefault();
      this.menu(
        field,
        "insert",
        empty && row.kind !== "title" ? index : index + 1,
        empty && row.kind !== "title" ? row : null
      );
      return;
    }
    if (row.kind === "paragraph" && !after.toString() && !mod && !e.altKey) {
      const shortcut = new Map([
        ["##", "heading"],
        ["###", "subheading"],
        [">", "quote"],
      ]).get(field.textContent);
      if (e.key === " " && shortcut) {
        e.preventDefault();
        this.place(richDraft(shortcut), index, row, true);
        return;
      }
      if (e.key === "Enter" && field.textContent === "---") {
        e.preventDefault();
        const rows = this.rows.slice(),
          text = { id: draftID(), ...richDraft("paragraph") };
        rows.splice(index, 1, { id: row.id, kind: "divider", markdown: "---" }, text);
        this.commit(rows, text, true);
        return;
      }
    }
    if (e.key !== "Enter" || e.shiftKey || e.altKey || mod) return;
    e.preventDefault();
    if (
      !after
        .toString()
        .replace(/\u200b/g, "")
        .trim() ||
      row.kind !== "paragraph"
    ) {
      this.place(richDraft("paragraph"), index + 1, null, true);
    } else if (!before.toString()) {
      this.place(richDraft("paragraph"), index, null, true);
    } else {
      const split = (r) => {
        const tmp = field.cloneNode(true);
        prepare(tmp, this.source(row));
        tmp.replaceChildren(r.cloneContents());
        return {
          id: draftID(),
          ...richDraft("paragraph", copies(tmp), toMarkdown(tmp, "")),
        };
      };
      const left = split(before),
        right = split(after);
      const rows = this.rows.slice();
      rows.splice(index, 1, left, right);
      this.commit(rows, right);
      requestAnimationFrame(() => {
        const target = this.elements.get(right.id)?.querySelector("[data-de-field]");
        if (target) {
          target.focus();
          getSelection().collapse(target, 0);
        }
      });
    }
  }

  drag(e) {
    if (!this.dragging) return;
    const row = this.at(e.target);
    if (!row || row.kind === "title") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const el = this.elements.get(row.id),
      box = el.getBoundingClientRect();
    const side = e.clientY < box.top + box.height / 2 ? "before" : "after";
    if (this.indicator !== el) this.clearIndicator();
    el.dataset.drop = side;
    this.indicator = el;
  }
  clearIndicator() {
    if (this.indicator) delete this.indicator.dataset.drop;
    this.indicator = null;
  }
  drop(e) {
    if (!this.dragging || !this.indicator) return;
    e.preventDefault();
    e.stopPropagation();
    const row = this.at(this.indicator);
    let index =
      this.rows.indexOf(row) + (this.indicator.dataset.drop === "after" ? 1 : 0);
    if (this.rows.indexOf(this.dragging) < index) index--;
    this.commit(move(this.rows, this.dragging.id, index), this.dragging);
    this.clearIndicator();
    this.dragging = null;
  }
  menu(target, mode, index, row) {
    this.setState({
      menu: {
        ...target.getBoundingClientRect().toJSON(),
        target,
        mode,
        index,
        row,
        title: mode === "actions" ? names[row.kind] : "Insert block",
      },
    });
  }
  edit(row) {
    this.setState({ menu: null });
    const index = this.rows.indexOf(row);
    if (row.kind === "d2") {
      const node = this.elements.get(row.id).querySelector(diagramSelector);
      if (row.diagram || node) {
        this.editor.openDiagram(row.diagram ? row.id : keyOf(node));
        return;
      }
    }
    if (row.kind === "title" || this.convertible(row)) {
      this.focus(row, true);
      return;
    }
    this.setState({
      dialog: { kind: row.kind, source: this.source(row), index, row, editing: true },
    });
  }
  asText(row, kind) {
    const tmp = this.elements
      .get(row.id)
      .querySelector(row.tag ? "[data-de-field]" : "[data-d2-text]")
      ?.cloneNode(true);
    if (!tmp) return null;
    tmp.querySelector(".hash-link")?.remove();
    const body = this.source(row)
      .replace(/^#{1,6}\s+|^>\s?/, "")
      .replace(/\s+\{#[^}]+\}$/, "");
    return richDraft(kind, copies(tmp), body);
  }
  async duplicate(row, index) {
    const raw = this.source(row);
    if (row.kind === "d2") {
      const node = this.elements.get(row.id).querySelector(diagramSelector);
      const key = row.diagram ? row.id : node && keyOf(node);
      if (key)
        return this.place(
          {
            kind: "d2",
            diagram: {
              source: this.editor.edits[key] ?? this.editor.original(key),
              alt:
                row.diagram?.alt ||
                this.elements.get(row.id).querySelector("img")?.alt ||
                this.elements
                  .get(row.id)
                  .querySelector("[role=img]")
                  ?.getAttribute("aria-label") ||
                "",
            },
          },
          index + 1
        );
    }
    if (this.convertible(row)) {
      const kind = row.tag === "h3" || raw.startsWith("### ") ? "subheading" : row.kind;
      return this.place(this.asText(row, kind), index + 1, null, true);
    }
    if (row.kind === "component" || (row.kind === "image" && !row.image)) {
      this.setState({ dialog: { kind: row.kind, source: raw, index: index + 1 } });
      return;
    }
    try {
      const tree = await this.props.request(
        "markdown",
        { source: raw, page: this.editor.doc.page },
        this.abort.signal
      );
      const current = this.rows.indexOf(row);
      if (current >= 0 && this.editing)
        this.place(
          { kind: row.kind, markdown: raw, tree, image: row.image },
          current + 1
        );
    } catch (error) {
      if (!this.abort.signal.aborted) this.editor.setState({ error: error.message });
    }
  }
  convertible(row) {
    return (
      ["paragraph", "quote", "heading"].includes(row.kind) &&
      (row.tag ||
        this.elements
          .get(row.id)
          ?.querySelector(
            ":scope > :is(p,h2,h3)[data-d2-text],:scope > blockquote > p[data-d2-text]"
          ))
    );
  }
  pick(action, query) {
    const { menu } = this.state;
    const { mode, row, index, target } = menu;
    this.setState({ menu: null });
    if (mode === "actions") {
      switch (action) {
        case "above":
          return this.menu(target, "insert", index);
        case "below":
          return this.menu(target, "insert", index + 1);
        case "up":
        case "down":
          return this.commit(
            move(this.rows, row.id, index + (action === "up" ? -1 : 1)),
            row
          );
        case "turn":
          return this.menu(target, "turn", index, row);
        case "edit":
          return this.edit(row);
        case "source":
          return this.setState({
            dialog: {
              kind: "markdown",
              source: this.source(row),
              index,
              row,
              editing: true,
            },
          });
        case "duplicate":
          return this.duplicate(row, index);
        case "delete":
          return this.remove(row);
      }
    }
    if (action in formats)
      return this.place(
        mode === "turn" ? this.asText(row, action) : richDraft(action),
        index,
        row,
        true
      );
    if (action === "divider")
      return this.place({ kind: "divider", markdown: "---" }, index, row);
    if (action === "d2")
      return this.place(
        { kind: "d2", diagram: { source: "Client -> API -> Database\n", alt: "" } },
        index,
        row
      );
    this.setState({
      dialog: { kind: action, index, row, source: "", suggestion: query },
    });
  }
  choices({ mode, row, index }) {
    if (mode === "insert") return types;
    if (mode === "turn") return types.filter(([type]) => type in formats);
    const options = [];
    if (row.kind !== "divider")
      options.push(["edit", "Edit " + names[row.kind].toLowerCase(), "✎"]);
    if (row.kind !== "d2" && row.kind !== "divider")
      options.push(["source", "Edit Markdown", "M"]);
    if (this.convertible(row)) options.push(["turn", "Turn into", "T"]);
    if (row.kind !== "title") {
      options.push(
        ["above", "Insert above", "+"],
        ["below", "Insert below", "+"],
        ["duplicate", "Duplicate", "⧉"]
      );
      if (index > 0 && this.rows[index - 1].kind !== "title")
        options.push(["up", "Move up", "↑"]);
      if (index < this.rows.length - 1) options.push(["down", "Move down", "↓"]);
      options.push(["delete", "Delete", "×"]);
    }
    return options;
  }
  render() {
    const { menu, dialog } = this.state;
    const editor = this.editor,
      edit = this.editing;
    const end = (e) => this.menu(e.currentTarget, "insert", this.rows.length);
    return (
      <>
        {edit && (
          <div className="de-block-controls">
            <button
              title="Undo block change"
              aria-label="Undo block change"
              disabled={!this.undo.length}
              onClick={() => this.travel(true)}
            >
              ↶
            </button>
            <button
              title="Redo block change"
              aria-label="Redo block change"
              disabled={!this.redo.length}
              onClick={() => this.travel(false)}
            >
              ↷
            </button>
            <button
              className="de-insert-button"
              onClick={(e) => {
                const focused = this.rows.findIndex((row) => row.id === this.focused);
                const index =
                  focused >= 0
                    ? focused
                    : this.rows.findLastIndex(
                        (row) =>
                          this.elements.get(row.id).getBoundingClientRect().top <
                          innerHeight / 2
                      );
                this.menu(
                  e.currentTarget,
                  "insert",
                  index < 0 ? this.rows.length : index + 1
                );
              }}
            >
              + Insert
            </button>
          </div>
        )}
        {this.rows.map((row, index) => {
          if (!this.elements.has(row.id)) {
            const el = row.el || document.createElement("div");
            el.dataset.deBlock = row.id;
            this.elements.set(row.id, el);
          }
          const label = names[row.kind].toLowerCase();
          return createPortal(
            <>
              {edit && (
                <div className="de-tools">
                  <button
                    aria-label={"Add block after " + label}
                    title="Insert below"
                    onClick={(e) => this.menu(e.currentTarget, "insert", index + 1)}
                  >
                    +
                  </button>
                  <button
                    draggable={row.kind !== "title"}
                    aria-label={"Actions for " + label}
                    title="Drag to move or click for actions"
                    onClick={(e) => this.menu(e.currentTarget, "actions", index, row)}
                    onDragStart={(e) => {
                      this.dragging = row;
                      e.dataTransfer.setData("text/plain", label);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setDragImage(this.elements.get(row.id), 0, 0);
                    }}
                    onDragEnd={() => {
                      this.dragging = null;
                      this.clearIndicator();
                    }}
                  >
                    <svg width="14" height="18" aria-hidden="true">
                      {[3, 9, 15].flatMap((y) =>
                        [4, 10].map((x) => (
                          <circle
                            key={x + "-" + y}
                            cx={x}
                            cy={y}
                            r="1.45"
                            fill="currentColor"
                          />
                        ))
                      )}
                    </svg>
                  </button>
                </div>
              )}
              {edit && row.kind === "notice" && (
                <div className="de-notice-actions">
                  <button type="button" onClick={() => this.edit(row)}>
                    Edit notice
                  </button>
                  <button
                    type="button"
                    aria-label="Delete notice"
                    title="Delete notice"
                    onClick={() => this.remove(row)}
                  >
                    ×
                  </button>
                </div>
              )}
              {(row.markdown != null || row.diagram) && (
                <div className="de-insert">
                  <Draft
                    editor={editor}
                    block={row}
                    edit={edit}
                    onChange={(b) => this.update(b)}
                    editBlock={(b) => this.edit(b)}
                  />
                </div>
              )}
            </>,
            this.elements.get(row.id),
            row.id
          );
        })}
        {edit &&
          createPortal(
            <button className="de-add-last" type="button" onClick={end}>
              + Add block
            </button>,
            editor.article
          )}
        {edit && menu && (
          <BlockMenu
            menu={menu}
            options={this.choices(menu)}
            pick={(key, query) => this.pick(key, query)}
            close={(focus) => {
              this.setState({ menu: null });
              if (focus) menu.target.focus();
            }}
          />
        )}
        {edit && dialog && (
          <BlockDialog
            {...dialog}
            editor={editor}
            request={this.props.request}
            close={() => this.setState({ dialog: null })}
            apply={(data) => {
              if (dialog.editing && data.markdown === dialog.source)
                this.setState({ dialog: null });
              else
                this.place(
                  dialog.row?.kind === "title" ? { ...data, kind: "title" } : data,
                  dialog.index,
                  dialog.row
                );
            }}
          />
        )}
      </>
    );
  }
}
