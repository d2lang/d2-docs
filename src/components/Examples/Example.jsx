import React, { useEffect, useMemo, useState } from "react";
import Link from "@docusaurus/Link";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import useIsBrowser from "@docusaurus/useIsBrowser";
import CodeBlock from "@theme/CodeBlock";
import playgroundURL from "@site/src/playground.cjs";
import { examples } from "./model.cjs";
import Ascii, { asciiText } from "./Ascii";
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
    <button type="button" aria-label={label} onClick={copy}>
      <Icon name={message === "Copied" ? "check" : "copy"} />
      <span aria-live="polite">{message || "Copy"}</span>
    </button>
  );
}

export default function Example({ source }) {
  const { metadata } = useDoc();
  const ready = useIsBrowser();
  const {
    slug,
    name,
    alt,
    render,
    source: project,
  } = examples.find((item) => metadata.id === `examples/${item.slug}`);
  const play = useMemo(() => playgroundURL(source, "tala", render), [source, render]);
  const text = render?.ascii ? asciiText(slug) : null;
  return (
    <div className={styles.detail} style={{ "--diagram-bg": render?.background }}>
      <div className={styles.trail}>
        <Link to="/examples/overview/">
          <Icon name="back" /> All examples
        </Link>
        {project && (
          <a href={project} target="_blank" rel="noopener noreferrer">
            {new URL(project).pathname.split("/").slice(1, 3).join("/")}{" "}
            <Icon name="open" />
          </a>
        )}
      </div>
      <div className={styles.intro}>
        <h1>{name}</h1>
        <a
          className={styles.primary}
          href={play}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open in Playground <Icon name="open" />
        </a>
      </div>
      <div className={styles.workspace}>
        <div className={styles.source}>
          <div className={styles.paneHeader}>
            <a
              href={`/examples/${slug}.d2`}
              download={`${slug}.d2`}
              aria-label="Download D2 source"
            >
              <Icon name="download" /> D2
            </a>
            {ready && <Copy text={source} label="Copy D2 source" />}
          </div>
          <div className={styles.code}>
            <CodeBlock
              className="language-d2"
              hidePlaygroundLink
              hideCopyButton
              tabIndex={0}
              aria-label="D2 source"
            >
              {source}
            </CodeBlock>
          </div>
        </div>
        {render?.ascii ? (
          <div className={styles.output}>
            <div className={styles.paneHeader}>
              <a
                href={`/examples/ascii/${slug}.txt`}
                download={`${slug}.txt`}
                aria-label="Download ASCII output as TXT"
              >
                <Icon name="download" /> TXT
              </a>
              {ready && <Copy text={text} label="Copy ASCII output" />}
            </div>
            <Ascii text={text} alt={alt} />
          </div>
        ) : (
          <Viewer slug={slug} src={`/img/examples/${slug}.svg`} name={name} alt={alt} />
        )}
      </div>
    </div>
  );
}
