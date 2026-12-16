import CodeBlock from '@theme/CodeBlock';
import Cassandra from '@site/static/bespoke-d2/ports-cassandra.d2';
import Ring from '@site/static/d2/cycle-ring.d2';
import Bus from '@site/static/d2/cycle-bus.d2';
import Auto from '@site/static/d2/cycle-auto.d2';
import Start from '@site/static/d2/cycle-start.d2';
import Replication from '@site/static/d2/cycle-replication.d2';
import Distribution from '@site/static/bespoke-d2/connection-cycle.d2.txt';

# Cycle Diagrams

:::warning[AI DRAFT]
These examples require a D2 build that includes [cycle layouts](https://github.com/d2lang/d2/pull/3413).
:::

Set `layout: cycle` on a diagram or a [container](./containers.md) to arrange its
children clockwise around a circle. Add a center to make a hub-and-spoke diagram.

In this Cassandra cluster, the blue arrows show token order. The ring turns
so **B** faces Orders for writes and **E** faces Reports for reads.

<a href="/img/generated/ports-cassandra.svg" aria-label="Open the full-size Cassandra token ring">
  <img src="/img/generated/ports-cassandra.svg" width="846" height="492" style={{height: "auto", cursor: "zoom-in"}} alt="Orders writes to B on the left. Reports reads from E on the right. The six nodes run clockwise from A through F and back to A." />
</a>

<details>
<summary>View D2 source</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{Cassandra}</CodeBlock>

</details>

## Draw a ring

D2 draws only the connections you write. Here, the last `-> Plan` closes the loop.

<CodeBlock className="language-d2" hidePlaygroundLink>{Ring}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Plan at the top leads clockwise to Build, Test, Ship and back to Plan." style={{maxWidth: 259}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/cycle-ring.svg2')}}></div>

Remove `-> Plan` and the four steps stay in place. The arc from **Ship** to
**Plan** disappears. Links between neighbors follow the rim. A shortcut like
`Build -> Ship` can cross the middle.

## Put a hub in the center

Give `center` the key of a direct child. Here the key is `bus` and its label is
**Event bus**. The [glob](./globs.md) in `bus -> *` draws a spoke to each subscriber.

<CodeBlock className="language-d2" hidePlaygroundLink>{Bus}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The event bus publishes directly to Billing, Search, Warehouse, Shipping, Analytics and Archive. The subscribers have no links to each other." style={{maxWidth: 431}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/cycle-bus.svg2')}}></div>

Try removing `bus -> *`. The bus stays in the middle and all six subscribers
stay on the rim.

## Choose where the ring starts

By default, the first child on the rim starts at the top. When a connection
comes from outside, [TALA](./tala.md) can rotate the ring to face the caller.
The clockwise order stays the same.

<CodeBlock className="language-d2" hidePlaygroundLink>{Auto}</CodeBlock>

Change one line to `layout: cycle {start: top}` to keep **A** at the top.

<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 17rem), 1fr))", gap: "1rem"}}>
<div>

**Automatic** · `start: auto`

<div className="embedSVG overflow" role="img" aria-label="A faces Client on the left. The connection goes straight into A." style={{maxWidth: 475}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/cycle-auto.svg2')}}></div>

</div>
<div>

**Fixed** · `start: top`

<div className="embedSVG overflow" role="img" aria-label="A stays at the top. The connection from Client bends upward to reach A." style={{maxWidth: 475}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/cycle-start.svg2')}}></div>

</div>
</div>

<details>
<summary>View D2 source with A at the top</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{Start}</CodeBlock>

</details>

To choose the order, declare the children first. D2 places any remaining
children in the order they first appear in connections inside the container.
D2 skips the hub and [ports](./ports.md) when counting positions on the rim.
In the event bus example,
`layout: cycle {center: bus; start: left}` puts **Billing** on the left.

## Show a round trip

With two nodes, D2 can draw each direction on its own half of the circle.
Use `start: left` to put **Primary** on the left and **Standby** on the right.

<CodeBlock className="language-d2" hidePlaygroundLink>{Replication}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Primary sends data to Standby along the upper arc. Standby confirms along the lower arc." style={{maxWidth: 302}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/cycle-replication.svg2')}}></div>

## Combine a ring and spokes

**Origin** distributes a release to six sites. A second path visits the sites
in order from **SFO** to **SYD**. Leaving the ring open between those two sites
gives **Deploy** a clear path to the [release port](./ports.md) on the hub.

<a href="/img/generated/connection-cycle.svg" aria-label="Open the full-size edge distribution diagram">
  <img src="/img/generated/connection-cycle.svg" loading="lazy" width="858" height="558" style={{height: "auto", cursor: "zoom-in"}} alt="Deploy reaches Origin through the gap between SFO and SYD. Six spokes lead to the sites. Audit receives a copy from the arc between IAD and FRA." />
</a>

<details>
<summary>View D2 source</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{Distribution}</CodeBlock>

</details>

**Audit** sits outside the ring. The line `(edge.IAD -> edge.FRA)[0] -> Audit: copy`
[branches from the connection](./connecting-to-connections.md#branch-off-a-connection)
between **IAD** and **FRA**.

## Options

| Option | Values | Default |
| --- | --- | --- |
| `layout.center` | The key of one direct child | No hub |
| `layout.start` | `auto`, `top`, `right`, `bottom`, `left` | `auto` |

D2 selects TALA automatically for `layout: cycle`. Each child keeps its own
shape. Use `shape: circle` for round nodes like the ones in the Cassandra ring.

Keep [grid settings](./grid-diagrams.md) in a separate container. Direct
children of a cycle cannot set `top`, `left` or `near`. A cycle cannot go
inside a [sequence diagram](./sequence-diagrams.md).
