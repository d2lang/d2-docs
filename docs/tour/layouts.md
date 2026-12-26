---
description: "Choose how D2 arranges a diagram. Combine layouts inside containers and control the direction of connections."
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

D2's [TALA](./tala.md) layout engine starts with an orthogonal layout. Connections bend at right angles.

You may set `layout` at the top of a diagram or inside a [container](./containers.md).
You can mix and match layouts in a single diagram.

<Tabs queryString="view">
<TabItem value="orthogonal" label="Orthogonal">

**App**, **API** and **Worker** sit in a row, with **DB** just above **Worker**.

<DiagramExample src="/img/generated/layouts-read-orthogonal.svg" source={Orthogonal} width={438} height={246} ratio={1} alt="App calls API, which starts Worker to its right. DB sits above Worker and receives writes from API and Worker." />

</TabItem>
<TabItem value="hierarchical" label="Hierarchical">

A [hierarchy](./hierarchical-diagrams.md) puts **DB** below both writers. **Save job** skips the **Worker** level.

<DiagramExample src="/img/generated/layouts-read-hierarchical.svg" source={Hierarchical} width={228} height={531} ratio={1} alt="App, API, Worker and DB occupy four levels from top to bottom. API also writes directly to DB." />

</TabItem>
<TabItem value="sequence" label="Sequence">

A [sequence](./sequence-diagrams.md) shows that **API** saves the job before starting **Worker**.

<DiagramExample src="/img/generated/layouts-read-sequence.svg" source={Sequence} width={529} height={259} ratio={1} alt="The four messages in order are Submit, Save job, Start and Save result." />

</TabItem>
<TabItem value="grid" label="Grid">

A [grid](./grid-diagrams.md) puts two services in each row, in declaration order.

<DiagramExample src="/img/generated/layouts-read-grid.svg" source={Grid} width={273} height={216} ratio={1} alt="The first row contains App and API. The second contains DB and Worker." />

</TabItem>
<TabItem value="cycle" label="Cycle">

Use `layout.center` to pick the [hub](./cycle-diagrams.md#put-a-hub-in-the-center) of a cycle.

<DiagramExample src="/img/generated/layouts-read-cycle.svg" source={Cycle} width={434} height={449} ratio={1} alt="App, Worker and DB connect to the central API. An arc runs from Worker to DB." />

</TabItem>
</Tabs>

When you leave out `layout`, TALA uses `auto`. It can switch to a hierarchy if that produces a clearer diagram.
To keep the orthogonal layout, set `layout: orthogonal`.

## Mix and match

Each layout arranges its **direct children**. Here a [grid](./grid-diagrams.md)
holds three views of one storage system.

<DiagramExample src="/img/generated/layouts-mixed.svg" source={Mixed} width={596} height={671} ratio={0.89} alt="A grid places write routing and replica order side by side, with the four messages of a write spanning the bottom row." />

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
