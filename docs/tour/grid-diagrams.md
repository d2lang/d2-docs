---
description: "Arrange D2 shapes in rows and columns. Place items by name, size cells and adjust gaps in a grid."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import GridExample from '@site/src/components/DiagramExample';
import Across from '@site/static/bespoke-d2/grid-tour-flow.d2.txt';
import Down from '@site/static/bespoke-d2/grid-tour-flow-down.d2.txt';
import Heights from '@site/static/bespoke-d2/grid-tour-flow-heights.d2.txt';
import Right from '@site/static/bespoke-d2/grid-tour-platform.d2.txt';
import Below from '@site/static/bespoke-d2/grid-tour-platform-below.d2.txt';
import Calls from '@site/static/bespoke-d2/grid-tour-calls.d2.txt';
import Mapped from '@site/static/bespoke-d2/grid-tour-mapped.d2.txt';
import Auto from '@site/static/bespoke-d2/grid-tour-retrieval.d2.txt';
import Equal from '@site/static/bespoke-d2/grid-tour-retrieval-equal.d2.txt';
import Fit from '@site/static/bespoke-d2/grid-tour-retrieval-fit.d2.txt';
import Packet from '@site/static/bespoke-d2/grid-tour-envelope.d2.txt';
import Even from '@site/static/bespoke-d2/grid-tour-envelope-equal.d2.txt';
import Badges from '@site/static/bespoke-d2/grid-tour-rollout.d2.txt';
import Filled from '@site/static/bespoke-d2/grid-tour-rollout-fill.d2.txt';
import Spaced from '@site/static/bespoke-d2/grid-tour-rollout-space.d2.txt';

# Grid Diagrams

`layout: grid` arranges shapes in rows and columns. You can use it on the
whole diagram or just one [container](./containers.md).

## Rows and columns {#dominant-direction}

By default, D2 picks a roughly square grid and fills it left to right in
declaration order. Use `flow: column` to fill it top to bottom.

Want 2 shapes per row? Set `layout: grid {columns: 2}`. You can specify
either `columns` or `rows` and D2 figures out the other.

<Tabs queryString="flow">
<TabItem value="row" label="Across">

<GridExample src="/img/generated/grid-tour-flow.svg" source={Across} ratio={1.6} width={303} height={162} alt="Three blue API servers in the first row and three green jobs in the second." />

</TabItem>
<TabItem value="column" label="Down">

<GridExample src="/img/generated/grid-tour-flow-down.svg" source={Down} ratio={1.6} width={199} height={246} alt="Three blue API servers in the left column and three green jobs on the right." />

</TabItem>
<TabItem value="heights" label="Row heights">

`heights: 1 1 1 4` makes the last row 4 times as tall as the others.
If `d2 validate` warns that the last row is empty, try `flow: column`.

<GridExample src="/img/generated/grid-tour-flow-heights.svg" source={Heights} ratio={0.95} width={200} height={462} alt="Job1 fills the tall row below three API servers. Job2 and job3 start the next column." />

</TabItem>
</Tabs>

If you specify both and run out of space, `flow: row` (the default) adds
rows and `flow: column` adds columns.

## Place shapes by name {#connections}

Use `map` to draw the grid yourself. Each name declares a shape. Repeat
a name to span rows or columns. Use `_` for an empty cell.

<Tabs queryString="logs">
<TabItem value="right" label="On the right">

<GridExample src="/img/generated/grid-tour-platform.svg" source={Right} width={335} height={330} alt="Web and Mobile share an API above Orders, Billing and DB. API, Billing and DB send logs to the right." />

</TabItem>
<TabItem value="below" label="Below">

<GridExample src="/img/generated/grid-tour-platform-below.svg" source={Below} width={418} height={246} alt="Web and Mobile connect to the API on their right. API, Billing and DB send logs down to a shared row." />

</TabItem>
</Tabs>

