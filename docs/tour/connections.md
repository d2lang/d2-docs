---
sidebar_label: Connections
description: "Draw arrows between D2 shapes. Add labels, change arrowheads, chain connections and refer to a specific edge."
---

import CodeBlock from '@theme/CodeBlock';
import Connections1 from '@site/static/d2/connections-1.d2';
import Connections2 from '@site/static/d2/connections-2.d2';
import Connections3 from '@site/static/d2/connections-3.d2';
import Connections4 from '@site/static/d2/connections-4.d2';
import Connections5 from '@site/static/d2/connections-5.d2';
import ConnectionArrays from '@site/static/bespoke-d2/connection-arrays.d2.txt';
import ConnectionsReference from '@site/static/d2/connections-reference.d2';

# Connections and arrows

Connections define relationships between shapes. You can also
[connect to another connection](./connecting-to-connections.md).

## Arrows and lines {#basics}

Use `->` or `<-` for a one-way arrow, `<->` for arrows at both ends, and `--` for a line without arrows.

```d2
Write Replica Canada <-> Write Replica Australia

Read Replica <- Master
Write Replica -> Master

Read Replica 1 -- Read Replica 2
```

D2 creates the shapes for you, as in [Hello World](./hello-world.md).
You can also connect to existing shapes with a [glob](./globs.md#glob-connections).

Every connection has at least one hyphen. Extra hyphens have the same
meaning, so `a ---> b` connects the same shapes as `a -> b`.

For a comparison in a shape name, quote the whole key, as in
`"latency < 100ms"`. In a label, `latency: < 100ms` works without quotes.

To continue a right arrow onto a second line after an unquoted name,
write both hyphens before the backslash. A single hyphen followed by
a line continuation stays in the name.

```d2
client --\
  > server
```

### Connection labels

```d2
Read Replica 1 -- Read Replica 2: Kept in sync
```

### Connect by key {#connections-must-reference-a-shapes-key-not-its-label}

```d2
be: Backend
fe: Frontend

# The labels used as keys create two more shapes.
Backend -> Frontend

# The original keys connect the two existing shapes.
be -> fe
```

To connect to a specific point on a shape, give it a [port](./ports.md).

## Example

<CodeBlock className="language-d2">
    {Connections1}
</CodeBlock>

<DiagramZoom name="Database replication">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-1.svg?inline')}}></div>
</DiagramZoom>

## Repeated connections

Each time you write `x -> y`, you get a new connection. To change an
existing one, [reference it by index](#referencing-connections).

<CodeBlock className="language-d2">
    {Connections2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-2.svg?inline')}}></div>

## Connection chaining

You can chain multiple connections on one line.

<CodeBlock className="language-d2">
    {Connections3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-3.svg?inline')}}></div>

## Array connections

To connect one shape to several others, put the keys in square brackets.
Separate them with semicolons or line breaks.

<CodeBlock className="language-text" hidePlaygroundLink>{ConnectionArrays}</CodeBlock>

<img src="/img/generated/connection-arrays.svg" loading="lazy" width="221" height="198" style={{height: "auto"}} alt="Fruit has one arrow to Apple and another to Pear." />

You can use an array on either side of an arrow, or on both sides.

- `[Apple; Pear] -> Basket` sends both arrows to Basket.
- `[A; B] -> [X; Y]` creates four connections in order, from A to X and Y,
  then from B to X and Y.
- `Object -> Fruit -> [Apple; Pear]` connects Object to Fruit once. Only
  the second arrow branches.

Labels and styles apply to every connection in the statement. You can still
[refer to one connection by index](#referencing-connections). For example,
`(Fruit -> Pear)[0].style.stroke: green` changes only the arrow to Pear.
Repeating a key in the array creates a [parallel connection](#repeated-connections).

A comma is part of a name. `[Apple, Pear]` and `[Apple]` each name a
single shape, including the brackets. Use `[Apple; Pear]` for two shapes.
Quote keys that contain a separator, as in `Fruit -> ["Apple; green"; Pear]`.

By default, arrays and [connection globs](./globs.md#glob-connections)
share a limit of 1,024 endpoint pairs per compilation. Connecting 32 sources
to 32 destinations uses the full limit.

## Cycles are okay

<CodeBlock className="language-d2">
    {Connections4}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-4.svg?inline')}}></div>

To arrange the shapes in a circle, use [`layout: cycle`](./cycle-diagrams.md).

## Arrowheads

To override the default arrowhead shape or give a label next to arrowheads, define a special shape on connections named `source-arrowhead` and/or `target-arrowhead`.

<CodeBlock className="language-d2">
    {Connections5}
</CodeBlock>

<DiagramZoom name="Arrowheads">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-5.svg?inline')}}></div>
</DiagramZoom>

:::info Arrowhead options
- `triangle` (default)
  - Can be further styled as `style.filled: false`.
- `arrow` (like triangle but pointier)
- `diamond`
  - Can be further styled as `style.filled: true`.
- `circle`
  - Can be further styled as `style.filled: true`.
- `box`
  - Can be further styled as `style.filled: true`.
- `cf-one`, `cf-one-required` (cf stands for crows foot)
- `cf-many`, `cf-many-required`
- `cross`
:::

:::info Endpoint labels
Endpoint labels (`source-arrowhead.label` / `target-arrowhead.label`) render as upright
theme-aware pills that honor `style.*` (`fill`, `stroke`, `stroke-width`, `border-radius`,
`font-color`, `font-size`, `bold`, `italic`, `underline`, `font`, `opacity`, and
`text-transform`; set `style.fill: transparent` for bare text). On straight horizontal
connections, they default below the wire and flip to the clear side when a connection
caption is nearby.

Keep arrowhead labels short for readability; TALA reserves space for them during layout, and
you can [animate endpoint labels along connections](./animation.md#travel-endpoint-labels)
between steps.
:::

:::caution
An arrowhead shape only changes an existing arrowhead. D2 warns about
the example below because `->` has no arrowhead at the source. Use
`target-arrowhead.shape` to change the arrowhead at `y`, or `<->` to
draw one at each end.

```d2
x -> y: {
  source-arrowhead.shape: diamond
}
```
:::

## Referencing connections

Put the connection in parentheses and specify its index, starting at `[0]`.
D2 counts matching connections in the order you declared them.

<CodeBlock className="language-d2">
    {ConnectionsReference}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-reference.svg?inline')}}></div>

Even if there's only one connection, you still need the index.
Use `[*]` to select them all.

You can use the same syntax to [delete](./overrides.md#nulling-a-connection)
connections, e.g. `(x -> y)[*]: null`, or to
[connect to one](./connecting-to-connections.md), e.g. `(x -> y)[1] -> log`.
