import React, { useEffect, useRef, useState } from "react";
import { parseNotice, serializeNotice, noticeTypes } from "./notice.cjs";
import { fence } from "./blocks.cjs";
import { safeDestination } from "./prose.cjs";
import MarkdownPreview from "./MarkdownPreview";

const labels = {
  notice: "notice",
  code: "code block",
  image: "image",
  list: "list",
  table: "table",
  markdown: "Markdown block",
};

function initial(kind, source, suggestion) {
  const notice = kind === "notice" && parseNotice(source);
  if (notice) return { kind, ...notice };
  if (kind === "notice" && !source)
    return {
      kind,
      type:
        noticeTypes.find((type) => type === suggestion?.trim().toLowerCase()) || "note",
      title: "",
      body: "",
    };
  if (kind === "code") {
    const match = /^(`{3,}|~{3,})([\w.+-]*)\r?\n([\s\S]*?)\r?\n\1$/.exec(source);
    if (match || !source)
      return { kind, language: match?.[2] || "", body: match?.[3] || "" };
  }
  if (kind === "image") {
    const match = /^!\[([^\]]*)\]\((\S+)\)$/.exec(source);
    if (match || !source) return { kind, alt: match?.[1] || "", url: match?.[2] || "" };
  }
  if (kind === "table") {
    const lines = source.split(/\r?\n/);
    const cells = lines.map((row) =>
      row
        .replace(/^\s*\||\|\s*$/g, "")
        .split(/(?<!\\)\|/)
        .map((s) => s.trim())
    );
    if (!source)
      return {
        kind,
        rows: [
          ["Column 1", "Column 2"],
          ["", ""],
          ["", ""],
        ],
      };
    if (
      cells.length >= 2 &&
      cells.every((row) => row.length === cells[0].length) &&
      cells[1].every((c) => /^:?-+:?$/.test(c))
    ) {
      return { kind, rows: [cells[0], ...cells.slice(2)], align: cells[1] };
    }
  }
  if (kind === "list" || kind === "numbered") {
    const items = source.split(/\r?\n/);
    if (!source || items.every((line) => /^(?:[-+*]|\d+\.) +/.test(line)))
      return {
        kind: "list",
        numbered: kind === "numbered" || /^\d/.test(source),
        body: items.map((line) => line.replace(/^(?:[-+*]|\d+\.) +/, "")).join("\n"),
      };
  }
  return { kind: "markdown", body: source };
}

function serialize(value, source) {
  switch (value.kind) {
    case "notice":
      return serializeNotice(value, source);
    case "code":
      return fence(value.body, value.language);
    case "list":
      return value.body
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, i) => (value.numbered ? i + 1 + ". " : "- ") + line)
        .join("\n");
    case "image":
      return "![" + value.alt.replace(/[[\]]/g, "\\$&") + "](" + value.url + ")";
    case "table": {
      const lines = value.rows.slice();
      lines.splice(
        1,
        0,
        lines[0].map((_, i) => value.align?.[i] || "---")
      );
      return lines
        .map(
          (cells) =>
            "| " +
            cells.map((cell) => cell.replace(/(?<!\\)\|/g, "\\|")).join(" | ") +
            " |"
        )
        .join("\n");
    }
    default:
      return value.body;
  }
}

function TableFields({ rows, align, change }) {
  function removeColumn(column) {
    const keep = (_, j) => j !== column;
    change({ rows: rows.map((row) => row.filter(keep)), align: align?.filter(keep) });
  }
  return (
    <>
      <div className="de-grid-wrap">
        <table>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>
                    <input
                      aria-label={`Row ${i + 1}, column ${j + 1}`}
                      value={cell}
                      onChange={(e) =>
                        change({
                          rows: rows.map((r, k) =>
                            i !== k ? r : r.map((v, l) => (j !== l ? v : e.target.value))
                          ),
                        })
                      }
                    />
                  </td>
                ))}
                <td>
                  {i > 0 && (
                    <button
                      type="button"
                      aria-label={"Delete row " + (i + 1)}
                      onClick={() => change({ rows: rows.filter((_, k) => k !== i) })}
                    >
                      ×
                    </button>
                  )}
                </td>
              </tr>
            ))}
            <tr>
              {rows[0].map((_, i) => (
                <td key={i}>
                  <button
                    type="button"
                    disabled={rows[0].length === 1}
                    aria-label={"Delete column " + (i + 1)}
                    onClick={() => removeColumn(i)}
                  >
                    ×
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div>
        <button
          type="button"
          onClick={() => change({ rows: [...rows, rows[0].map(() => "")] })}
        >
          + Row
        </button>
        <button
          type="button"
          onClick={() => change({ rows: rows.map((r) => [...r, ""]) })}
        >
          + Column
        </button>
      </div>
    </>
  );
}

export default function BlockDialog({
  kind,
  source,
  suggestion,
  editing,
  editor,
  request,
  apply,
  close,
}) {
  const ref = useRef(null);
  const [value, set] = useState(() => initial(kind, source, suggestion));
  const [preview, update] = useState({});
  const change = (diff) => set((previous) => ({ ...previous, ...diff }));
  const mode = value.kind;
  const text = serialize(value, source);
  const image = mode === "image";
  const valid = image
    ? value.alt.trim() &&
      safeDestination(value.url) &&
      /^(?:https?:\/\/|\/(?!\/))/.test(value.url)
    : text.trim() && (mode !== "code" || /^[\w.+-]*$/.test(value.language));
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    (el.querySelector("[data-initial]") || el.querySelector("input,textarea"))?.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (!valid || image) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const tree = await request(
          "markdown",
          { source: text, page: editor.doc.page },
          controller.signal
        );
        if (!controller.signal.aborted) update({ tree, text });
      } catch (error) {
        if (!controller.signal.aborted) update({ error: error.message });
      }
    }, 100);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, valid, image]);
  const ready = valid && (image || preview.text === text);
  const title = (editing ? "Edit " : "Add ") + labels[mode];
  return (
    <dialog
      ref={ref}
      className="de-dialog"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && ["s", "Enter"].includes(e.key)) {
          e.preventDefault();
          if (ready) ref.current.querySelector("form").requestSubmit();
        }
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready)
            apply({
              kind: mode === "markdown" ? kind : mode,
              markdown: text,
              tree: preview.tree,
              image: image ? value : null,
            });
        }}
      >
        <header>
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            ×
          </button>
        </header>
        <div className="de-dialog-body">
          {mode === "notice" && (
            <>
              <div className="de-notice-types" aria-label="Notice type" role="group">
                {noticeTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    data-type={type}
                    aria-pressed={value.type === type}
                    onClick={() => change({ type })}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <label>
                Title
                <input
                  data-initial
                  value={value.title}
                  placeholder="Use the default title"
                  onChange={(e) => change({ title: e.target.value })}
                />
              </label>
            </>
          )}
          {image && (
            <>
              <label>
                Image URL
                <input
                  data-initial
                  value={value.url}
                  placeholder="/img/example.png or https://…"
                  onChange={(e) => change({ url: e.target.value.trim() })}
                />
              </label>
              <label>
                Alternative text
                <input
                  value={value.alt}
                  required
                  onChange={(e) => change({ alt: e.target.value })}
                />
              </label>
            </>
          )}
          {mode === "code" && (
            <label>
              Language
              <input
                value={value.language}
                placeholder="Optional, e.g. go"
                onChange={(e) => change({ language: e.target.value })}
              />
            </label>
          )}
          {mode === "list" && (
            <label>
              Style
              <select
                value={value.numbered ? "ordered" : "bullet"}
                onChange={(e) => change({ numbered: e.target.value === "ordered" })}
              >
                <option value="bullet">Bulleted list</option>
                <option value="ordered">Numbered list</option>
              </select>
            </label>
          )}
          {mode === "table" ? (
            <TableFields {...value} change={change} />
          ) : (
            !image && (
              <label>
                {
                  {
                    notice: "Body",
                    list: "Items, one per line",
                    code: "Code",
                    markdown: "Markdown",
                  }[mode]
                }
                <textarea
                  rows={mode === "notice" ? 4 : 7}
                  value={value.body}
                  spellCheck={mode !== "code"}
                  placeholder={mode === "notice" ? "Optional. Supports Markdown." : ""}
                  onChange={(e) => change({ body: e.target.value })}
                />
              </label>
            )
          )}
          {mode === "code" && !valid && (
            <small role="alert">Use a language name such as go or javascript.</small>
          )}
          {valid && (
            <div className="de-dialog-preview">
              <div className="de-kicker">Preview</div>
              {image ? (
                <img src={value.url} alt={value.alt} />
              ) : preview.error ? (
                <div role="alert" className="de-error">
                  {preview.error}
                </div>
              ) : (
                preview.tree && (
                  <MarkdownPreview tree={preview.tree} {...editor.previewProps()} />
                )
              )}
            </div>
          )}
        </div>
        <footer>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="de-save" disabled={!ready} type="submit">
            {editing ? "Apply changes" : title}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
