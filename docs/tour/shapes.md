---
description: "Create and label D2 shapes, from rectangles and cylinders to clouds and documents. See the full shape reference."
---

import CodeBlock from '@theme/CodeBlock';
import Shapes1 from '@site/static/d2/shapes-1.d2';
import Shapes2 from '@site/static/d2/shapes-2.d2';
import ShapesArray from '@site/static/bespoke-d2/shapes-array.d2.txt';

# Shapes

## Basics

You can declare shapes like so:

<CodeBlock className="language-d2">
    {Shapes1}
</CodeBlock>

<DiagramZoom name="Shape names">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/shapes-1.svg?inline')}}></div>
</DiagramZoom>

You can also use semicolons to define multiple shapes on the same line:

```d2
SQLite; Cassandra
```

By default, a shape's label is the same as the shape's key. But if you want it to be different, assign a new label like so:

```d2
pg: PostgreSQL
```

By default, a shape's type is `rectangle`. To specify otherwise, provide the field `shape`:

```d2
Cloud: my cloud
Cloud.shape: cloud
```

## Example

<CodeBlock className="language-d2">
    {Shapes2}
</CodeBlock>

<DiagramZoom name="Database shapes">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/shapes-2.svg?inline')}}></div>
</DiagramZoom>

:::info
Keys are case-insensitive, so `postgresql` and `postgreSQL` will reference the same shape.
:::

:::info Shape catalog

<DiagramZoom name="Shape reference">
<div className="embedSVG overflow" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/shapes-3.svg?inline')}}></div>
</DiagramZoom>

Some shapes have their own syntax, e.g. [SQL tables](./sql-tables.md),
[classes](./uml-classes.md), [images](./icons.md) and [ports](./ports.md).

You can give a shape its own [layout](./layouts.md). For example,
a `package` can contain a [hierarchy](./hierarchical-diagrams.md#inside-a-container).
To put its label in the tab, use `label.near: top-left` or `top-center`.
The label has to fit.
:::

## Shape arrays

:::warning[AI DRAFT]
These examples require a D2 build with [shape arrays](https://github.com/d2lang/d2/pull/3535).
In D2 0.12, write each shape and connection on its own line.
:::

To give several shapes the same properties, put their keys in square brackets.
Separate them with semicolons or line breaks.

<CodeBlock className="language-text" hidePlaygroundLink>{ShapesArray}</CodeBlock>

<img src="/img/generated/shapes-array.svg" loading="lazy" width="270" height="359" style={{height: "auto"}} alt="Fruit has arrows to Fig, Pear and Apple. All three are circles. Pear and Apple are light green and Fig is purple." />

Each shape gets its own copy of the label, style and contents.

- `[Apple; Pear]: Fruit` gives both shapes the label Fruit.
- `[Apple; Pear].style.fill: honeydew` sets one property.
- `[Apple; Pear]: null` [removes](./overrides.md#null) both shapes.

To change one of the shapes, set its property after the array, as with
`Fig` above.

An array has to come first in a key. For shapes in a container, write
`Basket: {[Apple; Pear]}` or `[Basket.Apple; Basket.Pear]`.

As in [array connections](./connections.md#array-connections), a comma is part
of a name, so `[Apple, Pear]` is a single shape.

To reuse a style in different parts of a diagram, define a [class](./classes.md).

## 1:1 Ratio shapes

Some shapes maintain a 1:1 aspect ratio, meaning their width and height are always equal.

- `circle`
- `square`

For these shapes, if you have a long label that make the shape wider, D2 will also make
the shape taller to maintain the 1:1 ratio.

If you manually set `width` and `height` on a 1:1 ratio shape, both dimensions will be set
to the larger of the two values to maintain the aspect ratio.
