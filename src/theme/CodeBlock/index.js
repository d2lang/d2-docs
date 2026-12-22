import * as React from "react";
import clsx from "clsx";

import * as docusaurusThemeCommon from "@docusaurus/theme-common";
import { useLocation } from "@docusaurus/router";
import useIsBrowser from "@docusaurus/useIsBrowser";
import PrismCodeBlock from "@theme-original/CodeBlock";

import * as vscOniguruma from "vscode-oniguruma";
import * as vscTextMate from "vscode-textmate";
import onigWasm from "vscode-oniguruma/release/onig.wasm";

import d2Grammar from "@site/src/d2-vscode/syntaxes/d2.tmLanguage.json";
import markdownGrammar from "@site/src/d2-vscode/syntaxes/markdown.tmLanguage.json";
import themes from "./themes.cjs";
import findColors from "./find-colors.cjs";
import Clipboard from "@site/static/icons/clipboard.svg";
import CheckCircle from "@site/static/icons/checkcircle.svg";
import ExternalLink from "@site/static/icons/externallink.svg";

import metadataConsts from "./metadata-consts";

import goGrammar from "shiki/languages/go.tmLanguage.json";
import jsGrammar from "shiki/languages/javascript.tmLanguage.json";
import shGrammar from "shiki/languages/shellscript.tmLanguage.json";
import jsonGrammar from "shiki/languages/json.tmLanguage.json";
import yamlGrammar from "shiki/languages/yaml.tmLanguage.json";

import playgroundURL from "@site/src/playground.cjs";

import "./CodeBlock.scss";

const grammarScopes = new Map([
  ["language-d2", "source.d2"],
  ["language-d2-incomplete", "source.d2"],
  ["language-go", "source.go"],
  ["language-sh", "source.shell"],
  ["language-shell", "source.shell"],
  ["language-json", "source.json"],
  ["language-yaml", "source.yaml"],
]);

const prismClassNames = new Set([
  "language-bash",
  "language-html",
  "language-js",
  "language-javascript",
]);

export default function CodeBlock(props) {
  if (prismClassNames.has(props.className)) {
    return <PrismCodeBlock showLineNumbers {...props} />;
  }
  return <D2CodeBlock key={props.className} {...props} />;
}

// A route can contain many code examples. Share one request across all
// visible blocks. The exact source check also covers stale caches and edits.
let lastPage;
async function preparedColors(pathname, scope, code) {
  if (process.env.NODE_ENV !== "production") return;
  const url = pathname.replace(/\/?$/, "/code-colors.json");
  if (lastPage?.url !== url) {
    lastPage = {
      url,
      data: fetch(url)
        .then((r) => r.json())
        .catch(() => null),
    };
  }
  return findColors(await lastPage.data, scope, code);
}

