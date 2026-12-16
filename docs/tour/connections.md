import CodeBlock from '@theme/CodeBlock';
import Connections1 from '@site/static/d2/connections-1.d2';
import Connections2 from '@site/static/d2/connections-2.d2';
import Connections3 from '@site/static/d2/connections-3.d2';
import Connections4 from '@site/static/d2/connections-4.d2';
import Connections5 from '@site/static/d2/connections-5.d2';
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

If you name an undeclared shape in a connection, D2 creates it, as in
[Hello World](./hello-world.md). A [wildcard endpoint](./globs.md#glob-connections)
selects existing shapes.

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

For a named endpoint on the edge of a shape, use a [port](./ports.md).
Several connections can share the same port.

## Example

<CodeBlock className="language-d2">
    {Connections1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-1.svg2')}}></div>

## Repeated connections

Repeated connections do not override existing connections. They declare new ones.

<CodeBlock className="language-d2">
    {Connections2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-2.svg2')}}></div>

## Connection chaining

For readability, it may look more natural to define multiple connection in a single line.

<CodeBlock className="language-d2">
    {Connections3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-3.svg2')}}></div>

## Cycles are okay

<CodeBlock className="language-d2">
    {Connections4}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-4.svg2')}}></div>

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

To edit a connection, put its endpoints and arrow in parentheses and
add an index. D2 counts matching connections in declaration order,
starting at `[0]`. Use `[*]` to edit all matches.

<CodeBlock className="language-d2">
    {ConnectionsReference}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/connections-reference.svg2')}}></div>

The index is required even for a single match. To create a red connection,
write `x -> y: {style.stroke: red}`. To recolor the first existing one,
write `(x -> y)[0].style.stroke: red`.

Use an index with [`null`](./overrides.md#nulling-a-connection), `suspend`
and `unsuspend` too. For example, `(x -> y)[*]: null` deletes both arrows.
Quote these words to use them as labels, as in `x -> y: "null"`.

A numeric reference can also start or end another connection.
For example, `(x -> y)[1] -> log` branches off the line labeled **hello**.
See [Connecting to connections](./connecting-to-connections.md).
