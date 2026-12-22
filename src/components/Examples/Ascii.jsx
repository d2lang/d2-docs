import React from "react";
import styles from "./styles.module.scss";

export function asciiText(slug) {
  return require(`../../../static/examples/ascii/${slug}.txt`);
}

export default function Ascii({ text, alt }) {
  const drawing = text.trimEnd();
  const rows = drawing.split("\n");
  const columns = Math.max(...rows.map((row) => row.length));
  return (
    <div className={styles.ascii}>
      <pre
        role="img"
        aria-label={alt}
        style={{ "--rows": rows.length, "--columns": columns }}
      >
        {drawing}
      </pre>
    </div>
  );
}
