import React, { useEffect, useMemo, useState } from "react";
import Link from "@docusaurus/Link";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import useIsBrowser from "@docusaurus/useIsBrowser";
import CodeBlock from "@theme/CodeBlock";
import playgroundURL from "@site/src/playground.cjs";
import { examples, variants } from "./model.cjs";
import Icon from "./Icon";
import Viewer from "./Viewer";
import styles from "./styles.module.scss";

function Copy({ text, label }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Select and copy manually");
    }
  }
  return (
    <button type="button" onClick={copy}>
      <Icon name={message === "Copied" ? "check" : "copy"} />
      <span aria-live="polite">{message || label}</span>
    </button>
  );
}

function Embed({ file, alt, image }) {
  const [credit, setCredit] = useState(false);
  const safe = alt
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
  const tag = `<img src="${file}.svg" alt="${safe}">`;
  const html = credit
    ? `<figure>\n  ${tag}\n  <figcaption>Made with <a href="https://d2lang.com/" rel="nofollow">D2</a></figcaption>\n</figure>`
    : tag;
  return (
    <details className={styles.embed}>
      <summary>Embed this diagram</summary>
      <p>
        Save the{" "}
        <a href={image} download={`${file}.svg`}>
          SVG
        </a>{" "}
        beside your page. Adjust the alternative text to fit your explanation.
      </p>
      <pre tabIndex={0}>
        <code>{html}</code>
      </pre>
      <div>
        <label>
          <input
            type="checkbox"
            checked={credit}
            onChange={(e) => setCredit(e.target.checked)}
          />{" "}
          Include a “Made with D2” caption
        </label>
        <Copy text={html} label="Copy HTML" />
      </div>
    </details>
  );
}

export default function Example({ source }) {
  const { metadata } = useDoc();
  const ready = useIsBrowser();
  const example = examples.find((item) => metadata.id === `examples/${item.slug}`);
  const [changed, setChanged] = useState(false);
  const { name, category, edit } = example;
  const item = variants(example, source)[changed ? 1 : 0];
  const play = useMemo(() => playgroundURL(item.source, "tala"), [item.source]);
  const image = `/img/examples/${item.file}.svg`;
  const download = changed
    ? `data:text/plain;charset=utf-8,${encodeURIComponent(item.source)}`
    : `/examples/${item.file}.d2`;
  return (
    <div className={styles.detail}>
      <div className={styles.trail}>
        <Link to="/examples/overview/">
          <Icon name="back" /> All examples
        </Link>
        <span>{category}</span>
      </div>
      <h1>{metadata.title}</h1>
      <p className={styles.summary}>{example.summary}</p>
      <div className={styles.workspace}>
        <div className={styles.pair} data-starter={!!edit}>
          <div className={styles.source}>
            <div className={styles.paneHeader}>
              <span>{item.file}.d2</span>
              {ready && <Copy key={item.file} text={item.source} label="Copy D2" />}
            </div>
            <div className={styles.code} data-changed={changed}>
              <CodeBlock
                className="language-d2"
                hidePlaygroundLink
                hideCopyButton
                tabIndex={0}
                aria-label="D2 source"
              >
                {item.source}
              </CodeBlock>
            </div>
          </div>
          <Viewer src={image} name={name} alt={item.alt} />
        </div>
        <div className={styles.actions}>
          {ready && edit && (
            <button
              type="button"
              className={styles.edit}
              onClick={() => setChanged(!changed)}
            >
              <Icon name={changed ? "undo" : "plus"} />{" "}
              {changed ? "Undo change" : edit.label}
            </button>
          )}
          <a href={download} download={`${item.file}.d2`} aria-label="Download D2 source">
            <Icon name="download" /> D2
          </a>
          <a href={image} download={`${item.file}.svg`} aria-label="Download SVG">
            <Icon name="download" /> SVG
          </a>
          <a
            className={styles.primary}
            href={play}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Playground <Icon name="open" />
          </a>
        </div>
      </div>
      {edit && (
        <span className={styles.status} role="status">
          {changed ? edit.description : ""}
        </span>
      )}
      {ready && <Embed file={item.file} alt={item.alt} image={image} />}
    </div>
  );
}
