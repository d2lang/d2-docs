---
description: "Name a connection point on the edge of a D2 shape. Declare a port, attach an arrow and customize its appearance."
---

import CodeBlock from '@theme/CodeBlock';
import DiagramPreview from '@site/src/components/DiagramPreview';
import Anatomy from '@site/static/bespoke-d2/anatomy.d2';
import Orders from '@site/static/bespoke-d2/ports-orders.d2';
import Sides from '@site/static/bespoke-d2/ports-sides.d2';
import Dots from '@site/static/bespoke-d2/ports-dots.d2';
import Decision from '@site/static/bespoke-d2/ports-decision.d2';

# Ports

A **port** gives a connection a named point to land on the edge of a shape.

<DiagramPreview src="/img/generated/anatomy.svg" source={Anatomy} width={2442} height={1263} title="the D2 anatomy diagram" alt="D2 compiles anatomy.d2, measures the graph, places boxes with TALA, reconnects the saved pins and wires, then exports shapes and connections to render anatomy.svg." />

## How to declare a port

A port is just a special type of child shape, `shape: port`. Connect to it by its key, just as you
would connect to a shape inside a container.

<CodeBlock className="language-d2" hidePlaygroundLink>{Orders}</CodeBlock>

<img src="/img/generated/ports-orders.svg" width="849" height="189" style={{height: "auto"}} alt="Web and Mobile share the POST /orders input. Inside Orders, Validate connects that input to the order.created output, which feeds Fulfillment." />

## Customization

By default, inputs face upstream and outputs face downstream. For example, with
`direction: right`, inputs go on the left and outputs on the right. An arrow from a port to a child counts as an input. If the counts tie,
or the port is unused, D2 uses the output side. Ports on the same side
appear in declaration order, including unused ports.

You can customize the `side` and the `icon`.

<CodeBlock className="language-d2" hidePlaygroundLink>{Sides}</CodeBlock>

<img src="/img/generated/ports-sides.svg" loading="lazy" width="571" height="413" style={{height: "auto"}} alt="Mixer has a square at Mic on the left, a caption alone at Aux on top, a Live tab on the right and an unlabeled square leading to Headphones below." />

| Option | Values | Default |
| --- | --- | --- |
| `shape.side` | `auto`, `left`, `right`, `top`, `bottom` | `auto` |
| `shape.icon` | `square`, `tab`, `none` | `square`, or `none` for an empty label |

### Draw a port as a dot

Use `style.border-radius` to turn it
into a circle, and `fill` and `stroke` for color styling.

<CodeBlock className="language-d2" hidePlaygroundLink>{Dots}</CodeBlock>

<img src="/img/generated/ports-dots.svg" loading="lazy" width="670" height="155" style={{height: "auto"}} alt="Web connects to a hollow circle at POST /orders. A solid blue dot at order.created connects Orders to Fulfillment." />

## Decision trees

One use case is when you want to control explicit decision tree pathings.

<CodeBlock className="language-d2" hidePlaygroundLink>{Decision}</CodeBlock>

<img src="/img/generated/ports-decision.svg" loading="lazy" width="516" height="234" style={{height: "auto"}} alt="The Yes branch leaves the right point of the Valid? diamond. The No branch leaves the bottom point. Neither branch has a visible icon." />
