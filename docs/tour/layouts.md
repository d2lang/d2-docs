---
pagination_next: tour/sequence-diagrams
sidebar_label: Overview
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import DiagramExample from '@site/src/components/DiagramExample';
import Orthogonal from '@site/static/bespoke-d2/layouts-read-orthogonal.d2.txt';
import Sequence from '@site/static/bespoke-d2/layouts-read-sequence.d2.txt';
import Grid from '@site/static/bespoke-d2/layouts-read-grid.d2.txt';
import Cycle from '@site/static/bespoke-d2/layouts-read-cycle.d2.txt';
import Hierarchical from '@site/static/bespoke-d2/layouts-read-hierarchical.d2.txt';
import Mixed from '@site/static/bespoke-d2/layouts-mixed.d2.txt';
import Right from '@site/static/bespoke-d2/layouts-flow-right.d2.txt';
import Up from '@site/static/bespoke-d2/layouts-flow-up.d2.txt';

# Layouts

:::warning[AI DRAFT]
:::

By default, [TALA](./tala.md) routes connections **orthogonally**. Lines run
horizontally and vertically, with right angles at the bends.

Set `layout` at the top of a diagram or inside a [container](./containers.md).
You can mix and match layouts in a single diagram. A container’s
`shape` sets its outline and its `layout` arranges the contents.

## Choose a layout

An app reads from an API. The API checks its cache and queries the database
on a miss. Switch layouts to see the same three connections in different ways.

<Tabs queryString="view">
<TabItem value="orthogonal" label="Orthogonal">

Follow the two paths out of **API**. Both turn at right angles.

<DiagramExample src="/img/generated/layouts-read-orthogonal.svg" source={Orthogonal} width={251} height={383} ratio={1} alt="App calls API. Two branches lead to Cache and DB." />

</TabItem>
<TabItem value="sequence" label="Sequence">

A [sequence](./sequence-diagrams.md) shows the cache lookup before the database call.

<DiagramExample src="/img/generated/layouts-read-sequence.svg" source={Sequence} width={465} height={213} ratio={1} alt="The three messages in order are Read, Lookup and On miss." />

</TabItem>
<TabItem value="grid" label="Grid">

A [grid](./grid-diagrams.md) puts two services in each row, in declaration order.

<DiagramExample src="/img/generated/layouts-read-grid.svg" source={Grid} width={261} height={206} ratio={1} alt="The first row contains App and API. The second contains Cache and DB." />

</TabItem>
<TabItem value="cycle" label="Cycle">

A [cycle](./cycle-diagrams.md) puts **API** at the center of three spokes.

<DiagramExample src="/img/generated/layouts-read-cycle.svg" source={Cycle} width={417} height={356} ratio={1} alt="API is the hub, with App, Cache and DB on the rim." />

</TabItem>
<TabItem value="hierarchical" label="Hierarchical">

A [hierarchy](./hierarchical-diagrams.md) groups **Cache** and **DB** on the same level.

<DiagramExample src="/img/generated/layouts-read-hierarchical.svg" source={Hierarchical} width={205} height={380} ratio={1} alt="App is at the top, API is in the middle, and DB and Cache share the bottom level." />

</TabItem>
</Tabs>

When you leave out `layout`, D2 uses `auto`. The CLI defaults to Dagre
for ordinary diagrams. To use TALA explicitly, run `d2 --layout=tala input.d2`.

In `auto`, TALA can place shapes in levels when a graph has many
connections. Set `layout: orthogonal` to
let shapes sit freely around their neighbors, or `layout: hierarchical`
to put them in levels. Both route connections at right angles by default.

`orthogonal`, `hierarchical` and `cycle` select [TALA](./tala.md) for the
whole diagram. If you pinned another engine with `--layout`, `D2_LAYOUT`
or `vars.d2-config.layout-engine`, remove that setting to use these layouts.

## Mix and match

Each layout arranges its **direct children**. Here a [grid](./grid-diagrams.md)
holds three views of one storage system.

- The [hierarchy](./hierarchical-diagrams.md) shows where the API can write.
- The [cycle](./cycle-diagrams.md) shows which replica comes next.
- The [sequence](./sequence-diagrams.md) traces a write to **B**, which copies the data to **C**.

<DiagramExample src="/img/generated/layouts-mixed.svg" source={Mixed} width={596} height={671} ratio={0.89} alt="A grid places write routing and replica order side by side, with the four messages of a write spanning the bottom row." />

Repeating `write` in the grid map makes the sequence span both columns.
Each container has its own names. For example, `routes.B` and `ring.B`
represent the same replica in different views.

A sequence can sit inside another layout. Inside the sequence itself,
use [groups](./sequence-diagrams.md#groups) to organize messages.

## Direction

Set `direction` to `down`, `up`, `right` or `left` to guide the flow.
The default is `down`. Sequences always run from top to bottom.

<Tabs queryString="flow">
<TabItem value="right" label="Right">

<DiagramExample src="/img/generated/layouts-flow-right.svg" source={Right} width={375} height={172} alt="App connects to API on its right, then API branches to Cache and DB." />

</TabItem>
<TabItem value="up" label="Up">

<DiagramExample src="/img/generated/layouts-flow-up.svg" source={Up} width={209} height={318} alt="App is at the bottom, API is above it, and Cache and DB are at the top." />

</TabItem>
</Tabs>

You can also [change direction inside a container](./hierarchical-diagrams.md#inside-a-container).
For example, a pipeline can run left to right while its checks run top to bottom.

## Updating existing diagrams

- Quote an object named `"layout"` or `"grid-map"` everywhere you use
  its ID, including paths such as `"layout".input -> render`.
- Replace `shape: hierarchy` with [`layout: hierarchical`](./hierarchical-diagrams.md)
  and `shape: sequence-diagram` with [`layout: sequence`](./sequence-diagrams.md#migrating-a-sequence).
  Move the options too. For example, `shape.mirrored` becomes `layout.mirrored`.
- Existing `grid-rows` and `grid-columns` still work. When switching to
  [`layout: grid`](./grid-diagrams.md#dominant-direction), set `flow: column`
  if you specified both and `grid-columns` came first. The new grid always
  uses a regular matrix, even if the old one balanced uneven rows.
