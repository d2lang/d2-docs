---
description: "Connect a shape to an existing arrow in D2, link two connections or refer to a connection inside a container."
---

import CodeBlock from '@theme/CodeBlock';
import DiagramPreview from '@site/src/components/DiagramPreview';
import Escrow from '@site/static/bespoke-d2/connection-escrow.d2.txt';
import Charge from '@site/static/bespoke-d2/connection-charge.d2.txt';
import Tracking from '@site/static/bespoke-d2/connection-tracking.d2.txt';
import Container from '@site/static/bespoke-d2/connection-container.d2.txt';

# Connections on connections

A connection can start or end on another connection.

<DiagramPreview src="/img/generated/connection-escrow.svg" source={Escrow} width={1582} height={899} title="the shipment and payment diagram" alt="Two pink arrows connect shipment events to payments. Carrier pickup triggers a charge to the buyer. Signed delivery releases the funds to the seller." />

You can specify a connection by its [reference](./connections.md#referencing-connections), and connect it to either another connection or a shape.

## Connect to another connection

<CodeBlock className="language-d2" hidePlaygroundLink>{Charge}</CodeBlock>

<img src="/img/generated/connection-charge.svg" width="405" height="177" style={{height: "auto"}} alt="Charge buyer starts at a dot on Carrier pickup and points to Capture." />

## Connect to a shape

<CodeBlock className="language-d2" hidePlaygroundLink>{Tracking}</CodeBlock>

<img src="/img/generated/connection-tracking.svg" loading="lazy" width="523" height="186" style={{height: "auto"}} alt="The blocks arrow points to Carrier pickup. The publishes arrow starts on Carrier pickup and points to Tracking feed." />

### Inside a container

A reminder that syntax for referencing a connection within a container is like so.

<CodeBlock className="language-d2" hidePlaygroundLink>{Container}</CodeBlock>

<img src="/img/generated/connection-container.svg" loading="lazy" width="515" height="362" style={{height: "auto"}} alt="Pay connects Shop to Bank inside checkout. It branches to Receipt inside the container and Audit outside." />

See [more examples](https://github.com/d2lang/d2/tree/master/docs/examples/connection-endpoints) for inspiration.