function D2CodeBlock(props) {
  const { pathname } = useLocation();
  const isBrowser = useIsBrowser();
  const isAscii = props.className === "language-ascii";
  const scope = grammarScopes.get(props.className);

  const [isExpanded, setIsExpanded] = React.useState(!props.expandeable);
  const toggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };
  const container = React.useRef(null);
  const [loaded, setLoaded] = React.useState(null);
  const result =
    loaded && loaded.scope === scope && loaded.code === props.children ? loaded : null;
  const tmGrammar = result?.grammar;
  const [message, setMessage] = React.useState("");
  const code = props.children;
  const showPlayground = props.className === "language-d2" && !props.hidePlaygroundLink;
  const hasActions = !props.hideCopyButton || showPlayground;
  const playground = React.useMemo(
    () => showPlayground && playgroundURL(code, props.layout, { ascii: props.ascii }),
    [showPlayground, code, props.layout, props.ascii]
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Copied");
    } catch {
      setMessage("Select and copy manually");
    }
  }

  React.useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  React.useEffect(() => {
    if (!scope) return;

    // Keep the source readable and searchable, but avoid fetching WASM or
    // tokenizing code in closed disclosures or far below the viewport.
    let active = true;
    const load = async () => {
      try {
        const colors = await preparedColors(pathname, scope, code);
        if (!active) return;
        // Development, a missing file or a new example can still use
        // the existing grammar loader in the browser.
        const grammar = colors ? null : await initTextMateGrammar(scope);
        if (active) setLoaded({ scope, code, colors, grammar });
      } catch (e) {
        console.error(e);
      }
    };
    let observer;
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            load();
          }
        },
        { rootMargin: "400px 0px" }
      );
      observer.observe(container.current);
    } else {
      load();
    }
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [pathname, scope, code]);

  let preStyle = {
    position: "relative",
    lineHeight: isAscii ? 1.1 : "var(--code-line-height, 25px)",
    // Just a large enough value to fit all
    maxHeight: isExpanded ? "6000px" : "200px",
    overflowX: "auto",
    overflowY: isExpanded ? "auto" : "hidden",
    transition: "max-height 1s ease",
  };
  const { colorMode } = docusaurusThemeCommon.useColorMode();
  const theme = themes[colorMode];
  const prepared = result?.colors?.[colorMode];
  const frame = {
    border: colorMode === "light" ? "solid #dee1eb 1px" : "solid #606770 1px",
    backgroundColor: theme.colors["editor.background"],
  };
  if (!hasActions) Object.assign(preStyle, frame);

  const children = [];
  if (tmGrammar) {
    tmRegistry.setTheme(theme);
    tmRegistry.ruleStack = vscTextMate.INITIAL;
  }

  // Keep text diagrams on a single character grid without a line number gutter.
  // Send the source as plain text and add line numbers only after hydration.
  const plain = !isBrowser || isAscii;
  const lines = plain ? [] : code.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i == lines.length - 1 && line === "") {
      continue;
    }

    children.push(
      <span
        style={{
          color: theme.colors["editorLineNumber.foreground"],
          marginRight: "20px",
          userSelect: "none",
          textAlign: "right",
          width: lines.length > 9 ? "20px" : undefined,
        }}
        className="CodeBlock--LineNumber"
        aria-hidden="true"
        key={`ln-${i}`}
      >
        {i + 1}
      </span>
    );

    children.push(
      <span key={`line-${i}`}>
        {prepared
          ? renderTokens(line, prepared.lines[i], prepared.colors)
          : tmGrammar
          ? highlightLine(tmGrammar, line)
          : line}
      </span>
    );

    if (i < lines.length - 1) {
      children.push(<br key={`br-${i}`} />);
    }
  }

  return (
    <section
      ref={container}
      style={hasActions ? frame : undefined}
      className={clsx("CodeBlock", props.containerClassName, {
        ascii: isAscii,
        "single-line": !isAscii && !code.trimEnd().includes("\n"),
        "with-actions": hasActions,
        expanded: isExpanded,
        expandeable: props.expandeable,
      })}
    >
      {hasActions && (
        <div className="CodeBlock--Actions">
          {playground && (
            <a
              className="PlaygroundLink"
              href={playground}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open in Playground"
            >
              <span className="CodeBlock--Hint" aria-hidden="true">
                Open in Playground
              </span>
              <ExternalLink aria-hidden="true" />
            </a>
          )}
          {!props.hideCopyButton && (
            <button
              className="Copy"
              type="button"
              disabled={!isBrowser}
              onClick={copy}
              aria-label="Copy to clipboard"
            >
              <span
                className="CodeBlock--Hint"
                aria-hidden="true"
                data-active={!!message}
              >
                {message || "Copy to clipboard"}
              </span>
              {message === "Copied" ? (
                <CheckCircle aria-hidden="true" />
              ) : (
                <Clipboard aria-hidden="true" />
              )}
            </button>
          )}
          <span className="CodeBlock--Status" role="status">
            {message}
          </span>
        </div>
      )}
      <pre
        data-d2-scope={scope}
        style={preStyle}
        tabIndex={props.tabIndex}
        aria-label={props["aria-label"]}
      >
        {plain ? code : children}
      </pre>
      {props.expandeable && (
        <div className="ExpandToggleWrapper">
          <button
            className="ExpandToggle"
            type="button"
            aria-expanded={isExpanded}
            onClick={toggleExpand}
          >
            {isExpanded ? "See less" : "See more"}
          </button>
        </div>
      )}
    </section>
  );
}

