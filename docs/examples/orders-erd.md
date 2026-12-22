---
title: An ER diagram for customer orders
description: Draw an entity relationship diagram (ERD) in D2. Link a foreign key in the orders table to its customer.
image: /img/examples/cards/orders-erd.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/orders-erd.d2';

<Example source={source} />

## Follow the foreign key

Each order stores a `customer_id` that refers to `customers.id`. Several orders can point to the same customer. A connection between columns makes that relationship visible even when a table has several keys.

Add `orders.status: text`. You can extend an existing table from outside its block. The foreign key still points to the same column.

Learn more about [SQL tables](../tour/sql-tables.md) and how to connect [specific ports](../tour/ports.md).
