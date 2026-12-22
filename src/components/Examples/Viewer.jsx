import React, { useRef, useState } from "react";
import Icon from "./Icon";
import styles from "./styles.module.scss";

export default function Viewer({ slug, src, alt, name }) {
  const dialog = useRef(null);
  const viewport = useRef(null);
  const [zoom, setZoom] = useState(1);

  function open(event) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !dialog.current.showModal
    )
      return;
    event.preventDefault();
    setZoom(1);
    dialog.current.showModal();
  }

  function scale(next) {
    const el = viewport.current;
    // Keep the center of the visible area stable across zoom levels.
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() => {
      el.scrollLeft = x * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = y * el.scrollHeight - el.clientHeight / 2;
    });
  }

  return (
    <>
      <div className={styles.output}>
        <div className={styles.paneHeader}>
          <a href={src} download={`${slug}.svg`} aria-label="Download SVG">
            <Icon name="download" /> SVG
          </a>
          <a href={src} onClick={open} aria-haspopup="dialog" className={styles.enlarge}>
            <Icon name="expand" /> Enlarge
          </a>
        </div>
        <img src={src} alt={alt} />
      </div>
      <dialog
        ref={dialog}
        aria-label={name}
        className={styles.viewer}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className={styles.viewerControls}>
          <strong>{name}</strong>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => scale(zoom / 2)}
          >
            <Icon name="minus" />
          </button>
          <button type="button" onClick={() => scale(1)} aria-label="Fit diagram">
            {zoom === 1 ? "Fit" : `${zoom}×`}
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= 8}
            onClick={() => scale(zoom * 2)}
          >
            <Icon name="plus" />
          </button>
          <button type="button" aria-label="Close" onClick={() => dialog.current.close()}>
            <Icon name="close" />
          </button>
        </div>
        <div
          ref={viewport}
          className={styles.viewport}
          role="region"
          tabIndex={0}
          aria-label="Diagram"
        >
          <img
            src={src}
            alt={alt}
            style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
          />
        </div>
      </dialog>
    </>
  );
}
