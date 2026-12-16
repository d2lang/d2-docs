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

:::warning[AI DRAFT]
These examples use [cycle layouts](https://github.com/d2lang/d2/pull/3413)
with the [routing and label updates](https://github.com/d2lang/d2/pull/3416).
:::

Use `layout: cycle` to arrange the children of a diagram or [container](./containers.md)
in a ring. Add `center` for a hub and spokes.

In this Cassandra cluster, the blue arrows show token order. Switch the two
entry points and watch where **A** lands.

<Tabs queryString="callers">
<TabItem value="cassandra" label="B and E">

Orders writes to **B** on the left. Reports reads from **E** on the right.

<CycleExample src="/img/generated/cycle-cassandra.svg" source={Cassandra} width={846} height={492} wide alt="Orders connects to B on the left and Reports to E on the right. A is at the lower left." />

</TabItem>
<TabItem value="moved" label="A and D">

Switch to **A** and **D**. The ring turns one position to face the clients.

<CycleExample src="/img/generated/cycle-moved.svg" source={Moved} width={846} height={492} wide alt="A moves to the left and D to the right, with B and C above them." />

</TabItem>
<TabItem value="pinned" label="Pin A">

With `start: left`, **A** stays on the left. Both clients take a bend to reach **B** and **E**.

<CycleExample src="/img/generated/cycle-pinned.svg" source={Pinned} width={846} height={456} wide alt="A is on the left. The two clients reach B and E with bent connections." />

</TabItem>
<TabItem value="shared" label="Both at B">

Connect both clients to **B**. Each gets its own arrowhead on the left.

<CycleExample src="/img/generated/cycle-shared.svg" source={Shared} width={638} height={492} wide alt="Reports and Orders connect to B from the left. The arrow from A reaches B from below." />

</TabItem>
</Tabs>

## Draw a ring

D2 draws only the connections you write. Try removing the last arrow, then
all the arrows.

<Tabs queryString="ring">
<TabItem value="ring" label="Closed">

The final `-> Plan` closes the loop.

<CycleExample src="/img/generated/cycle-ring.svg" source={Ring} width={291} height={270} alt="Plan, Build, Test and Ship form a clockwise loop." />

</TabItem>
<TabItem value="open" label="Open">

Without `-> Plan`, the last step has no outgoing connection.

<CycleExample src="/img/generated/cycle-open.svg" source={Open} width={291} height={270} alt="Plan leads to Build, Test and Ship. The arc from Ship back to Plan is missing." />

</TabItem>
<TabItem value="steps" label="No links">

Declare the four steps on their own. They keep their places around the circle.

<CycleExample src="/img/generated/cycle-steps.svg" source={Steps} width={291} height={270} alt="Plan at the top, Build on the right, Test below and Ship on the left, with no arrows." />

</TabItem>
</Tabs>

### Order and rotation

Declare children in the order you want them on the rim. D2 places any
remaining children in the order they first appear in local connections.
D2 skips the hub and any [ports](./ports.md) when counting positions on the rim.

By default, the first child on the rim starts at the top. With outside
connections, [TALA](./tala.md) can rotate the ring to face its callers.
Set `start` to pin the first child to a side.

## Put a hub in the center

Give `center` the key of a direct child. Here the key is `bus` and its label
is **Event bus**.

<Tabs queryString="hub">
<TabItem value="bus" label="Spokes">

The [glob](./globs.md) in `bus -> *` draws a spoke to each subscriber.

<CycleExample src="/img/generated/cycle-bus.svg" source={Bus} width={479} height={472} alt="Event bus sends to six independent subscribers, starting with Billing at the top." />

</TabItem>
<TabItem value="no-spokes" label="No spokes">

Remove `bus -> *`. The bus and subscribers stay in place.

<CycleExample src="/img/generated/cycle-no-spokes.svg" source={NoSpokes} width={479} height={472} alt="Event bus surrounded by six subscribers with no connections." />

</TabItem>
<TabItem value="bus-left" label="Pin left">

Set `start: left` to place the first subscriber, **Billing**, on the left.

<CycleExample src="/img/generated/cycle-bus-left.svg" source={BusLeft} width={514} height={420} alt="Billing moves to the left. Event bus stays in the center with all six spokes." />

</TabItem>
<TabItem value="events" label="Events">

Use `[0]` to [label](./connections.md#arrowheads) the first arrow. Add a second for **refund**.

<CycleExample src="/img/generated/cycle-events.svg" source={Events} width={553} height={568} alt="Two arrows from Event bus to Billing have separate invoice and refund labels. The other five subscribers have one arrow each." />

</TabItem>
</Tabs>

## Connect every pair

Links between neighbors follow the rim. Links between other peers can cross
the middle. In the ZooKeeper example, two chains connect all five voting peers
to each other.

<Tabs queryString="peers">
<TabItem value="ensemble" label="All pairs">

The second chain adds five diagonals. Small gaps mark crossings.

<CycleExample src="/img/generated/cycle-ensemble.svg" source={Ensemble} width={612} height={454} wide alt="A client reaches A in a five-member ZooKeeper ensemble. Every pair of voting peers shares a link." />

</TabItem>
<TabItem value="neighbors" label="Neighbors">

Remove the second chain to see just the five links around the rim.

<CycleExample src="/img/generated/cycle-neighbors.svg" source={Neighbors} width={612} height={454} wide alt="The same five ZooKeeper peers with bidirectional links only between neighbors." />

</TabItem>
<TabItem value="mesh" label="With a hub">

Seven sites exchange routes with one another and with **Core**.

<CycleExample src="/img/generated/cycle-mesh.svg" source={Mesh} width={628} height={616} wide alt="Seven sites form a complete mesh around Core. The green links connect each site to Core." />

</TabItem>
</Tabs>

## Combine a ring and spokes

**Origin** sends a release to six sites. A second path visits the sites in
order from **SFO** to **SYD**. Compare how **Deploy** reaches the
[release port](./ports.md) on the hub.

<Tabs queryString="distribution">
<TabItem value="connection-cycle" label="Open ring">

The opening between **SYD** and **SFO** gives Deploy a clear path to Origin.

<CycleExample src="/img/generated/connection-cycle.svg" source={ConnectionCycle} width={858} height={558} wide alt="Deploy reaches Origin through the gap on the left. Audit receives a copy from the arc between IAD and FRA." />

</TabItem>
<TabItem value="connection-cycle-closed" label="Closed ring">

Add `-> SFO` after **SYD**. Deploy now crosses the rim to reach Origin.

<CycleExample src="/img/generated/connection-cycle-closed.svg" source={ConnectionCycleClosed} width={858} height={558} wide alt="The SYD to SFO link crosses the deployment path. Audit still branches from the IAD to FRA link." />

</TabItem>
<TabItem value="connection-cycle-row" label="SQL row">

Send the copy to `Audit.event`, a row in a [SQL table](./sql-tables.md).

<CycleExample src="/img/generated/connection-cycle-row.svg" source={ConnectionCycleRow} width={939} height={558} wide alt="A green line runs from the IAD to FRA arc to the event row in the Audit table." />

</TabItem>
</Tabs>

On the right, `(edge.IAD -> edge.FRA)[0]` selects the first connection from
**IAD** to **FRA**. The green dot marks where the
[branch to Audit](./connecting-to-connections.md#branch-off-a-connection)
leaves that arc. Change the destination from `Audit` to `Audit.event` to
line up the arrow with the `event` row.

## More examples

<Tabs queryString="example">
<TabItem value="halves" label="Round trip">

With two nodes, each direction can use its own half of the circle.

<CycleExample src="/img/generated/cycle-halves.svg" source={Halves} width={338} height={266} alt="Primary replicates along the top arc and Standby confirms along the bottom arc." />

</TabItem>
<TabItem value="parallel" label="Replies">

Give each direction a label. The green replies follow their own arcs.

<CycleExample src="/img/generated/cycle-parallel.svg" source={Parallel} width={288} height={288} alt="West, Central and East copy clockwise and reply counterclockwise." />

</TabItem>
<TabItem value="retry" label="Retry">

Connect **Worker** to itself. The retry loop sits outside the ring.

<CycleExample src="/img/generated/cycle-retry.svg" source={Retry} width={392} height={296} alt="Queue leads to Worker, Commit and Notify. Worker also has an outward retry loop." />

</TabItem>
<TabItem value="mixed" label="Shapes">

Each child keeps its shape. Use `shape: circle` for **Replica**.

<CycleExample src="/img/generated/cycle-mixed.svg" source={Mixed} width={548} height={488} alt="A rounded rectangle, diamond, cylinder, circle and hexagon form one ring." />

</TabItem>
</Tabs>

## Options

| Option | Values | Default |
| --- | --- | --- |
| `layout.center` | The key of a direct child other than a port | No hub |
| `layout.start` | `auto`, `top`, `right`, `bottom`, `left` | `auto` |

Cycle diagrams require [TALA](./tala.md). If you selected another layout
engine, run `d2 --layout=tala input.d2`.

Keep [grid settings](./grid-diagrams.md) in a separate container. Direct children
of a cycle cannot set `top`, `left` or `near`. A cycle cannot go inside a
[sequence diagram](./sequence-diagrams.md).
