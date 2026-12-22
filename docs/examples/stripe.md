---
title: Cross-border payments
description: Trace a purchase across two companies. Use labels to separate the flow of money from the goods and services exchanged.
image: /img/examples/cards/stripe.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/stripe.d2';

<Example source={source} />

## Follow the purchase

Start at the customer. The company in the US receives payment and buys goods and services from a company in Hong Kong. Short notes beside the paths explain each step of this illustrative transaction.

Change the wording inside `Customer action`. Its `near` property keeps the note beside the customer.

Learn more about [text and labels](../tour/text.md).

This example is adapted from the [original D2 gallery](https://github.com/d2lang/d2-docs/blob/a8aa56218b8dd82cfe9cc60393cebc0dccfbba76/ci/examples/examples.txtar#L711).
