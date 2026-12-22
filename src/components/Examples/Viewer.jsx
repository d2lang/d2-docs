import React, { useRef, useState } from "react";
import Ascii from "./Ascii";
import Icon from "./Icon";
import styles from "./styles.module.scss";

function centerFraction(scroll, visible, total) {
  // Rounding to a half pixel on each step can move the center at high zoom.
  const center = scroll + visible / 2;
  return Math.abs(center - total / 2) < 1 ? 0.5 : center / total;
}

export default function Viewer({ slug, src, alt, name, text, children }) {
  const format = text ? "TXT" : "SVG";
  const dialog = useRef(null);
  const viewport = useRef(null);
  const diagram = useRef(null);
  const [zoom, setZoom] = useState(null);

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
    const x = centerFraction(el.scrollLeft, el.clientWidth, el.scrollWidth);
    const y = centerFraction(el.scrollTop, el.clientHeight, el.scrollHeight);
    const image = diagram.current;
    if (image?.naturalHeight) {
      el.style.setProperty("--aspect", image.naturalWidth / image.naturalHeight);
    }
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
          <a
            href={src}
            download={`${slug}.${format.toLowerCase()}`}
            aria-label={text ? "Download ASCII output as TXT" : "Download SVG"}
          >
            <Icon name="download" /> {format}
          </a>
          {children}
          <a
            href={src}
            onClick={open}
            aria-haspopup="dialog"
            className={text ? undefined : styles.enlarge}
          >
            <Icon name="expand" /> Enlarge
          </a>
        </div>
        {text ? <Ascii text={text} alt={alt} /> : <img src={src} alt={alt} />}
      </div>
      <dialog
        ref={dialog}
        aria-label={name}
        className={styles.viewer}
        onClose={() => setZoom(null)}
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
            {zoom <= 1 ? "Fit" : `${zoom}×`}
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
          style={{ "--zoom": zoom }}
          role="region"
          tabIndex={0}
          aria-label="Diagram"
        >
          {zoom &&
            (text ? (
              <Ascii text={text} alt={alt} />
            ) : (
              <img ref={diagram} src={src} alt={alt} />
            ))}
        </div>
      </dialog>
    </>
  );
}
