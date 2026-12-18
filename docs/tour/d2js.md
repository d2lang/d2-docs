---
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
For changes in each version, see the [D2 release notes](/releases/intro/).

## Render a diagram

`renderSVG()` takes D2 source and returns an SVG string.

### Node.js

Save this as `diagram.mjs`. Use the [`layout` keyword](./layouts.md) in your
D2 source to arrange shapes.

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

To inspect the diagram before rendering, call `compile()` and pass its
`diagram` and `renderOptions` to `render()`. This preserves settings from
the source, such as the theme.

```js
const { graph, diagram, renderOptions } = await d2.compile(source);
const svg = await d2.render(diagram, renderOptions);
```

Use `await d2.validate(source)` to check D2 source and virtual imports without running
layout, `await d2.format(source)` to [format D2](/tour/auto-formatter/) in an editor, and
`title` / `description` in `renderSVG()` or `render()` options to emit accessible SVG
metadata.
To share it in the Playground, put the result of `await d2.encode(source)` in the
URL’s `script` parameter. See the [D2.js reference](https://github.com/d2lang/d2/tree/master/d2js/js#readme)
for examples and options.

## Editor and layout options

The examples below use a D2.js build with D2 v0.12.0 or later. Start with
`const d2 = new D2()` and call `await d2.dispose()` when you're done.

### Reuse a layout

If you're building an editor, pass `layoutCache: true` on each `compile()` or
`renderSVG()` call on the same D2 instance. Here, [TALA](./tala.md) can reuse
the positions and routes when the client changes color.

```js
const options = { layout: "tala", layoutCache: true };
await d2.renderSVG("client -> server\nclient.style.fill: red", options);
const svg = await d2.renderSVG("client -> server\nclient.style.fill: blue", options);
```

The cache is off by default. It keeps up to four recent TALA layouts for
single boards without grids or sequence diagrams. Omit `layoutCache` on the
next compile or call `dispose()` to clear it.

### Fit a sequence diagram

Pass `sequenceWidth` to `compile()` or `renderSVG()` to
[fit a sequence diagram into a column](./sequence-diagrams.md#fit-a-column).
The width is a positive whole number of pixels before scaling, including
padding (24 pixels per side by default).

```js
const source = `layout: sequence
Client -> API: Request an export of every transaction in the last ninety days`;
const svg = await d2.renderSVG(source, { sequenceWidth: 360 });
```

D2 wraps plain messages and auto-sized notes. In the compiled diagram,
`label` keeps the original text. Use `message.wrappedLabel ?? message.label`
to read a message as displayed.

For one board in a larger diagram, pass `target` at compile time, e.g.
`{ target: "scenarios.delayed", sequenceWidth: 360 }`. Use `target: ""` for
the root alone. Multi-board exports keep their shared canvas.

### Inspect connection endpoints

In `diagram.connections`, `src` and `dst` usually identify shapes on the same
board. A [port](./ports.md) has its own shape ID, e.g. `payments.charge`.
Read `portMarker` on the shape to see the resolved value of `shape.icon`.
In `graph.objects`, the corresponding object stores the icon in
`attributes.port.marker` and the side in `attributes.port.side`, including `"auto"`.

When a [connection starts or ends on another connection](./connecting-to-connections.md),
check each end separately. If `srcIsConnection` is true, look up `src` in
`diagram.connections`. The same applies to `dstIsConnection` and `dst`.
