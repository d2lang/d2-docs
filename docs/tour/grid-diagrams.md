import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import GridExample from '@site/src/components/DiagramExample';
import Across from '@site/static/bespoke-d2/grid-tour-flow.d2.txt';
import Down from '@site/static/bespoke-d2/grid-tour-flow-down.d2.txt';
import Right from '@site/static/bespoke-d2/grid-tour-platform.d2.txt';
import Below from '@site/static/bespoke-d2/grid-tour-platform-below.d2.txt';
import Auto from '@site/static/bespoke-d2/grid-tour-retrieval.d2.txt';
import Equal from '@site/static/bespoke-d2/grid-tour-retrieval-equal.d2.txt';
import Fit from '@site/static/bespoke-d2/grid-tour-retrieval-fit.d2.txt';
import Packet from '@site/static/bespoke-d2/grid-tour-envelope.d2.txt';
import Even from '@site/static/bespoke-d2/grid-tour-envelope-equal.d2.txt';
import Badges from '@site/static/bespoke-d2/grid-tour-rollout.d2.txt';
import Filled from '@site/static/bespoke-d2/grid-tour-rollout-fill.d2.txt';
import Spaced from '@site/static/bespoke-d2/grid-tour-rollout-space.d2.txt';

# Grid Diagrams

:::warning[AI DRAFT]
:::

