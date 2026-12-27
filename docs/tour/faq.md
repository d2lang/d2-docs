---
description: "Compare D2 with other diagramming tools and find answers about browser support, telemetry, layouts and interactive SVGs."
---

# Frequently asked questions (FAQ)

* [General](#general)
  + [How does this compare to Mermaid, Graphviz, PlantUML?](#how-does-this-compare-to-mermaid-graphviz-plantuml)
  + [Is this designed for small diagrams or complex ones?](#is-this-designed-for-small-diagrams-or-complex-ones)
  + [Does the D2 CLI collect telemetry?](#does-the-d2-cli-collect-telemetry)
  + [Does D2 need a browser to run?](#does-d2-need-a-browser-to-run)
  + [Can D2 run in a browser?](#can-d2-run-on-a-browser)
  + [Can I use D2 online?](#can-i-use-d2-online)
* [Layouts](#layouts)
  + [Can an object be part of more than one container?](#can-an-object-be-part-of-more-than-1-container)
  + [Can I specify ports?](#can-i-specify-ports)
  + [Can I connect to another connection?](#can-i-connect-to-another-connection)
* [Exports](#exports)
  + [No interactivity in SVG export](#no-interactivity-in-svg-export)

## General

### How does this compare to Mermaid, Graphviz, PlantUML?

[Text to Diagram](https://text-to-diagram.com) compares the syntax and
rendered output of several diagramming tools side by side.

### Is this designed for small diagrams or complex ones?

Both. You can draw a small diagram in a few lines. For a larger project,
use [imports](./imports.md) to split the source into files and
[layers](./layers.md) to show different levels of detail.

D2 limits how much work a diagram can generate. See
[expansion limits](./troubleshoot.md#my-diagram-exceeds-an-expansion-limit)
if a large diagram fails to compile.

### Does the D2 CLI collect telemetry?

No. The CLI can render a diagram offline using local assets. By default,
it fetches remote images referenced by your diagram to include them in
the output. For SVG, use `--bundle=false` to keep those images as links.

### Does D2 need a browser to run?

No, D2 can run entirely server-side.

### Can D2 run in a browser? {#can-d2-run-on-a-browser}

Yes. The [D2 Playground](https://play.d2lang.com/) runs D2 in the browser using
WebAssembly. To render diagrams in your own app, see [D2.js](/tour/d2js/).

### Can I use D2 online?

[https://play.d2lang.com](https://play.d2lang.com)

## Layouts

### Can an object be part of more than one container? {#can-an-object-be-part-of-more-than-1-container}

No. Each shape has one parent. For example, `east.api` and `west.api`
are separate shapes even though both have the label `api`. See the
[discussion about overlapping containers](https://github.com/d2lang/d2/discussions/328).

### Can I specify ports?

Yes. Declare a [port](./ports.md) with `api.http.shape: port`,
then connect to it with `client -> api.http`.

### Can I connect to another connection?

Yes. You can use a [connection reference](./connections.md#referencing-connections)
on either end of an arrow.

```d2
client -> api
(client -> api)[0] -> log
```

See [Connections on connections](./connecting-to-connections.md).

## Exports

### No interactivity in SVG export

SVG exports can have some interactive elements when using links and tooltips. However,
interactivity in SVG can be disabled depending on environment. There are several ways to
include SVGs on a web page.

When the browser treats an SVG as an image, links and tooltips are inactive.

<table>
  <thead>
    <tr>
      <th>Embedding Method</th>
      <th>Link Clickable</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Inline SVG (&lt;svg&gt;)</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>&lt;img&gt; tag</td>
      <td>No</td>
    </tr>
    <tr>
      <td>&lt;object&gt; tag</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>&lt;iframe&gt; tag</td>
      <td>Yes</td>
    </tr>
    <tr>
      <td>CSS background image</td>
      <td>No</td>
    </tr>
    <tr>
      <td>&lt;embed&gt; tag</td>
      <td>Yes</td>
    </tr>
  </tbody>
</table>
