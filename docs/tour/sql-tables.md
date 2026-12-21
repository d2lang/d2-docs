import CodeBlock from '@theme/CodeBlock';
import Tables1 from '@site/static/d2/tables-1.d2';
import Tables2 from '@site/static/d2/tables-2.d2';
import Tables3 from '@site/static/d2/tables-3.d2';

# SQL Tables

## Basics

Use `shape: sql-table` to draw a database table.

<CodeBlock className="language-d2">
    {Tables1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-1.svg2')}}></div>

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
Use an array for multiple constraints, as in `x: int {constraint: [primary-key, unique]}`.
A table can also declare a composite primary key with `shape.primary-key`.
D2 0.12 reads `[primary-key, unique]` as a single constraint. To support
both versions, put each item on its own line. Quote custom constraints
that contain commas, as in `constraint: ["CHECK (score IN (1, 2))", unique]`.

```d2
memberships: {
  shape: sql-table {
    primary-key: [
      tenant_id
      user_id
    ]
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

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-2.svg2')}}></div>

You can also connect to a column from [another connection](/tour/cycle-diagrams/?distribution=connection-cycle-row#combine-a-ring-and-spokes).

## Example

Like all other shapes, you can nest `sql-table`s into containers and define edges
to them from other shapes. Here's an example:

<CodeBlock className="language-d2">
    {Tables3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tables-3.svg2')}}></div>
