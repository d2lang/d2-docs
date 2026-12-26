import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import type { Experiments as RspackExperiments } from "@rspack/core";
import { themes } from "prism-react-renderer";
import { ruleNotes } from "./src/components/Grammar/ruleNotes";

const editing =
  process.env.NODE_ENV === "development" && process.env.D2_DOCS_EDITOR === "1";

const config: Config = {
  title: "D2 Documentation",
  tagline: "D2 is a modern DSL that turns text to diagrams.",
  url: "https://d2lang.com",
  baseUrl: "/",
  onBrokenLinks: "throw",
  markdown: {
    hooks: { onBrokenMarkdownLinks: "warn" },
    mdx1Compat: { comments: true, headingIds: true, admonitions: true },
  },
  favicon: "img/favicon.ico",
  trailingSlash: true,

  future: {
    faster: true,
    v4: true,
  },

  headTags: [
    {
      tagName: "script",
      attributes: {
        type: "application/ld+json",
      },
      innerHTML: JSON.stringify({
        "@context": "https://schema.org/",
        "@type": "SoftwareApplication",
        name: "D2",
        description: "A modern DSL that turns text to diagrams",
        url: "https://d2lang.com",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Cross-platform",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        author: {
          "@type": "Organization",
          name: "D2",
          url: "https://d2lang.com",
        },
        sameAs: ["https://github.com/d2lang/d2", "https://discord.com/invite/pbUXgvmTpU"],
      }),
    },
    {
      tagName: "link",
      attributes: {
        rel: "manifest",
        href: "/manifest.json",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://DWAXJIMTZU-dsn.algolia.net",
      },
    },
  ],

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
          breadcrumbs: false,
          ...(editing && {
            beforeDefaultRemarkPlugins: [require("./scripts/editor/page.cjs").remark],
          }),
        },
        blog: {
          showReadingTime: true,
          readingTime: ({ content, frontMatter, defaultReadingTime }) =>
            frontMatter.hide_reading_time ? undefined : defaultReadingTime({ content }),
          blogTitle: "D2 Blog",
          blogDescription:
            "Latest news, updates, and tutorials about D2 - the modern text-to-diagram language",
          blogSidebarCount: "ALL",
          blogSidebarTitle: "Recent Posts",
          feedOptions: {
            type: "all",
            title: "D2 Blog Feed",
            description: "Stay updated with the latest D2 news and tutorials",
            copyright: `Copyright © 2026 D2 contributors.`,
            language: "en",
          },
        },
        theme: {
          customCss: ["./src/styles/custom.scss"],
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "img/opengraph.png",
    metadata: [
      {
        name: "keywords",
        content:
          "diagrams, software architecture, text to diagram, graphviz alternative, mermaidjs alternative, plantuml alternative, d2 language, d2lang, sequence diagrams, flowcharts",
      },
      {
        name: "author",
        content: "D2 contributors",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:site_name",
        content: "D2 Documentation",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
    docs: {
      sidebar: {
        hideable: true,
      },
    },
    navbar: {
      logo: {
        alt: "D2",
        src: "img/logo.png",
        srcDark: "img/logo_dark.png",
        href: "/",
      },
      items: [
        {
          type: "doc",
          docId: "tour/intro",
          position: "left",
          label: "Tour",
        },
        {
          to: "blog",
          label: "Blog",
          position: "left",
        },
        {
          to: "/examples/overview/",
          activeBasePath: "/examples/",
          position: "left",
          label: "Examples",
        },
        {
          type: "doc",
          docId: "releases/intro",
          position: "left",
          label: "Releases",
        },
        {
          href: "https://play.d2lang.com",
          position: "right",
          label: "Playground",
        },
        {
          type: "custom-iconLink",
          position: "right",
          icon: {
            alt: "github logo",
            src: `/logos/github.svg`,
            href: "https://github.com/d2lang/d2",
            target: "_blank",
          },
        },
        {
          type: "custom-iconLink",
          position: "right",
          icon: {
            alt: "discord logo",
            src: `/logos/discord.svg`,
            href: "https://discord.com/invite/pbUXgvmTpU",
            target: "_blank",
          },
        },
      ],
    },
    colorMode: {
      defaultMode: "light",
      disableSwitch: true,
      respectPrefersColorScheme: true,
    },
    prism: {
      additionalLanguages: ["bash"],
      theme: {
        ...themes.vsLight,
        styles: [
          ...themes.vsLight.styles,
          { types: ["attr-name"], style: { color: "#a31515" } },
          { types: ["attr-value"], style: { color: "#0451a5" } },
          { types: ["function"], style: { color: "#795e26" } },
        ],
      },
      darkTheme: themes.dracula,
    },
    footer: {
      copyright: `Copyright © 2026 D2 contributors.`,
    },
    algolia: {
      appId: "DWAXJIMTZU",
      apiKey: "5c73ff6e63896f9a247aecc8dcecb0ef",
      indexName: "d2lang",
    },
  } satisfies Preset.ThemeConfig,

  themes: editing ? [require.resolve("./scripts/editor/plugin.cjs")] : [],
  clientModules: [require.resolve("./src/prefetch.mjs")],
  plugins: [
    require.resolve("./scripts/code-colors.cjs"),
    [require.resolve("./scripts/llms.cjs"), { ruleNotes }],
    "docusaurus-plugin-sass",
    [
      "@docusaurus/plugin-client-redirects",
      {
        fromExtensions: ["html", "htm"],
        // Keep links to retired translations pointing to the English pages.
        createRedirects: (existingPath: string) => [
          `/ko${existingPath}`,
          `/zh-cn${existingPath}`,
        ],
        redirects: [
          {
            to: "/examples/overview/",
            // These pages also had translated and HTML aliases. The redirect
            // forwards old #example-... fragments to the gallery.
            from: [
              "/examples",
              ...["tala", "dagre", "elk"].flatMap((engine) => {
                const page = `/examples/${engine}`;
                return [
                  page,
                  `${page}.html`,
                  `${page}.htm`,
                  `/ko${page}`,
                  `/zh-cn${page}`,
                ];
              }),
            ],
          },
          {
            to: "/blog/tala-is-open-source/",
            from: ["/blog/tala-layouts/"],
          },
          {
            to: "/tour/intro/",
            from: ["/tour"],
          },
        ],
      },
    ],
    (ctx) => ({
      name: "d2-assets",
      configureWebpack(config, isServer) {
        // Inline D2 markup needs its original classes, links and animations.
        // Match before SVGR so the two loaders never process the same SVG.
        const svg = config.module.rules.find(
          (rule) => String(rule.test) === String(/\.svg$/i)
        );
        if (!svg?.oneOf) {
          throw new Error("Expected Docusaurus to configure an SVG rule with SVGR");
        }
        const inlineSvg = require.resolve("./scripts/inline-svg.cjs");
        // Rspack can reuse the previous SVG markup when only the loader changes.
        const cache = (config.experiments as RspackExperiments | undefined)?.cache;
        if (typeof cache === "object" && cache?.type === "persistent") {
          (cache.buildDependencies ??= []).push(inlineSvg);
        }
        svg.oneOf.unshift({
          resourceQuery: /^\?inline$/,
          type: "asset/source",
          use: [
            {
              loader: inlineSvg,
              options: { baseUrl: ctx.baseUrl, emitFiles: !isServer },
            },
          ],
        });
        return {
          module: {
            rules: [
              {
                test: /\.wasm$/,
                type: "asset",
                generator: { filename: "assets/syntax/[contenthash][ext]" },
              },
              {
                test: /\.d2/,
                type: "asset/source",
              },
              {
                test: /[\\/]examples[\\/]ascii[\\/][^\\/]+\.txt$/,
                type: "asset/source",
              },
              {
                test: /\.ebnf$/,
                type: "asset/source",
              },
              {
                test: new RegExp(`d2-vscode/syntaxes/.*\.json$`),
                type: "asset",
                generator: { filename: "assets/syntax/[contenthash][ext]" },
              },
              {
                test: new RegExp(`shiki/languages/.*\.json$`),
                type: "asset",
                generator: { filename: "assets/syntax/[contenthash][ext]" },
              },
            ],
          },
        };
      },
    }),
  ],

  scripts: editing
    ? []
    : [
        {
          src: "https://d2lang.com/js/script.js",
          defer: true,
          "data-domain": "d2lang.com",
        },
      ],
};

export default config;
