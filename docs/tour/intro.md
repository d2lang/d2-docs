---
description: "Turn text into a diagram with D2. Run the CLI, see the SVG it creates and watch the diagram update as you edit the source."
sidebar_label: What is D2
pagination_next: tour/experience
---
import CodeBlock from '@theme/CodeBlock';
import ScreenCast from '@site/src/components/ScreenCast';
import Example from '@site/static/bespoke-d2/terminal-theme.d2';

# D2 Tour

**D2** is a diagram scripting language that turns text to diagrams. It stands for
**Declarative Diagramming**. Declarative, as in, you describe what you want diagrammed, it
generates the image.

For example, download the CLI, create a file named `input.d2`, copy paste the following,
run this command, and you get the image below.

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

You can finish this tour in about 5-10 minutes, and at the end, there's a cheat sheet you
can download and refer to. If you want just the bare essentials, [Getting Started](./hello-world.md) takes
~2 mins.

:::info
The source code for D2 is hosted here:
[https://github.com/d2lang/d2](https://github.com/d2lang/d2).

The source code for these docs are here:
[https://github.com/d2lang/d2-docs](https://github.com/d2lang/d2-docs).
:::

:::info
Select **Open in Playground** on a D2 snippet to edit it. A few snippets, such as
those that use imports, need files on your computer.
:::
