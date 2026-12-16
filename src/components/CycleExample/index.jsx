import React, { useState } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import CodeBlock from "@theme/CodeBlock";
import DiagramPreview from "../DiagramPreview";
import styles from "./styles.module.scss";

export default function CycleExample({ src, source, alt, width, height, wide }) {
  const [styled, setStyled] = useState(false);
  // Every example works on its own up to the optional styling section.
  const [diagram, appearance] = source.split("\n# Appearance\n");
  const name = src
    .split("/")
    .pop()
    .replace(/\.svg$/, "");
  const svg = useBaseUrl(src);
  return (
    <div className={styles.example}>
      <div className={wide ? styles.wide : styles.pair}>
        <div className={styles.figure}>
          <DiagramPreview
            src={src}
            title={`diagram. ${alt}`}
            alt={alt}
            width={width}
            height={height}
          />
        </div>
        <div className={styles.source}>
          <div className={styles.tools}>
            {appearance && (
              <label>
                <input
                  type="checkbox"
                  checked={styled}
                  onChange={(event) => setStyled(event.target.checked)}
                />
                Show styling
              </label>
            )}
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(source)}`}
              download={`${name}.d2`}
            >
              Download D2
            </a>
            <a href={svg} download>
              SVG
            </a>
          </div>
          <CodeBlock className="language-d2" hidePlaygroundLink>
            {styled ? source : diagram.trimEnd()}
          </CodeBlock>
        </div>
      </div>
    </div>
  );
}
