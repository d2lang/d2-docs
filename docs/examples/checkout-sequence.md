---
title: A checkout sequence diagram
description: Draw a checkout sequence with a buyer, a shop and a bank. Show the bank’s response with a dashed arrow.
image: /img/examples/cards/checkout-sequence.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/checkout-sequence.d2';

<Example source={source} />

## Read from top to bottom

`layout: sequence` arranges the buyer, shop and bank as participants. The shop asks the bank to authorize a payment. The dashed arrow carries the reply.

Add `Shop -> Buyer: Receipt` to close the loop. The buyer is already in the diagram, so the new message fits under the bank’s response.

Learn more about [sequence diagrams](../tour/sequence-diagrams.md) or follow a [packet through an SSH tunnel](./udp-tunnel.md).
