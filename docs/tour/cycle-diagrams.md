---
description: "Arrange D2 shapes in a circle with a cycle layout. Choose the order of nodes or add a central hub."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import CycleExample from '@site/src/components/DiagramExample';
import Cassandra from '@site/static/bespoke-d2/cycle-cassandra.d2';
import Moved from '@site/static/bespoke-d2/cycle-moved.d2';
import Pinned from '@site/static/bespoke-d2/cycle-pinned.d2';
import Shared from '@site/static/bespoke-d2/cycle-shared.d2';
import Ring from '@site/static/bespoke-d2/cycle-ring.d2';
import Open from '@site/static/bespoke-d2/cycle-open.d2';
import Steps from '@site/static/bespoke-d2/cycle-steps.d2';
import Bus from '@site/static/bespoke-d2/cycle-bus.d2';
import NoSpokes from '@site/static/bespoke-d2/cycle-no-spokes.d2';
import BusLeft from '@site/static/bespoke-d2/cycle-bus-left.d2';
import Events from '@site/static/bespoke-d2/cycle-events.d2';
import Ensemble from '@site/static/bespoke-d2/cycle-ensemble.d2';
import Neighbors from '@site/static/bespoke-d2/cycle-neighbors.d2';
import Mesh from '@site/static/bespoke-d2/cycle-mesh.d2';
import ConnectionCycle from '@site/static/bespoke-d2/connection-cycle.d2.txt';
import ConnectionCycleClosed from '@site/static/bespoke-d2/connection-cycle-closed.d2.txt';
import ConnectionCycleRow from '@site/static/bespoke-d2/connection-cycle-row.d2.txt';
import Halves from '@site/static/bespoke-d2/cycle-halves.d2';
import Parallel from '@site/static/bespoke-d2/cycle-parallel.d2';
import Retry from '@site/static/bespoke-d2/cycle-retry.d2';
import Mixed from '@site/static/bespoke-d2/cycle-mixed.d2';

# Cycle Diagrams

`layout: cycle` arranges shapes in a circle. A common use case is
a Cassandra token ring. If you connect to the ring from outside,
D2 can rotate it to bring each caller closer to the node it connects to.

<Tabs queryString="callers">
<TabItem value="cassandra" label="B and E">

<CycleExample src="/img/generated/cycle-cassandra.svg" source={Cassandra} width={846} height={492} wide alt="Orders connects to B on the left and Reports to E on the right. A is at the lower left." />

</TabItem>
<TabItem value="moved" label="A and D">

<CycleExample src="/img/generated/cycle-moved.svg" source={Moved} width={846} height={492} wide alt="A moves to the left and D to the right, with B and C above them." />

</TabItem>
<TabItem value="pinned" label="Pin A">

<CycleExample src="/img/generated/cycle-pinned.svg" source={Pinned} width={846} height={456} wide alt="A is on the left. The two clients reach B and E with bent connections." />

</TabItem>
<TabItem value="shared" label="Both at B">

<CycleExample src="/img/generated/cycle-shared.svg" source={Shared} width={638} height={492} wide alt="Reports and Orders connect to B from the left. The arrow from A reaches B from below." />

</TabItem>
</Tabs>

## Draw a ring

`layout: cycle` just places the shapes. You can close the loop yourself
by connecting the last shape to the first, leave it open, or omit the connections entirely.

<Tabs queryString="ring">
<TabItem value="ring" label="Closed">

<CycleExample src="/img/generated/cycle-ring.svg" source={Ring} width={291} height={270} alt="Plan, Build, Test and Ship form a clockwise loop." />

</TabItem>
<TabItem value="open" label="Open">

<CycleExample src="/img/generated/cycle-open.svg" source={Open} width={291} height={270} alt="Plan leads to Build, Test and Ship. The arc from Ship back to Plan is missing." />

</TabItem>
<TabItem value="steps" label="No links">

<CycleExample src="/img/generated/cycle-steps.svg" source={Steps} width={291} height={270} alt="Plan at the top, Build on the right, Test below and Ship on the left, with no arrows." />

</TabItem>
</Tabs>

### Order and rotation

Declare the shapes in clockwise order. Shapes you only mention in
connections come next, in the order you first use them.

The first shape starts at the top. To keep it on a particular side
even when there are outside connections, set `layout.start`, e.g.
[`layout.start: left`](/tour/cycle-diagrams/?callers=pinned).

## Hub and spoke {#put-a-hub-in-the-center}