Use `layout: grid` on a diagram or [container](./containers.md).
D2 picks a roughly square grid. Each cell can have
[its own layout](./layouts.md#mix-and-match).

## Fill rows or columns {#dominant-direction}

<Tabs queryString="flow">
<TabItem value="row" label="Across">

By default, D2 fills a row before starting the next one.

<GridExample src="/img/generated/grid-tour-flow.svg" source={Across} ratio={1.6} width={303} height={162} alt="Three blue API servers in the first row and three green jobs in the second." />

</TabItem>
<TabItem value="column" label="Down">

`flow: column` puts the three API servers in the first column.

<GridExample src="/img/generated/grid-tour-flow-down.svg" source={Down} ratio={1.6} width={199} height={246} alt="Three blue API servers in the left column and three green jobs on the right." />

</TabItem>
</Tabs>

Set `columns` or `rows` to choose the count yourself. For example,
`layout: grid {columns: 2}` fits two shapes per row. If you set both counts
and the grid fills up, `flow: row` adds rows and `flow: column` adds columns.
The order of the keys has no effect.

## Place shapes by name {#connections}

Draw the grid in `map`. Repeat a name to span a rectangle. Use `_` for an empty
cell. Move **Logs** by changing only the map. The connections follow.

<Tabs queryString="logs">
<TabItem value="right" label="On the right">

**Logs** spans three rows, starting at the API.

<GridExample src="/img/generated/grid-tour-platform.svg" source={Right} width={335} height={330} alt="Web and Mobile share an API above Orders, Billing and DB. API, Billing and DB send logs to the right." />

</TabItem>
<TabItem value="below" label="Below">

**Logs** spans three columns, starting under the API.

<GridExample src="/img/generated/grid-tour-platform-below.svg" source={Below} width={418} height={246} alt="Web and Mobile connect to the API on their right. API, Billing and DB send logs down to a shared row." />

</TabItem>
</Tabs>

Each name declares a child. Set its label, styles and connections outside
the map. A shared service like **API** needs just one ID. Arrows from
**Web** and **Mobile** meet it under their own columns.

- Give every row the same number of cells. Include every direct child.
  Quote IDs with spaces or dots, like `"New York"` or `"us.east"`.
- The map sets both dimensions. Leave out `rows`, `columns` and `flow`.
  Put `map` directly on the grid. A [class](./classes.md) can set gaps and sizes.
- Run [`d2 fmt`](./auto-formatter.md) to line up the columns in the source.

## Nest grids {#nesting}

Stack three one-row grids in a column. The longest row sets the width.
Watch **Ask** as you change how the other rows use the extra space.

<Tabs queryString="widths">
<TabItem value="auto" label="Auto">

By default, `widths: auto` splits the extra space evenly between flexible columns.

<GridExample src="/img/generated/grid-tour-retrieval.svg" source={Auto} width={566} height={378} wide alt="Five indexing steps, two retrieval steps and three answer steps reach the same outer edges. Ask is narrower than Search." />

</TabItem>
<TabItem value="equal" label="Equal">

`widths: equal` makes **Ask** as wide as **Search permitted docs**.

<GridExample src="/img/generated/grid-tour-retrieval-equal.svg" source={Equal} width={588} height={378} wide alt="Ask and Search each take half of the retrieval row after the gap." />

</TabItem>
<TabItem value="fit" label="Fit">

`widths: fit` keeps the columns at their natural widths and centers the group.

<GridExample src="/img/generated/grid-tour-retrieval-fit.svg" source={Fit} width={566} height={378} wide alt="The retrieval and answer steps form compact groups in the middle of their rows." />

</TabItem>
</Tabs>

## Draw to scale {#width-and-height}

Each row of this packet header is 32 bits. The 16-bit **Length** field should
take up half the first row.

<Tabs queryString="packet">
<TabItem value="scale" label="To scale">

`widths: 1 1 2 4` gives **Length** four of eight shares. `gap: 0` joins the fields.

<GridExample src="/img/generated/grid-tour-envelope.svg" source={Packet} width={674} height={288} wide ratio={2.34} alt="The four fields occupy one eighth, one eighth, one quarter and one half of a 32-bit row." />

</TabItem>
<TabItem value="equal" label="Equal widths">

With `widths: equal`, **Length** gets only a quarter of the row.

<GridExample src="/img/generated/grid-tour-envelope-equal.svg" source={Even} width={674} height={288} wide ratio={2.34} alt="All four fields have the same width even though they hold four, four, eight and sixteen bits." />

</TabItem>
</Tabs>

The weights are proportions. `2 2 4 8` draws the same header. A list sets
the column count too. Give one positive integer or `fit` per column.
If you also set `columns` or use a map, the counts must agree. Use
`heights` the same way for rows.

`width: 640` sets a minimum width for the whole header. You can leave it
out and let D2 size the grid around the labels.

## Fit cells and set spacing {#gap-size}

`widths: fit 2 1` fits **Region** to its labels and gives **Service** twice
the space of **Deploy status**. `heights: equal` keeps the rows even.

<Tabs queryString="rollout">
<TabItem value="badges" label="Badges">

`width: fit` and `height: fit` center each badge at its natural size.

<GridExample src="/img/generated/grid-tour-rollout.svg" source={Badges} width={552} height={351} wide ratio={1.55} alt="Live, Paused and Queued fit their labels and sit in the center of the status column." />

</TabItem>
<TabItem value="fill" label="Fill cells">

Remove the two `tag*` rules and the badges fill their cells.

<GridExample src="/img/generated/grid-tour-rollout-fill.svg" source={Filled} width={552} height={351} wide ratio={1.55} alt="Every status fills the full width and height of its cell." />

</TabItem>
<TabItem value="gap" label="Larger gaps">

Raise `gap` from 8 to 32. The `padding` inside the frame stays at 20.

<GridExample src="/img/generated/grid-tour-rollout-space.svg" source={Spaced} width={600} height={423} wide ratio={1.55} alt="The rollout table has wider gaps between cells and the same minimum padding around them." />

</TabItem>
</Tabs>

`gap` sets the space between cells in pixels. Override one direction with
`horizontal-gap` or `vertical-gap`. A gap also sets the space inside the
border unless you give the container its own `padding`. By default,
cells have 40 pixels between them and a named grid has 60 pixels of
padding. D2 can leave more room for a title or connection label.
Use `--pad` for the margin outside the diagram.
