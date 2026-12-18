import React, { useLayoutEffect, useRef, useState } from "react";

export const types = [
  ["paragraph", "Text", "T", "Plain paragraph"],
  ["heading", "Heading 2", "H2", "Section heading"],
  ["subheading", "Heading 3", "H3", "Subsection"],
  ["notice", "Notice", "!", "Note, tip, info, warning, danger or caution"],
  ["d2", "D2 diagram", "d2", "Source and rendered diagram"],
  ["list", "Bulleted list", "•", "Unordered items"],
  ["numbered", "Numbered list", "1.", "Ordered items"],
  ["quote", "Quote", "“", "Block quotation"],
  ["code", "Code block", "</>", "Example with a language"],
  ["table", "Table", "▦", "Rows and columns"],
  ["image", "Image", "▧", "Image URL and alternative text"],
  ["divider", "Divider", "—", "Horizontal line"],
  ["markdown", "Markdown", "M", "Custom Markdown and MDX"],
];

export const names = Object.fromEntries(types.map(([key, name]) => [key, name]));
Object.assign(names, {
  title: "Page title",
  component: "Component",
  paragraph: "Text",
  heading: "Heading",
});

export function BlockMenu({ menu, options, close, pick }) {
  const ref = useRef(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const rows = options.filter(([, label, , hint]) =>
    (label + " " + (hint || "")).toLowerCase().includes(query.toLowerCase().trim())
  );
  const search = menu.mode !== "actions";
  useLayoutEffect(() => {
    function outside(e) {
      if (!ref.current.contains(e.target)) close();
    }
    const el = ref.current;
    const { x, bottom } = menu;
    const top = Math.max(65, Math.min(innerHeight - el.offsetHeight - 12, bottom + 5));
    el.style.top = top + "px";
    el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 12, x)) + "px";
    (el.querySelector("input") || el).focus({ preventScroll: true });
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [menu]);
  useLayoutEffect(() => {
    ref.current
      .querySelector("[data-selected=true]")
      ?.scrollIntoView({ block: "nearest" });
  }, [index, query]);
  return (
    <div
      ref={ref}
      className="de-menu"
      role="dialog"
      aria-label={menu.title}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (!["Escape", "ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.key === "Escape") close(true);
        else if (e.key === "Enter" && rows[index]) pick(rows[index][0], query);
        else if (rows.length)
          setIndex(
            (index + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length
          );
      }}
    >
      {search ? (
        <input
          placeholder={menu.mode === "turn" ? "Turn into…" : "Find a block…"}
          value={query}
          aria-label="Find a block"
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
        />
      ) : (
        <div className="de-kicker">{menu.title}</div>
      )}
      <div className="de-choices">
        {rows.map(([key, label, icon, hint], i) => (
          <button
            type="button"
            key={key}
            data-selected={index === i}
            data-action={key}
            aria-label={label}
            onMouseMove={() => setIndex(i)}
            onClick={() => pick(key, query)}
          >
            <span aria-hidden="true">{icon}</span>
            <div>
              {label}
              {hint && <small>{hint}</small>}
            </div>
          </button>
        ))}
        {!rows.length && <p>No matching blocks</p>}
      </div>
    </div>
  );
}
