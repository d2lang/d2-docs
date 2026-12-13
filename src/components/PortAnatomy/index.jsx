import React, { useRef } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import source from "@site/static/bespoke-d2/anatomy.d2";
import playgroundURL from "@site/src/playground.cjs";
import styles from "./styles.module.scss";

const playground = playgroundURL(source, "tala");

export default function PortAnatomy({ alt }) {
  const dialog = useRef(null);
  const image = useBaseUrl("/img/generated/anatomy.svg");
  return (
    <>
      <button
        type="button"
        className={styles.preview}
        aria-label="Enlarge the D2 anatomy diagram"
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        <img src={image} width="2442" height="1263" alt={alt} />
      </button>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label="How D2 draws this diagram"
        onClick={() => dialog.current.close()}
      >
        <button type="button" aria-label="Close enlarged diagram">
          ×
        </button>
        <div>
          <img src={image} width="2442" height="1263" alt={alt} />
        </div>
      </dialog>
      <p>
        <a href={playground} target="_blank" rel="noopener noreferrer">
          Open in Playground
        </a>
      </p>
    </>
  );
}