You can rearrange the map or even [animate it](./animation.md#reorder-cells)
without changing any of your connections.

- Give each row the same number of cells. Repeated names must form a rectangle.
- Quote keys with spaces or dots, e.g. `"New York"` or `"us.east"`.
- Include every child except [ports](./ports.md) and shapes with a fixed
  position like `near: top-left`.
- The map determines the rows and columns, so leave out `rows`, `columns` and `flow`.

[`d2 fmt`](./auto-formatter.md) lines up the columns for you.

## Width and height {#width-and-height}

Use `widths` for columns and `heights` for rows. Both take the same values.

| Value | How D2 sizes columns |
| --- | --- |
| `auto` (default) | Size each column to its contents, then split extra space evenly among flexible columns. |
| `equal` | Give all columns the same width. |
| `fit` | Keep each column at its natural width and center the group. |
| `fit 2 1` | Fit the first column to its contents and make the second twice as wide as the third. |

### Drawing to scale

Say you're drawing a packet header. You can use the bit counts as weights.
`widths: 4 4 8 16` gives you the same proportions as `widths: 1 1 2 4`.
Set `gap: 0` to join the fields.

<Tabs queryString="packet">
<TabItem value="scale" label="To scale">

<GridExample src="/img/generated/grid-tour-envelope.svg" source={Packet} width={674} height={288} wide ratio={2.34} alt="The four fields occupy one eighth, one eighth, one quarter and one half of a 32-bit row." />

</TabItem>
<TabItem value="equal" label="Equal widths">

<GridExample src="/img/generated/grid-tour-envelope-equal.svg" source={Even} width={674} height={288} wide ratio={2.34} alt="All four fields have the same width even though they hold four, four, eight and sixteen bits." />

</TabItem>
</Tabs>

A list fixes the number of columns or rows. Use one positive integer or
`fit` per column or row. If you also set a count or use a map, the counts
must match.

## Cell size and spacing {#gap-size}

By default, shapes expand to fill their cells. To keep a shape at its
natural size and center it, set `width: fit` and `height: fit` on the shape.

<Tabs queryString="rollout">
<TabItem value="badges" label="Badges">

<GridExample src="/img/generated/grid-tour-rollout.svg" source={Badges} width={552} height={351} wide ratio={1.55} alt="Live, Paused and Queued fit their labels and sit in the center of the status column." />

</TabItem>
<TabItem value="fill" label="Fill cells">

<GridExample src="/img/generated/grid-tour-rollout-fill.svg" source={Filled} width={552} height={351} wide ratio={1.55} alt="Every status fills the full width and height of its cell." />

</TabItem>
<TabItem value="gap" label="Larger gaps">

<GridExample src="/img/generated/grid-tour-rollout-space.svg" source={Spaced} width={600} height={423} wide ratio={1.55} alt="The rollout table has wider gaps between cells and the same minimum padding around them." />

</TabItem>
</Tabs>

- `gap` sets the space between cells (default 40px). Use `horizontal-gap`
  or `vertical-gap` to change just one. D2 may widen a gap to fit an arrow or label.
- `padding` sets the space inside the container. By default it matches the gaps.
- `--pad` sets the margin outside the entire diagram.

## Nesting {#nesting}

How do you make rows with different numbers of cells line up?
Stack them in a single column and give each row its own grid. A [glob](./globs.md)
lets you set `*.layout: grid {rows: 1}` on all of them at once.

<Tabs queryString="widths">
<TabItem value="auto" label="Auto">

<GridExample src="/img/generated/grid-tour-retrieval.svg" source={Auto} width={566} height={378} wide alt="Five indexing steps, two retrieval steps and three answer steps reach the same outer edges. Ask is narrower than Search." />

</TabItem>
<TabItem value="equal" label="Equal">

<GridExample src="/img/generated/grid-tour-retrieval-equal.svg" source={Equal} width={588} height={378} wide alt="Ask and Search each take half of the retrieval row after the gap." />

</TabItem>
<TabItem value="fit" label="Fit">

<GridExample src="/img/generated/grid-tour-retrieval-fit.svg" source={Fit} width={566} height={378} wide alt="The retrieval and answer steps form compact groups in the middle of their rows." />

</TabItem>
</Tabs>

Each cell can also have [its own layout](./layouts.md#mix-and-match).

## Reuse a grid layout

You can share grid settings with a [class](./classes.md). Put `layout.map`
on the individual container. It overrides any `rows`, `columns` and `flow`
from the class or a glob, keeping the spacing and sizing.

<Tabs queryString="checkout">
<TabItem value="class" label="Two columns">

<GridExample src="/img/generated/grid-tour-calls.svg" source={Calls} width={343} height={282} ratio={1.22} alt="App and Orders exchange a request and receipt on separate arrows. Orders publishes to Queue on the second row. A retry loop sits above Queue." />

</TabItem>
<TabItem value="map" label="One row">

<GridExample src="/img/generated/grid-tour-mapped.svg" source={Mapped} width={433} height={213} ratio={2} alt="App, Orders and Queue share one row. The publish arrow runs straight from Orders to Queue, with the retry loop above it." />

</TabItem>
</Tabs>
