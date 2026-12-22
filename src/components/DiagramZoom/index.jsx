import React, { useRef, useState } from "react";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Icon from "../Examples/Icon";
import styles from "./styles.module.scss";

// Only wrap illustrations without their own links. Render the original
// drawing in one place at a time so SVG IDs and animations stay local.
export default function DiagramZoom({ name, children }) {
  const ready = useIsBrowser();
  const dialog = useRef(null);
  const viewport = useRef(null);
  const preview = useRef(null);
  const opener = useRef(null);
  const [frame, setFrame] = useState(null);
  const [zoom, setZoom] = useState(1);

  function scale(next, point) {
    const view = viewport.current;
    const x = point?.x ?? (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth;
    const y = point?.y ?? (view.scrollTop + view.clientHeight / 2) / view.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() => {
      if (!view.isConnected) return;
      view.scrollLeft = x * view.scrollWidth - view.clientWidth / 2;
      view.scrollTop = y * view.scrollHeight - view.clientHeight / 2;
    });
  }

  function open(event) {
    const image = preview.current.querySelector("img, svg");
    const width =
      image.viewBox?.baseVal.width ||
      Number(image.getAttribute("width")) ||
      image.naturalWidth ||
      image.width;
    const height =
      image.viewBox?.baseVal.height ||
      Number(image.getAttribute("height")) ||
      image.naturalHeight ||
      image.height;
    if (!width || !height) return;
    // Center on the part the reader tapped. The caption and keyboard
    // open the middle of the drawing.
    const box = image.getBoundingClientRect();
    const point = { x: 0.5, y: 0.5 };
    if (
      event.detail &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom &&
      event.clientX >= box.left &&
      event.clientX <= box.right
    ) {
      point.x = (event.clientX - box.left) / box.width;
      point.y = (event.clientY - box.top) / box.height;
    }
    setFrame({ height: preview.current.offsetHeight, aspect: width / height });
    dialog.current.showModal();
    const view = viewport.current;
    const ratio = Math.max(width / view.clientWidth, height / view.clientHeight);
    scale(Math.min(4, Math.max(1, 2 ** Math.round(Math.log2(ratio)))), point);
    view.focus({ preventScroll: true });
  }

  return (
    <div className={styles.diagram} data-enlarge="">
      <div className={styles.preview} ref={preview} style={{ height: frame?.height }}>
        {!frame && children}
      </div>
      <button
        type="button"
        ref={opener}
        className={styles.opener}
        aria-haspopup="dialog"
        aria-label={`Enlarge ${name}`}
        disabled={!ready}
        onClick={open}
      >
        <Icon name="expand" /> Enlarge
      </button>
      <dialog
        ref={dialog}
        aria-label={name}
        className={styles.viewer}
        onClose={() => {
          setFrame(null);
          opener.current.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {frame && (
          <div className={styles.tools}>
            <strong>{name}</strong>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => scale(zoom / 2)}
            >
              <Icon name="minus" />
            </button>
            <button type="button" aria-label="Fit diagram" onClick={() => scale(1)}>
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
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current.close()}
            >
              <Icon name="close" />
            </button>
          </div>
        )}
        <div
          ref={viewport}
          role="region"
          aria-label="Diagram"
          tabIndex={0}
          className={styles.viewport}
        >
          {frame && (
            <div
              className={styles.image}
              style={{ "--ratio": frame.aspect, "--zoom": zoom }}
            >
              {children.type === "img"
                ? React.cloneElement(children, { loading: "eager" })
                : children}
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
