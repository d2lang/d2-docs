---
description: "Render D2 diagrams in a browser or Node.js. Install the JavaScript package, create an SVG and reuse a layout."
sidebar_label: Getting started
pagination_next: tour/d2js-imports
---

# D2.js

D2.js bundles the D2 engine as WebAssembly for browsers and Node.js.
In a browser, it renders diagrams locally in a worker. The
[D2 Playground](https://play.d2lang.com/) uses it this way.

## Install

```bash
npm install @d2lang/d2
```

For the nightly build, use `npm install @d2lang/d2@nightly`. A new nightly is
published on days when D2.js or its WebAssembly engine changes.
[D2.js 0.5.2](../releases/0.12.2.md#d2js) bundles D2 v0.12.2 and defaults
to Dagre. To use TALA in both 0.5.2 and the 1.0 development builds, pass
`{ layout: "tala" }` to `renderSVG()` as the second argument.

## Render a diagram

`renderSVG()` takes D2 source and returns an SVG string.

### Node.js

Save this as `diagram.mjs`.

```js
import { D2 } from "@d2lang/d2";

const d2 = new D2();
try {
  const svg = await d2.renderSVG("client -> server");
  console.log(svg);
} finally {
  await d2.dispose();
}
```

Run `node diagram.mjs > diagram.svg` and open `diagram.svg` in your browser.

### Browser

Save this as `index.html` to display the SVG without a bundler.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>D2.js example</title>
<img id="diagram" alt="Client connects to server">
<script type="module">
  import { D2 } from "https://esm.sh/@d2lang/d2";

  const d2 = new D2();
  try {
    const svg = await d2.renderSVG("client -> server");
    document.querySelector("#diagram").src =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  } finally {
    await d2.dispose();
  }
</script>
</html>
```

Run `python3 -m http.server 8000` in the same directory and open
`http://localhost:8000` to see the diagram.

Reuse the D2 instance when rendering multiple diagrams and call `dispose()` when
you're done.

## Work with D2 source

If you need to inspect a diagram, split `renderSVG()` into two calls.

```js
const source = "client -> server";
const { graph, diagram, renderOptions } = await d2.compile(source);
const svg = await d2.render(diagram, renderOptions);
```

Use `graph` to read the objects and their attributes, and `diagram` to get
their positions after layout. Pass `renderOptions` to keep the theme and
other settings from the source.

| To | Use |
| --- | --- |
| Check the source and [imports](./d2js-imports.md) without running layout | `await d2.validate(source)` |
| [Format the source](/tour/auto-formatter/) | `await d2.format(source)` |
| Add an accessible title and description | `await d2.renderSVG(source, { title, description })` |
| Share a Playground link | `"https://play.d2lang.com/?script=" + await d2.encode(source)` |

See the [D2.js reference](https://github.com/d2lang/d2/tree/master/d2js/js#readme)
for all options.

## Editor and layout options

### Choose a layout

Set [`layout`](./layouts.md) in the D2 source. This lets you use a different
layout in each container.

```js
const { graph, diagram } = await d2.compile(`
replicas: {
  layout: cycle {center: router}
  router -> A
  router -> B
  router -> C
}`);

const replicas = graph.objects.find(obj => obj?.id === "replicas");
console.log(replicas.attributes.layout.value); // "cycle"
console.log(replicas.attributes.cycle.center); // "router"
console.log(diagram.hasCycleLayout); // true
```

Leave the JavaScript option `layout` out unless you want to specify an
engine for the whole diagram, e.g. `{ layout: "tala" }`.

For a [grid](./grid-diagrams.md), `attributes.gridMap` gives you the
zero-based positions and spans in a map. `attributes.gridSizing` holds the
weights (`widths: fit 2 1` becomes `[0, 2, 1]`). For pixel sizes, use `diagram.shapes`.

### Reuse a layout

If you're building an editor, [TALA](./tala.md) can skip layout for changes
like recoloring a shape. Pass `layoutCache: true` to each `renderSVG()` or
`compile()` call on the same instance.

```js
const options = { layout: "tala", layoutCache: true };
await d2.renderSVG("client -> server\nclient.style.fill: red", options);
const svg = await d2.renderSVG("client -> server\nclient.style.fill: blue", options);
```

D2 caches up to four layouts for single boards without grids or sequences.
Omit `layoutCache` on the next compile or call `dispose()` to clear the cache.

### Fit a sequence diagram

To [fit a column](./sequence-diagrams.md#fit-a-column), pass `sequenceWidth`
to `compile()` or `renderSVG()`. Use a positive whole number of pixels before
scaling, including padding (24 pixels per side by default).

```js
const source = `layout: sequence
Client -> API: Request an export of every transaction in the last ninety days`;
const { diagram, renderOptions } = await d2.compile(source, { sequenceWidth: 360 });
const svg = await d2.render(diagram, renderOptions);

for (const c of diagram.connections) {
  if (c.sequenceRole !== "message") continue;
  console.log(c.sequenceNumberText ?? c.sequenceNumber, c.wrappedLabel ?? c.label);
}
```

When D2 wraps a message or auto-sized note, `label` keeps the original text.
`sequenceNumber` counts messages in send order. A [branch](./sequence-diagrams.md#options-and-branched-groups) can
display a number like `2b` instead.

To fit just one board, pass
`{ target: "scenarios.delayed", sequenceWidth: 360 }` at compile time.
Use `target: ""` for the root. Multiple boards share a canvas.

### Inspect connection endpoints

A connection can start or end on a [shape](./shapes.md), a [port](./ports.md)
or [another connection](./connecting-to-connections.md). Check each end separately.

```js
const { graph, diagram } = await d2.compile(`
Payments.charge.shape: port
Checkout -> Payments.charge
(Checkout -> Payments.charge)[0] -> Audit`);

const byID = items => new Map(items.map(item => [item.id, item]));
const shapes = byID(diagram.shapes);
const connections = byID(diagram.connections);
for (const c of diagram.connections) {
  const from = (c.srcIsConnection ? connections : shapes).get(c.src);
  const to = (c.dstIsConnection ? connections : shapes).get(c.dst);
  console.log(from, to);
}
```

Ports are shapes with their own IDs, e.g. `Payments.charge`. Read `portMarker`
for the rendered icon. To get the settings as written in D2, look in
`graph.objects`. The compiler stores `shape.icon` in `attributes.port.marker`
and `shape.side` in `attributes.port.side`.
