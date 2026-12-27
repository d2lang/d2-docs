---
description: "Import a D2 file, reuse part of a diagram or merge definitions into the current scope with a spread import."
pagination_next: tour/imports-use-cases
---
import CodeBlock from '@theme/CodeBlock';
import ImportsTargeted from '@site/static/d2/imports-targeted.d2';
import People from '@site/static/d2/people.d2';

# Import syntax

There are two ways to import. These two examples both have the same result:

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-normal.svg?inline')}}></div>

> Result of running both types of imports below

In the next section, we'll see examples of common import use cases.

## Two types of imports

### 1. Regular import

- `x.d2`
```d2-incomplete
x: {
  shape: circle
}
```
- `y.d2`
```d2-incomplete
a: @x.d2
a -> b
```

This is the equivalent of giving the entire file of `x` as a map that `a` sets as its
value.

### 2. Spread import

- `x.d2`
```d2-incomplete
x: {
  shape: circle
}
```
- `y.d2`
```d2-incomplete
a: {
  ...@x.d2
}
a -> b
```

The spread inserts the entries from `x.d2` into the map. A spread must be
an entry in a map or an array. To use the file as a value after a colon,
write `a: @x`.

### Spread an array

To reuse individual items, put the spread inside square brackets.
Save these files in the same directory.

`constraints.d2`

```d2-incomplete
keys: [foreign-key; NOT NULL]
```

`table.d2`

```d2-incomplete
orders: {
  shape: sql-table
  invoice_id: int {constraint: [...@constraints.keys; unique]}
}
```

The `invoice_id` column now has all three constraints.

## Omit the extension

Both `@x.d2` and `@x` import `x.d2`. The formatter shortens

```d2-incomplete
x: @x.d2
```

into

```d2-incomplete
x: @x
```

:::info
D2 imports `.d2` files. The expression `@x.txt` looks for the key `txt`
inside `x.d2`. It does not open a text file.
:::

## Partial imports

You don't have to import the full file.

For example, if you have a file that defines all the people in your organization, and you
just want to show some relations between managers, you can import a specific object.


`donut-flowchart.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsTargeted}
</CodeBlock>

`people.d2`
<CodeBlock className="language-d2-incomplete">
    {People}
</CodeBlock>

:::info
Since `.` is used for targeting, if you want to import from a file with `.` in its name,
use string quotes.

`@"schema-v0.1.2"`
:::

### Render of donut-flowchart.d2

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-targeted.svg?inline')}}></div>

## Relative imports

D2 resolves relative imports from the directory of the importing file.
For example, suppose `/Users/you/dev/d2-stuff/x.d2` contains this line.

```d2-incomplete
y: @../y.d2
```

D2 looks for `/Users/you/dev/y.d2` regardless of where you run the command.

:::info
Unnecessary relative imports are removed by autoformat.

`@./x` will be autoformatted to `@x`.
:::

## Absolute imports

The CLI also accepts absolute paths. On Windows, quote the path to keep
the drive colon inside the name. Use forward slashes or escape each
backslash inside double quotes.

```d2-incomplete
# Unix/Linux/Mac
x: @/absolute/path/to/file

# Windows
y: @"C:/absolute/path/to/file"
```