Set `layout.center` to the key of the shape you want in the middle.
You can connect it to every other shape with a [glob](./globs.md#glob-connections),
e.g. `bus -> *`.

<Tabs queryString="hub">
<TabItem value="bus" label="Spokes">

<CycleExample src="/img/generated/cycle-bus.svg" source={Bus} width={479} height={472} alt="Event bus sends to six independent subscribers, starting with Billing at the top." />

</TabItem>
<TabItem value="no-spokes" label="No spokes">

<CycleExample src="/img/generated/cycle-no-spokes.svg" source={NoSpokes} width={479} height={472} alt="Event bus surrounded by six subscribers with no connections." />

</TabItem>
<TabItem value="bus-left" label="Pin left">

<CycleExample src="/img/generated/cycle-bus-left.svg" source={BusLeft} width={514} height={420} alt="Billing moves to the left. Event bus stays in the center with all six spokes." />

</TabItem>
<TabItem value="events" label="Events">

<CycleExample src="/img/generated/cycle-events.svg" source={Events} width={553} height={568} alt="Two arrows from Event bus to Billing have separate invoice and refund labels. The other five subscribers have one arrow each." />

</TabItem>
</Tabs>

| Option | Values | Default |
| --- | --- | --- |
| `layout.center` | The key of a child shape | None |
| `layout.start` | `auto`, `top`, `right`, `bottom`, `left` | `auto` |

## Combine a ring and spokes

To get both, connect the hub to the other shapes and chain those shapes
together. You can even [branch off a connection](./connecting-to-connections.md)
on the ring or give the hub a [port](./ports.md).

<Tabs queryString="distribution">
<TabItem value="connection-cycle" label="Open ring">

<CycleExample src="/img/generated/connection-cycle.svg" source={ConnectionCycle} width={858} height={558} wide alt="Deploy reaches Origin through the gap on the left. Audit receives a copy from the arc between IAD and FRA." />

</TabItem>
<TabItem value="connection-cycle-closed" label="Closed ring">

<CycleExample src="/img/generated/connection-cycle-closed.svg" source={ConnectionCycleClosed} width={858} height={558} wide alt="The SYD to SFO link crosses the deployment path. Audit still branches from the IAD to FRA link." />

</TabItem>
<TabItem value="connection-cycle-row" label="SQL row">

<CycleExample src="/img/generated/connection-cycle-row.svg" source={ConnectionCycleRow} width={939} height={558} wide alt="A green line runs from the IAD to FRA arc to the event row in the Audit table." />

</TabItem>
</Tabs>

## Mesh networks {#connect-every-pair}

How do you connect every pair of shapes? `* <-> *` would give you two
connections per pair, `A <-> B` and `B <-> A`. You can chain the
connections instead.

<Tabs queryString="peers">
<TabItem value="ensemble" label="All pairs">

<CycleExample src="/img/generated/cycle-ensemble.svg" source={Ensemble} width={612} height={454} wide alt="A client reaches A in a five-member ZooKeeper ensemble. Every pair of voting peers shares a link." />

</TabItem>
<TabItem value="neighbors" label="Neighbors">

<CycleExample src="/img/generated/cycle-neighbors.svg" source={Neighbors} width={612} height={454} wide alt="The same five ZooKeeper peers with bidirectional links only between neighbors." />

</TabItem>
<TabItem value="mesh" label="With a hub">

<CycleExample src="/img/generated/cycle-mesh.svg" source={Mesh} width={628} height={616} wide alt="Seven sites form a complete mesh around Core. The green links connect each site to Core." />

</TabItem>
</Tabs>

## More examples

<Tabs queryString="example">
<TabItem value="halves" label="Round trip">

<CycleExample src="/img/generated/cycle-halves.svg" source={Halves} width={338} height={266} alt="Primary replicates along the top arc and Standby confirms along the bottom arc." />

</TabItem>
<TabItem value="parallel" label="Replies">

<CycleExample src="/img/generated/cycle-parallel.svg" source={Parallel} width={288} height={288} alt="West, Central and East copy clockwise and reply counterclockwise." />

</TabItem>
<TabItem value="retry" label="Retry">

<CycleExample src="/img/generated/cycle-retry.svg" source={Retry} width={392} height={296} alt="Queue leads to Worker, Commit and Notify. Worker also has an outward retry loop." />

</TabItem>
<TabItem value="mixed" label="Shapes">

<CycleExample src="/img/generated/cycle-mixed.svg" source={Mixed} width={548} height={488} alt="A rounded rectangle, diamond, cylinder, circle and hexagon form one ring." />

</TabItem>
</Tabs>
