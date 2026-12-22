---
description: "Arrange D2 shapes in levels. Use a hierarchical layout for a tree or CI pipeline and choose the direction of the diagram."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import DiagramExample from '@site/src/components/DiagramExample';
import Down from '@site/static/bespoke-d2/hierarchy-pipeline-down.d2.txt';
import Right from '@site/static/bespoke-d2/hierarchy-pipeline-right.d2.txt';
import Corners from '@site/static/bespoke-d2/hierarchy-pipeline-preview.d2.txt';
import Curves from '@site/static/bespoke-d2/hierarchy-pipeline-curves.d2.txt';
import Checks from '@site/static/bespoke-d2/hierarchy-local.d2.txt';
import Direct from '@site/static/bespoke-d2/hierarchy-local-direct.d2.txt';

# Hierarchical Diagrams

`layout: hierarchical` arranges shapes in levels. It's useful for trees
and for diagrams like CI pipelines, where you want parallel jobs to line up.

<Tabs queryString="direction">
<TabItem value="down" label="Down">

<DiagramExample src="/img/generated/hierarchy-pipeline-down.svg" source={Down} width={283} height={326} ratio={1} alt="Build is above Scan, Tests and Lint. The three checks converge on Publish below." />

</TabItem>
<TabItem value="right" label="Right">

<DiagramExample src="/img/generated/hierarchy-pipeline-right.svg" source={Right} width={413} height={206} ratio={1} alt="Build is on the left, the three checks share a column, and Publish is on the right." />

</TabItem>
</Tabs>

Set `direction` to `right` or `left` to get columns instead of rows.
The default is `down`. Use `up` for a bottom-up hierarchy.

## Diagonal connections {#route-connections}

By default, connections bend at right angles. You can allow diagonals
and curves with `layout: hierarchical {orthogonal: false}`.

<Tabs queryString="routing">
<TabItem value="orthogonal" label="Right angles">

<DiagramExample src="/img/generated/hierarchy-pipeline-preview.svg" source={Corners} width={361} height={346} ratio={1} alt="The preview connection runs straight down an opening between Scan and Lint." />

</TabItem>
<TabItem value="direct" label="Lines and curves">

<DiagramExample src="/img/generated/hierarchy-pipeline-curves.svg" source={Curves} width={360} height={302} ratio={1} alt="Diagonal lines join the three levels. The preview connection curves around the right side of Lint." />

</TabItem>
</Tabs>

## Inside a container

You can give a [container](./containers.md) its own `layout` and `direction`.
For example, a pipeline can run left to right and a single stage can run top to bottom.

<Tabs queryString="checks">
<TabItem value="right-angles" label="Right angles">

<DiagramExample src="/img/generated/hierarchy-local.svg" source={Checks} width={577} height={461} wide ratio={1.4} alt="Push connects to the Checks package, which connects to Deploy. Inside the package, Test and Scan run between Build and Sign." />

</TabItem>
<TabItem value="direct" label="Lines and curves">

<DiagramExample src="/img/generated/hierarchy-local-direct.svg" source={Direct} width={577} height={461} wide ratio={1.4} alt="The connections inside Checks run diagonally. The arrows entering and leaving the package stay horizontal." />

</TabItem>
</Tabs>

D2 routes each connection using the layout of the smallest container
that holds both ends.
