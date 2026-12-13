import CodeBlock from '@theme/CodeBlock';
import PortAnatomy from '@site/src/components/PortAnatomy';
import Orders from '@site/static/bespoke-d2/ports-orders.d2';
import Sides from '@site/static/bespoke-d2/ports-sides.d2';
import Decision from '@site/static/bespoke-d2/ports-decision.d2';

# Ports

A **port** gives a connection a named place to land on the edge of a shape.
Follow the ports below to see how D2 draws this very diagram.

<PortAnatomy>
<a href="/img/generated/anatomy.svg" target="_blank" rel="noopener noreferrer"><img src="/img/generated/anatomy.svg" width="2442" height="1263" alt="D2 compiles anatomy.d2, measures the graph, places boxes with TALA, reconnects the saved pins and wires, then exports shapes and connections to render anatomy.svg." /></a>
</PortAnatomy>

<a href="/img/generated/anatomy.svg" target="_blank" rel="noopener noreferrer">Open full-size SVG</a> · <a href="/bespoke-d2/anatomy.d2" download="anatomy.d2">Download anatomy.d2</a>

Look at the blue **sized** tab on the left edge of the layout box.
From outside, `prepare.size -> layout.in` delivers the measured graph.
Inside, `in -> collect.graph` passes it to the first operation.
Both connections meet at the same port.

To render these examples, use a build that includes [named ports](https://github.com/d2lang/d2/pull/3368). D2 v0.11.0 reports `unknown shape "port"`.

## Give a service an interface

Declare a child with `shape: port`. Connect to it by its key, just as you
would connect to a [shape inside a container](./containers.md).

<CodeBlock className="language-d2" hidePlaygroundLink>{Orders}</CodeBlock>

<img src="/img/generated/ports-orders.svg" width="849" height="189" style={{height: "auto"}} alt="Web and Mobile share the POST /orders input. Inside Orders, Validate connects that input to the order.created output, which feeds Fulfillment." />

Both clients use `orders.submit`. You can rename the label `POST /orders`
without changing either connection.

Try removing `submit -> Validate -> created`. Now all you see of Orders is
its interface. The three external connections still work. You can also
replace Validate with a whole pipeline and keep the same interface.

## Choose a side and a marker

By default, inputs face upstream and outputs face downstream. With
`direction: right`, inputs go on the left and outputs on the right.
With the default downward flow, they go on the top and bottom.
An arrow from a port to a child counts as an input. If the counts tie,
or the port is unused, D2 uses the output side.

Set `side` and `marker` inside `shape: port` to control individual ports.

<CodeBlock className="language-d2" hidePlaygroundLink>{Sides}</CodeBlock>

<img src="/img/generated/ports-sides.svg" loading="lazy" width="571" height="413" style={{height: "auto"}} alt="Mixer has a square at Mic on the left, a caption alone at Aux on top, a Live tab on the right and an unlabeled square leading to Headphones below." />

| Option | Values | Default |
| --- | --- | --- |
| `shape.side` | `auto`, `left`, `right`, `top`, `bottom` | `auto` |
| `shape.marker` | `square`, `tab`, `none` | `square`, or `none` for an empty label |

A `tab` puts the label across the border. With `none`, the caption still
appears. To draw just the socket, give it an empty label and set
`marker: square`, like `cue` above.

## Anchor a branch without drawing a socket

An empty label with no explicit marker makes an invisible port. Here the two answers
stay on different sides of the diamond, even if you change the next steps.

<CodeBlock className="language-d2" hidePlaygroundLink>{Decision}</CodeBlock>

<img src="/img/generated/ports-decision.svg" loading="lazy" width="516" height="234" style={{height: "auto"}} alt="The Yes branch leaves the right point of the Valid? diamond. The No branch leaves the bottom point. Neither branch has a visible marker." />

## Layout and limits

- Rectangles, squares, diamonds and hierarchy shapes can have ports. A port
  is a leaf. It cannot contain other shapes or display an icon.
  Ports are unavailable inside sequence diagrams.
- D2 sizes each port from its marker and caption. Use `shape.side` to place
  it. Position and size keys such as `near`, `left`, `top`, `width`, `height`
  and `label.near` belong on the parent.
- TALA, Dagre and ELK place the shapes. D2 then positions the ports and
  routes connections to them. Wires sharing a port can share a segment.
  Crossings are still possible. When you position boxes manually, leave
  space between them for tabs and turns.
