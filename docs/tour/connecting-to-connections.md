import CodeBlock from '@theme/CodeBlock';
import DiagramPreview from '@site/src/components/DiagramPreview';
import Escrow from '@site/static/bespoke-d2/connection-escrow.d2.txt';
import Charge from '@site/static/bespoke-d2/connection-charge.d2.txt';
import Tracking from '@site/static/bespoke-d2/connection-tracking.d2.txt';
import Stream from '@site/static/bespoke-d2/connection-stream.d2.txt';

# Connecting to connections

:::warning[AI DRAFT]
:::

A connection can start or end on another connection. Here, each pink
arrow shows how a change in shipment status triggers a payment.

<DiagramPreview src="/img/generated/connection-escrow.svg" source={Escrow} width={1582} height={899} title="the shipment and payment diagram" alt="Two pink arrows connect shipment events to payments. Carrier pickup triggers a charge to the buyer. Signed delivery releases the funds to the seller." />

The package might stay **In transit** for days. The buyer is charged
just once, when the carrier picks it up. That's why the first pink arrow
starts on **Carrier pickup**.

## Connect two transitions

Put the shape keys and arrow in parentheses, then add `[0]` for the first
match. This is the same [reference](./connections.md#referencing-connections)
you'd use to style a connection.

<CodeBlock className="language-d2" hidePlaygroundLink>{Charge}</CodeBlock>

<img src="/img/generated/connection-charge.svg" width="405" height="177" style={{height: "auto"}} alt="Charge buyer starts at a dot on Carrier pickup and points to Capture." />

The last line uses a reference at each end. `(Packed -> In transit)[0]`
selects **Carrier pickup** and `(Authorized -> Funds held)[0]` selects
**Capture**. Both connections keep their labels and arrowheads.

## Branch off a connection

An address hold can block pickup. When pickup happens, the tracking feed
gets an update. Both branches use the same reference.

<CodeBlock className="language-d2" hidePlaygroundLink>{Tracking}</CodeBlock>

<img src="/img/generated/connection-tracking.svg" loading="lazy" width="524" height="186" style={{height: "auto"}} alt="The blocks arrow points to Carrier pickup. The publishes arrow starts on Carrier pickup and points to Tracking feed." />

**blocks** points at the line. **publishes** leaves it with a solid dot.
To draw a hollow circle on the incoming branch, set its
[`target-arrowhead.shape`](./connections.md#arrowheads) to `circle`.

## Pick one of several connections

A satellite sends telemetry and images to the same station. The frame
counter only needs the images.

<CodeBlock className="language-d2" hidePlaygroundLink>{Stream}</CodeBlock>

<img src="/img/generated/connection-stream.svg" loading="lazy" width="407" height="220" style={{height: "auto"}} alt="The frame counter branches off Images. The Telemetry line continues uninterrupted to the station." />

Change `[1]` to `[0]` to move the branch to Telemetry. D2 numbers matching
connections in declaration order, starting at zero. The labels and the
order of the lines on screen don't affect the index.

### Inside a container

Put the container name before the parentheses to reference a connection
inside it. Here the audit log records a payment without becoming a step
between the shop and the bank.

```d2
checkout: {
  Shop -> Bank: Pay
}
checkout.(Shop -> Bank)[0] -> Audit: Record payment
```

## Layout and limits

- The index picks the connection. D2 picks the spot, usually near the
  middle, and spreads branches along the line. [TALA](./tala.md) can
  move shapes to make room for branches.
- Use a numeric index even if there's only one match. Wildcards like
  `[*]` don't work here. Declare the connection on the same board, before
  or after the branch.
- Reference a single connection between shapes or [ports](./ports.md).
  A branch can't attach to another branch or use the same connection at
  both ends. Sequence messages and legend entries aren't supported.

See [more examples](https://github.com/d2lang/d2/tree/master/docs/examples/connection-endpoints)
for a database migration, a live audio mix and a shared translation catalog.
