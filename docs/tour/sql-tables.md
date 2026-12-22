---
sidebar_label: SQL Tables
description: Draw an entity-relationship diagram (ERD) in D2. Define SQL tables, mark primary and foreign keys, and connect columns.
---

import CodeBlock from '@theme/CodeBlock';
import Tables1 from '@site/static/d2/tables-1.d2';
import Tables2 from '@site/static/d2/tables-2.d2';
import Tables3 from '@site/static/d2/tables-3.d2';

# SQL tables and ER diagrams

To draw an ER diagram (ERD), connect a foreign key to the primary key it
references. In [Customers and orders](/examples/orders-erd/),
`orders.customer_id -> customers.id` links each order to its customer.

## Basics

Use `shape: sql-table` to draw a database table.

<CodeBlock className="language-d2">
    {Tables1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-1.svg?inline')}}></div>

Each key of a SQL Table shape defines a row. The primary value (the thing after the colon)
of each row defines its type.

The constraint value of each row defines its SQL constraint. D2 will recognize and
shorten:

| constraint  | short |
| ----------- | ----- |
| primary-key | PK    |
| foreign-key | FK    |
| unique      | UNQ   |

But you can set any constraint you'd like. It just won't be shortened if unrecognized.

:::info
You can specify multiple constraints with an array (`x: int { constraint: [primary-key; unique] }`),
or declare a composite primary key on the table with `shape.primary-key`:

```d2
memberships: {
  shape: sql-table {
    primary-key: [tenant_id; user_id]
  }
  tenant_id: uuid
  user_id: uuid
  role: text
}
```
:::

:::info Escaping reserved keywords
If you'd like to use a reserved keyword, wrap it in quotes.

```d2
my_table: {
  shape: sql-table
  "label": string
}
```
:::

## Foreign Keys

Connect the two columns by their keys, e.g. `objects.disk -> disks.id`.

<CodeBlock className="language-d2">
    {Tables2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-2.svg?inline')}}></div>

You can also connect to a column from [another connection](/tour/cycle-diagrams/?distribution=connection-cycle-row#combine-a-ring-and-spokes).

## Example

Like all other shapes, you can nest `sql-table`s into containers and define edges
to them from other shapes. Here's an example:

<CodeBlock className="language-d2">
    {Tables3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-3.svg?inline')}}></div>
