import CodeBlock from '@theme/CodeBlock';
import Connections1 from '@site/static/d2/connections-1.d2';
import Connections2 from '@site/static/d2/connections-2.d2';
import Connections3 from '@site/static/d2/connections-3.d2';
import Connections4 from '@site/static/d2/connections-4.d2';
import Connections5 from '@site/static/d2/connections-5.d2';
import ConnectionArrays from '@site/static/bespoke-d2/connection-arrays.d2.txt';
import ConnectionsReference from '@site/static/d2/connections-reference.d2';

# Connections

Connections define relationships between shapes. You can also
[connect to another connection](./connecting-to-connections.md).

## Basics

Hyphens/arrows in between shapes define a connection.

```d2
Write Replica Canada <-> Write Replica Australia

Read Replica <- Master
Write Replica -> Master

Read Replica 1 -- Read Replica 2
```

D2 creates the shapes for you, as in [Hello World](./hello-world.md).
You can also connect to existing shapes with a [glob](./globs.md#glob-connections).

:::info
There are 4 valid ways to define a connection:

- `--`
- `->`
- `<-`
- `<->`

:::

### Connection labels

```d2
Read Replica 1 -- Read Replica 2: Kept in sync
```

### Connections must reference a shape's key, not its label.

```d2
be: Backend
fe: Frontend

# This would create new shapes
Backend -> Frontend

# This would define a connection over existing labels
be -> fe
```

To connect to a specific point on a shape, give it a [port](./ports.md).

## Example

<CodeBlock className="language-d2">
    {Connections1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-1.svg2')}}></div>

## Repeated connections

Each time you write `x -> y`, you get a new connection. To change an
existing one, [reference it by index](#referencing-connections).

<CodeBlock className="language-d2">
    {Connections2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-2.svg2')}}></div>

## Connection chaining

You can chain multiple connections on one line.

<CodeBlock className="language-d2">
    {Connections3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-3.svg2')}}></div>

## Array connections

:::warning[AI DRAFT]
These examples require a D2 build with [comma-separated arrays](https://github.com/d2lang/d2/pull/3520).
In D2 0.12, write `Fruit -> Apple` and `Fruit -> Pear` on separate lines.
If an older diagram uses `[Apple, Pear]` as a single shape name, quote the
whole name when upgrading, as in `Fruit -> "[Apple, Pear]"`.
:::

To connect one shape to several others, put the keys in square brackets.
Separate the keys with commas or line breaks.

<CodeBlock className="language-text" hidePlaygroundLink>{ConnectionArrays}</CodeBlock>

<img src="/img/generated/connection-arrays.svg" loading="lazy" width="221" height="198" style={{height: "auto"}} alt="Fruit has one arrow to Apple and another to Pear." />

You can use an array on either side of an arrow, or on both sides.

- `[Apple, Pear] -> Basket` sends both arrows to Basket.
- `[A, B] -> [X, Y]` creates four connections in order, from A to X and Y,
  then from B to X and Y.
- `Object -> Fruit -> [Apple, Pear]` connects Object to Fruit once. Only
  the second arrow branches.

D2 creates shapes in the order they first appear. For example,
`[A, B] -> [X, Y]` introduces A, B, X, then Y. To preserve the order from
an existing diagram, declare the shapes first.

Labels and styles apply to every connection in the statement. You can still
[refer to one connection by index](#referencing-connections). For example,
`(Fruit -> Pear)[0].style.stroke: green` changes only the arrow to Pear.
Repeating a key in the array creates a [parallel connection](#repeated-connections).

Quote keys that contain commas. `Origin -> ["0,1", "1,0"]` connects Origin
to two shapes named `0,1` and `1,0`. Outside an array, `0,1 -> 1,0` works
without quotes.

`[Apple]` is a shape name that includes the brackets. Use `[Apple,]` for an
array with one key, or write `Apple` directly.

By default, arrays and [connection globs](./globs.md#glob-connections)
share a limit of 1,024 endpoint pairs per compilation. Connecting 32 sources
to 32 destinations uses the full limit.

## Cycles are okay

<CodeBlock className="language-d2">
    {Connections4}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-4.svg2')}}></div>

To arrange the shapes in a circle, use [`layout: cycle`](./cycle-diagrams.md).

## Arrowheads

To override the default arrowhead shape or give a label next to arrowheads, define a special shape on connections named `source-arrowhead` and/or `target-arrowhead`.

<CodeBlock className="language-d2">
    {Connections5}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-5.svg2')}}></div>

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
If the connection does not have an endpoint, arrowheads won't do anything.

For example, the following will do nothing, because there is no source arrowhead.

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

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-reference.svg2')}}></div>

Even if there's only one connection, you still need the index.
Use `[*]` to select them all.

You can use the same syntax to [delete](./overrides.md#nulling-a-connection)
connections, e.g. `(x -> y)[*]: null`, or to
[connect to one](./connecting-to-connections.md), e.g. `(x -> y)[1] -> log`.
