import React, { useMemo, useRef } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import playgroundURL from "@site/src/playground.cjs";
import styles from "./styles.module.scss";

export default function DiagramPreview({ src, source, title, width, height, alt }) {
  const dialog = useRef(null);
  const image = useBaseUrl(src);
  const playground = useMemo(() => source && playgroundURL(source, "tala"), [source]);
  return (
    <>
      <button
        type="button"
        className={styles.preview}
        aria-label={`Enlarge ${title}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        <img src={image} width={width} height={height} alt={alt} />
      </button>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={title}
        onClick={() => dialog.current.close()}
      >
        <button type="button" aria-label="Close enlarged diagram">
          ×
        </button>
        <div>
          <img src={image} width={width} height={height} alt={alt} />
        </div>
      </dialog>
      {playground && (
        <p>
          <a href={playground} target="_blank" rel="noopener noreferrer">
            Open in Playground
          </a>
        </p>
      )}
    </>
  );
}
