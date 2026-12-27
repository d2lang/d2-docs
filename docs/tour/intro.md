---
description: "Turn text into a diagram with D2. Run the CLI, see the SVG it creates and watch the diagram update as you edit the source."
sidebar_label: What is D2
pagination_next: tour/experience
---
import CodeBlock from '@theme/CodeBlock';
import ScreenCast from '@site/src/components/ScreenCast';
import Example from '@site/static/bespoke-d2/terminal-theme.d2';

# D2 Tour

**D2** stands for **Declarative Diagramming**. Describe the objects and
connections in text and D2 draws the diagram.

This tour covers D2 1.0. Check your CLI with `d2 --version`.
If your installer still gives you D2 0.x, you can
[build from source](./install.md#install-from-source) to try the new syntax.
See [Migrating to D2 1.0](./migrating-to-1-0.md) for changes to existing diagrams.

[Install the CLI](./install.md), copy the example below into `input.d2`
and run this command to generate `input.svg`.

```sh
d2 --dark-theme=200 --pad 0 input.d2
```

<DiagramZoom name="Terminal theme">
<div style={{width: "100%"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/terminal-theme.svg?inline')}}></div>
</DiagramZoom>

<CodeBlock className="language-d2">
    {Example}
</CodeBlock>

## Using the CLI watch mode

<ScreenCast
  alt="D2 CLI watch mode updates the diagram as you edit the source"
  src={require('@site/static/img/screenshots/cli.mp4').default}
  webm={require('@site/static/img/screenshots/cli.webm').default}
  poster={require('@site/static/img/screenshots/cli.webp').default}
  width={1440}
  height={802}
/>

Start with [Hello World](./hello-world.md) for the basics. Keep the
[cheat sheet](./cheat-sheet.md) handy as you explore.

:::info
The source for [D2](https://github.com/d2lang/d2) and
[these docs](https://github.com/d2lang/d2-docs) is on GitHub.
:::

:::info
Select **Open in Playground** on a D2 snippet to edit it. A few snippets, such as
those that use imports, need files on your computer.
:::
