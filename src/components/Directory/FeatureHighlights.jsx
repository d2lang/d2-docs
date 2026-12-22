import React from "react";

import Features from "@site/src/components/Features/Features";

import Sketch from "@site/static/blog/sketch/main.svg?inline";
import Animations from "@site/static/img/generated/johnwick.svg?inline";
import Latex from "@site/static/img/generated/text-2.svg?inline";
import Language from "@site/static/img/generated/language.svg?inline";
import Code from "@site/static/img/generated/code.svg?inline";
import Markdown from "@site/static/img/screenshots/markdown-2.webp";
import Tables from "@site/static/img/generated/tables-3.svg?inline";

import Themes from "@site/static/img/screenshots/themes/theme_overview.webp";

const featureHighlights = [
  {
    title: "Production-ready themes",
    description:
      "Themes by professional designers, each unique. Effortlessly ready for blogs, wikis, and presentations.",
    src: Themes,
    href: "/tour/themes/",
  },
  {
    title: "Sketch mode",
    description: "Our take on a beautiful, hand-drawn aesthetic.",
    svg: Sketch,
    href: "/tour/sketch/",
  },
  {
    title: "Animations",
    description: "Loop through boards and animate changes between steps.",
    svg: Animations,
    href: "/tour/animation/",
  },
  {
    title: "LaTeX",
    description: "Perfect for academic use and research papers.",
    svg: Latex,
    href: "/tour/text/#latex",
  },
  {
    title: "Any language",
    description:
      "Make diagrams in English, Chinese, French, or even emojis, D2 supports almost all languages.",
    svg: Language,
    href: "/tour/text/#most-languages-are-supported",
  },
  {
    title: "Code snippets",
    description:
      "Made for software diagrams. Syntax highlighted code right in the diagram.",
    svg: Code,
    href: "/tour/text/#code",
  },
  {
    title: "Markdown",
    description: "Include longform explanations with Markdown.",
    src: Markdown,
    href: "/tour/text/#standalone-text-is-markdown",
  },
  {
    title: "Tables",
    description: "Show structured data like SQL tables.",
    svg: Tables,
    href: "/tour/sql-tables/",
  },
];

const FeatureHighlights = () => {
  return <Features features={featureHighlights} />;
};

export default FeatureHighlights;
