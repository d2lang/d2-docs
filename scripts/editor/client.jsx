import React from "react";
import { createPortal } from "react-dom";
import MarkdownPreview from "./MarkdownPreview";
import CodeEditor from "./CodeEditor";
import { slice } from "./model.cjs";
import { request, EditorUnavailableError } from "./request.cjs";
import { activeEdits, blockPayload } from "./blocks.cjs";
import BlockCanvas, { readBlocks } from "./BlockCanvas";
import { bindArticle, keyOf, diagramSelector, display, format } from "./visual";
import "./editor.scss";

const filename = (key) =>
  key.startsWith("de-")
    ? "New D2 diagram"
    : key.startsWith("inline:")
    ? "Inline D2"
    : key.split("/").pop();
const plain = (text) => text.replace(/\r\n/g, "\n");

export default class Editor extends React.Component {
  state = {
    mode: "Edit",
    selected: null,
    error: "",
    ready: false,
    saving: false,
    revision: 0,
  };
  controller = new AbortController();
  edits = {};
  canvas = React.createRef();
  previews = new Map();
  jobs = new Map();
  errors = new Map();

  async componentDidMount() {
    const { stamp } = this.props;
    this.article = stamp.closest(".theme-doc-markdown");
    const page = stamp.dataset.d2Page;
    const { signal } = this.controller;
    try {
      this.doc = { page, ...(await request("load", { page }, signal)) };
      if (signal.aborted) return;
      if (this.doc.version !== stamp.dataset.d2Version)
        throw new Error("The page changed on disk. Reload to edit the latest version.");
      this.blocks = this.initial = readBlocks(this.article);
      this.visual = bindArticle(this.article, this.doc, {
        supported: (key) => this.original(key) != null,
        open: (key) => this.openDiagram(key),
        replay: (el, key) =>
          display(el, key in this.edits ? this.previews.get(key) : null),
        change: (key, value, original) => this.change(key, value, original),
      });
      document.body.classList.add("de-local", "de-editing");
      window.addEventListener(
        "beforeunload",
        (e) => {
          if (this.dirty()) {
            e.preventDefault();
            e.returnValue = true;
          }
        },
        { signal }
      );
      this.unblock = this.props.history.block((next) => {
        if (next.pathname === location.pathname || !this.dirty()) return;
        return this.state.saving ? false : "Leave this page and discard unsaved edits?";
      });
      window.addEventListener(
        "keydown",
        (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            this.save();
          }
          if (e.key === "Escape" && this.state.selected)
            this.setState({ selected: null });
        },
        { signal }
      );
      this.setState({ ready: true }, () => {
        // A direct link can arrive before the dev server has mounted the
        // heading. Wait for the editor toolbar and respect restored scroll.
        if (!location.hash || window.scrollY !== 0) return;
        let id;
        try {
          id = decodeURIComponent(location.hash.slice(1));
        } catch {
          return;
        }
        const target = document.getElementById(id);
        if (target && this.article.contains(target))
          target.scrollIntoView({ behavior: "instant" });
      });
    } catch (error) {
      if (!signal.aborted) this.setState({ error: error.message });
    }
  }

  componentDidUpdate() {
    const { mode, saving, selected } = this.state;
    const editing = mode === "Edit" && !saving;
    document.body.classList.toggle("de-editing", editing);
    document.body.classList.toggle("de-panel", !!selected || mode === "Markdown");
    this.visual?.editing(editing);
  }

  componentWillUnmount() {
    this.controller.abort();
    this.unblock?.();
    this.markdownJob?.abort();
    this.visual?.close();
    document.body.classList.remove("de-local", "de-editing", "de-panel");
    for (const job of this.jobs.values()) job.abort();
    for (const preview of this.previews.values()) URL.revokeObjectURL(preview.url);
  }

  previewProps() {
    return { doc: this.doc, edits: this.edits, previews: this.previews };
  }
  data() {
    return blockPayload(this.doc, this.initial, this.blocks, this.edits);
  }
  liveKey(key) {
    return key in activeEdits(this.initial, this.blocks, { [key]: true });
  }
  failed() {
    return [...this.errors.keys()].find(
      // Save validates every edited diagram again. A disconnected preview
      // must not prevent a later save once the server is back.
      (key) =>
        !(this.errors.get(key) instanceof EditorUnavailableError) &&
        (key in this.edits || key.startsWith("de-")) &&
        this.liveKey(key)
    );
  }
  original(key) {
    if (key.startsWith("de-"))
      return this.blocks.find((row) => row.id === key)?.diagram?.source;
    return key.startsWith("inline:")
      ? slice(this.doc.source, key.slice(7))
      : this.doc.diagrams.find((d) => d.file === key)?.source;
  }

  dirty() {
    return (
      !this.reloading &&
      (this.raw != null ||
        this.initial !== this.blocks ||
        Object.keys(this.edits).length > 0)
    );
  }

  change(key, value, original) {
    if (value === original) delete this.edits[key];
    else this.edits[key] = value;
    this.setState({ error: "" });
  }

  openDiagram(key) {
    this.setState({ selected: key, mode: "Edit" });
    if (
      !this.jobs.has(key) &&
      (!this.previews.has(key) || this.errors.get(key) instanceof EditorUnavailableError)
    )
      this.preview(key, this.edits[key] ?? this.original(key));
  }

  preview(key, source) {
    this.jobs.get(key)?.abort();
    const job = new AbortController();
    this.jobs.set(key, job);
    this.errors.delete(key);
    this.forceUpdate();
    const timer = setTimeout(async () => {
      try {
        const { svg, width, height } = await request(
          "render",
          {
            page: this.doc.page,
            file: key.startsWith("static/") ? key : undefined,
            newDiagram: key.startsWith("de-"),
            source,
          },
          job.signal
        );
        if (job.signal.aborted) return;
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        const previous = this.previews.get(key);
        this.previews.set(key, { url, width, height, source });
        for (const el of this.article.querySelectorAll(diagramSelector)) {
          if (keyOf(el) === key)
            display(el, key in this.edits ? this.previews.get(key) : null);
        }
        if (previous) URL.revokeObjectURL(previous.url);
      } catch (error) {
        if (!job.signal.aborted) this.errors.set(key, error);
      } finally {
        if (!job.signal.aborted) {
          this.jobs.delete(key);
          this.forceUpdate();
        }
      }
    }, 160);
    job.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  }

  reload() {
    this.reloading = true;
    this.raw = null;
    window.location.reload();
  }

  async save() {
    if (!this.dirty() || this.state.saving) return;
    const failed = this.failed();
    if (failed) {
      if (this.raw == null) this.openDiagram(failed);
      return;
    }
    const missing = this.blocks.find((b) => b.diagram && !b.diagram.alt.trim());
    if (missing) {
      if (this.raw == null) this.openDiagram(missing.id);
      this.setState({ error: "Add alternative text for the new diagram before saving." });
      return;
    }
    this.setState({ saving: true, error: "" });
    try {
      const data = this.data();
      if (this.raw != null) data.source = this.raw;
      await request("save", data, this.controller.signal);
      this.reload();
    } catch (error) {
      if (!this.controller.signal.aborted)
        this.setState({ error: error.message, saving: false });
    }
  }

  updateMarkdown(value) {
    this.markdownJob?.abort();
    const job = (this.markdownJob = new AbortController());
    this.raw =
      value === plain(this.base)
        ? null
        : this.base.includes("\r\n")
        ? value.replace(/\n/g, "\r\n")
        : value;
    this.setState({ error: "", mdError: "" });
    if (this.raw == null) {
      this.setState({ tree: null });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const tree = await request("markdown", { source: this.raw }, job.signal);
        if (!job.signal.aborted) this.setState({ tree });
      } catch (error) {
        if (!job.signal.aborted) this.setState({ mdError: error.message });
      }
    }, 180);
    job.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  }

  switchMode(mode) {
    if (mode === this.state.mode && !this.state.selected) return;
    if (
      this.raw != null &&
      !window.confirm("Discard changes made in Markdown mode? Save first to keep them.")
    )
      return;
    this.raw = null;
    if (mode === "Markdown") {
      const missing = this.blocks.find((b) => b.diagram && !b.diagram.alt.trim());
      if (missing) {
        this.openDiagram(missing.id);
        this.setState({
          error: "Add alternative text for the new diagram before switching to Markdown.",
        });
        return;
      }
      try {
        this.base = this.data().source;
      } catch (error) {
        this.setState({ error: error.message });
        return;
      }
    }
    this.markdownJob?.abort();
    this.setState({ mode, selected: null, error: "", tree: null, mdError: "" });
  }

  panel() {
    const { mode, selected: key, saving } = this.state;
    const md = mode === "Markdown";
    if (!key && !md) return null;
    const preview = this.previews.get(key);
    const draft = this.blocks.find((row) => row.id === key && row.diagram);
    const previewError = this.errors.get(key);
    const error = md ? this.state.mdError : previewError?.message;
    return (
      <aside
        className="de-dock"
        aria-label={md ? "Markdown editor" : "Diagram editor"}
        inert={saving ? "" : undefined}
      >
        <header>
          <strong title={key || this.doc.page}>{filename(key || this.doc.page)}</strong>
          {!md && (
            <span role="status">
              {this.jobs.has(key)
                ? "Rendering…"
                : previewError instanceof EditorUnavailableError
                ? "Preview offline"
                : error
                ? "Check D2"
                : "Live preview"}
            </span>
          )}
          {!md && key in this.edits && (
            <button
              onClick={() => {
                if (!confirm("Discard the edits to this diagram?")) return;
                delete this.edits[key];
                this.setState((state) => ({ revision: state.revision + 1, error: "" }));
                this.preview(key, this.original(key));
                for (const el of this.article.querySelectorAll(diagramSelector))
                  if (keyOf(el) === key) display(el, null);
              }}
            >
              Reset
            </button>
          )}
          <button
            title="Close editor"
            aria-label="Close editor"
            onClick={() => this.switchMode("Edit")}
          >
            ×
          </button>
        </header>
        {md ? (
          <p className="de-note">
            Markdown previews as you type. Save to rebuild interactive MDX components.
            {this.blocks.some((b) => b.diagram) &&
              " Keep the placeholders for new diagrams until you save."}
          </p>
        ) : (
          <div className="de-render">
            {preview && (
              <a
                href={preview.url}
                target="_blank"
                rel="noreferrer"
                title="Open full size"
              >
                <img src={preview.url} alt="Live D2 preview" />
              </a>
            )}
          </div>
        )}
        {error && (
          <div role="alert" className="de-error">
            {error}
          </div>
        )}
        {draft && (
          <label className="de-alt">
            Alternative text
            <input
              required
              maxLength={1000}
              value={draft.diagram.alt}
              placeholder="Describe the diagram for screen readers"
              onChange={(e) =>
                this.canvas.current.update({
                  ...draft,
                  diagram: { ...draft.diagram, alt: e.target.value },
                })
              }
            />
          </label>
        )}
        <CodeEditor
          key={(key || "md") + this.state.revision}
          isMarkdown={md}
          source={md ? this.base : this.edits[key] ?? this.original(key)}
          onChange={(value) => {
            if (md) {
              this.updateMarkdown(value);
            } else {
              const original = plain(this.original(key));
              this.change(key, value, original);
              this.preview(key, value);
            }
          }}
        />
        {!md && (
          <footer>
            {draft
              ? "New D2 source and SVG will be created on save."
              : key.startsWith("inline:")
              ? "Fenced example in " + this.doc.page
              : key}
          </footer>
        )}
      </aside>
    );
  }

  render() {
    const { mode, selected, error, saving, ready } = this.state;
    if (!ready)
      return error ? (
        <div id="d2-editor">
          <div className="de-error de-banner" role="alert">
            {error} <button onClick={() => location.reload()}>Reload</button>
          </div>
        </div>
      ) : null;
    const dirty = this.dirty();
    const diagrams = this.doc.diagrams.filter((d) => this.liveKey(d.file));
    for (const block of this.blocks) {
      if (block.diagram)
        diagrams.push({ file: block.id, label: block.diagram.alt || "New D2 diagram" });
    }
    const failed = this.failed();
    const controls = (
      <div id="d2-editor">
        <div className="de-bar" aria-label="Local docs editor">
          <div className="de-page" title={this.doc.page}>
            <img src="/img/logo.png" alt="D2" />
            {filename(this.doc.page)}
          </div>
          <div className="de-modes">
            {["Edit", "Preview", "Markdown"].map((name) => (
              <button
                key={name}
                disabled={saving || (name === "Markdown" && !!failed)}
                aria-pressed={mode === name}
                onClick={() => this.switchMode(name)}
              >
                {name}
              </button>
            ))}
          </div>
          {mode === "Edit" && (
            <>
              <div className="de-format" role="group" aria-label="Format text">
                {Object.entries({
                  bold: <b>B</b>,
                  italic: <i>I</i>,
                  code: "</>",
                  link: "Link",
                }).map(([cmd, label]) => (
                  <button
                    key={cmd}
                    title={cmd}
                    aria-label={cmd}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => format(cmd)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {diagrams.length > 0 && (
                <select
                  aria-label="Edit a diagram"
                  value={selected?.startsWith("inline:") ? "" : selected || ""}
                  disabled={saving}
                  onChange={(e) => {
                    const key = e.target.value;
                    if (key.startsWith("de-"))
                      this.canvas.current.focus(this.blocks.find((b) => b.id === key));
                    this.openDiagram(key);
                    const target = Array.from(
                      this.article.querySelectorAll(diagramSelector)
                    ).find((el) => keyOf(el) === key && el.getClientRects().length);
                    target?.scrollIntoView({ block: "center" });
                  }}
                >
                  <option disabled value="">
                    Diagrams ({diagrams.length})
                  </option>
                  {diagrams.map(({ file, label }) => (
                    <option key={file} value={file}>
                      {label || filename(file)}
                      {file in this.edits ? " •" : ""}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}
          <BlockCanvas ref={this.canvas} editor={this} request={request} />
          <div className="de-actions">
            <span className="de-status" role="status">
              {saving ? "Saving…" : dirty ? "Unsaved" : "Saved locally"}
            </span>
            {dirty && (
              <button
                disabled={saving}
                onClick={() => {
                  if (confirm("Discard all unsaved edits on this page?")) this.reload();
                }}
              >
                Discard
              </button>
            )}
            <button
              className="de-save"
              title="Save to local files (⌘/Ctrl + S)"
              disabled={!dirty || saving}
              onClick={() => this.save()}
            >
              Save
            </button>
          </div>
        </div>
        {(error || (failed && failed !== selected)) && (
          <div role="alert" className="de-error de-banner">
            {error || (
              <button onClick={() => this.openDiagram(failed)}>
                Fix the error in {filename(failed)}
              </button>
            )}
          </div>
        )}
        {this.panel()}
      </div>
    );
    return (
      <>
        {createPortal(controls, document.body)}
        {mode === "Markdown" && this.state.tree && (
          <MarkdownPreview
            tree={this.state.tree}
            doc={this.doc}
            edits={this.edits}
            previews={this.previews}
          />
        )}
      </>
    );
  }
}
