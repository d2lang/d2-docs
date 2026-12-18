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

:::warning[AI DRAFT]
:::

Use `layout: hierarchical` to arrange dependencies in levels. A shape can
have several parents. Here **Build** starts three checks in parallel,
and all three feed into **Publish**.

## Choose a direction

<Tabs queryString="direction">
<TabItem value="down" label="Down">

By default, each level gets its own row.

<DiagramExample src="/img/generated/hierarchy-pipeline-down.svg" source={Down} width={283} height={326} ratio={1} alt="Build is above Scan, Tests and Lint. The three checks converge on Publish below." />

</TabItem>
<TabItem value="right" label="Right">

With `direction: right`, each level gets its own column.

<DiagramExample src="/img/generated/hierarchy-pipeline-right.svg" source={Right} width={413} height={206} ratio={1} alt="Build is on the left, the three checks share a column, and Publish is on the right." />

</TabItem>
</Tabs>

Put `direction` alongside `layout`. Use `up` or `left` to reverse the flow
without reversing any arrows.

## Route connections

Add a preview path that skips the checks. Follow the arrow from **Build**
directly to **Publish** as you switch the routing.

<Tabs queryString="routing">
<TabItem value="orthogonal" label="Right angles">

The preview path runs between the checks.

<DiagramExample src="/img/generated/hierarchy-pipeline-preview.svg" source={Corners} width={361} height={346} ratio={1} alt="The preview connection runs straight down an opening between Scan and Lint." />

</TabItem>
<TabItem value="direct" label="Lines and curves">

With `orthogonal: false`, the preview path curves around **Lint**.

<DiagramExample src="/img/generated/hierarchy-pipeline-curves.svg" source={Curves} width={360} height={302} ratio={1} alt="Diagonal lines join the three levels. The preview connection curves around the right side of Lint." />

</TabItem>
</Tabs>

`layout: hierarchical {orthogonal: false}` keeps the levels and lets
connections run at an angle or curve around obstacles.
[`layout: orthogonal`](./layouts.md) changes how D2 places the shapes.

## Inside a container

Here the diagram runs from **Push** to **Deploy**. Only the **Checks**
package uses a hierarchy. Its own `direction: down` puts **Build** above
**Test** and **Scan**.

<Tabs queryString="checks">
<TabItem value="right-angles" label="Right angles">

<DiagramExample src="/img/generated/hierarchy-local.svg" source={Checks} width={577} height={461} wide ratio={1.4} alt="Push connects to the Checks package, which connects to Deploy. Inside the package, Test and Scan run between Build and Sign." />

</TabItem>
<TabItem value="direct" label="Lines and curves">

<DiagramExample src="/img/generated/hierarchy-local-direct.svg" source={Direct} width={577} height={461} wide ratio={1.4} alt="The connections inside Checks run diagonally. The arrows entering and leaving the package stay horizontal." />

</TabItem>
</Tabs>

The smallest container holding both ends of a connection determines its
routing. Set `orthogonal: false` on each hierarchy where you want to allow
diagonals. You can style the [container](./containers.md) independently
with `shape` and `style`.

If you have a diagram that uses `shape: hierarchy`, change it to
`layout: hierarchical` and move `shape.orthogonal` to `layout.orthogonal`.
