import React, { useLayoutEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightSpecialChars,
} from "@codemirror/view";
import {
  history,
  historyKeymap,
  defaultKeymap,
  indentWithTab,
} from "@codemirror/commands";
import {
  StreamLanguage,
  defaultHighlightStyle,
  syntaxHighlighting,
  bracketMatching,
} from "@codemirror/language";
import { markdown } from "@codemirror/lang-markdown";

const d2 = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match(/^#.*/)) return "comment";
    if (stream.match(/^(?:"(?:\\.|[^"\\])*"|'[^']*')/)) return "string";
    if (stream.match(/^(?:<?-+>?|[&*:])/)) return "operator";
    if (stream.match(/^(?:[\w-]+)(?=\s*:)/)) return "propertyName";
    if (stream.match(/^\d+(?:\.\d+)?\b/)) return "number";
    if (
      stream.match(
        /^(?:null|true|false|grid|cycle|sequence|port|hierarchical|orthogonal|suspend|unsuspend)\b/
      )
    )
      return "keyword";
    if (!stream.match(/^[\w]+/)) stream.next();
    return null;
  },
});

export default function CodeEditor({ source, onChange, isMarkdown }) {
  const host = useRef(null);
  const latest = useRef(onChange);
  latest.current = onChange;
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: source,
        extensions: [
          lineNumbers(),
          history(),
          highlightActiveLine(),
          highlightSpecialChars(),
          bracketMatching(),
          syntaxHighlighting(defaultHighlightStyle),
          isMarkdown ? markdown() : d2,
          EditorView.lineWrapping,
          keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
          EditorView.contentAttributes.of({
            "aria-label": isMarkdown ? "Markdown source" : "D2 source",
            spellcheck: "false",
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) latest.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.focus();
    return () => view.destroy();
  }, []);
  return <div className="de-code" ref={host} />;
}
