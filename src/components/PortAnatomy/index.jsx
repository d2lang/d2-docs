import React, { useState } from "react";
import styles from "./styles.module.scss";

// Each detail is a window into the same SVG. Coordinates are in its viewBox.
const views = [
  { label: "Overview", box: [0, 0, 2442, 1263] },
  {
    label: "Compiler",
    box: [0, 659, 598, 604],
    caption:
      "Two connections leave the compiler. The blue graph tab feeds objects into the measurement step. The green config tab supplies the theme.",
  },
  {
    label: "Layout",
    box: [618, 149, 1202, 1114],
    caption:
      "Follow the orange lines. D2 sets aside the pins and wires while TALA places the boxes. Then D2 positions the pins and routes the wires.",
  },
  {
    label: "Export",
    box: [1818, 693, 624, 570],
    caption:
      "Read from the bottom up. The exporter sends shapes and edges to separate ports on the diagram. Each edge keeps the names of the ports it connects.",
  },
];

export default function PortAnatomy({ children }) {
  const [view, setView] = useState(views[0]);
  const [x, y, width, height] = view.box;
  const [, , fullWidth, fullHeight] = views[0].box;
  return (
    <div className={styles.figure}>
      <div className={styles.controls} role="group" aria-label="Zoom into the diagram">
        {views.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={view === item}
            onClick={() => setView(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{view.caption}</p>
      <div
        className={styles.viewport}
        style={{ aspectRatio: width / height, maxWidth: width }}
      >
        <div
          style={{
            width: (100 * fullWidth) / width + "%",
            transform: `translate(${(-100 * x) / fullWidth}%, ${
              (-100 * y) / fullHeight
            }%)`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