const tmGrammars = new Map();
let tmRegistry;

async function initTextMateGrammar(scope) {
  let g = tmGrammars.get(scope);
  if (g) {
    return await g;
  }

  if (!tmRegistry) {
    tmRegistry = newTextMateRegistry();
  }
  tmRegistry = await tmRegistry;

  g = tmRegistry.loadGrammar(scope);
  tmGrammars.set(scope, g);
  g = await g;
  tmGrammars.set(scope, g);
  return g;
}

async function newTextMateRegistry() {
  const resp = await fetch(onigWasm);
  await vscOniguruma.loadWASM(resp);

  return new vscTextMate.Registry({
    onigLib: vscOniguruma,
    loadGrammar: async (scope) => {
      switch (scope) {
        case "source.json":
          return parseRawGrammar(jsonGrammar);
        case "source.yaml":
          return parseRawGrammar(yamlGrammar);
        case "source.js":
          return parseRawGrammar(jsGrammar);
        case "source.go":
          return parseRawGrammar(goGrammar);
        case "source.shell":
          return parseRawGrammar(shGrammar);
        case "source.d2":
          return parseRawGrammar(d2Grammar);
        case "text.html.markdown.d2":
          return parseRawGrammar(markdownGrammar);
      }

      return undefined;
    },
  });
}

async function parseRawGrammar(path) {
  // Small grammars can be inlined as data URLs without a .json extension.
  return (await fetch(path)).json();
}

async function fetch(path) {
  const resp = await window.fetch(path);
  if (!resp.ok) {
    throw new Error(`fetching ${path} failed: ${resp.status} ${resp.statusText}`);
  }
  return resp;
}

const fontStyles = {
  "-1": "inherit",
  0: "normal",
  1: "italic",
  2: "bold",
  3: "underline",
};

function highlightLine(tmGrammar, line) {
  const colorMap = tmRegistry.getColorMap();
  const res = tmGrammar.tokenizeLine2(line, tmRegistry.ruleStack);
  tmRegistry.ruleStack = res.ruleStack;
  return renderTokens(line, res.tokens, colorMap);
}

function renderTokens(line, tokens, colorMap) {
  const children = [];
  for (let j = 0; j < tokens.length; j += 2) {
    let style = {};
    const tokenStart = tokens[j];
    const tokenMeta = tokens[j + 1];

    let tokenEnd = line.length;
    if (j + 2 < tokens.length) {
      // The token ends at the beginning of the next token.
      tokenEnd = tokens[j + 2];
    }

    const token = line.substring(tokenStart, tokenEnd);
    const fontStyleIndex =
      (tokenMeta & metadataConsts.FONT_STYLE_MASK) >>> metadataConsts.FONT_STYLE_OFFSET;
    const foregroundIndex =
      (tokenMeta & metadataConsts.FOREGROUND_MASK) >>> metadataConsts.FOREGROUND_OFFSET;
    const backgroundIndex =
      (tokenMeta & metadataConsts.BACKGROUND_MASK) >>> metadataConsts.BACKGROUND_OFFSET;

    style.color = colorMap[foregroundIndex];
    style.backgroundColor = colorMap[backgroundIndex];

    const fontStyle = fontStyles[fontStyleIndex];
    switch (fontStyle) {
      case "bold":
        style.fontWeight = fontStyle;
        break;
      case "underline":
        style.textDecoration = fontStyle;
        break;
      default:
        style.fontStyle = fontStyle;
        break;
    }
    children.push(
      <span key={`token-${j}`} style={style}>
        {token}
      </span>
    );
  }
  return children;
}
