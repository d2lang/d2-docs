---
description: "Draw a UML class diagram in D2. Define fields and methods, show visibility and connect related classes."
---

import CodeBlock from '@theme/CodeBlock';
import DiagramExample from '@site/src/components/DiagramExample';
import Classes1 from '@site/static/d2/classes-1.d2';
import Classes2 from '@site/static/d2/classes-2.d2';
import Classes3 from '@site/static/bespoke-d2/classes-3.d2';

# UML class diagrams

## Fields and methods {#basics}

Use `shape: class` to draw a UML class diagram.

<CodeBlock className="language-d2">
    {Classes1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/classes-1.svg?inline')}}></div>

Each key of a `class` shape defines either a field or a method.

The value of a field key is its type.

Any key that contains `(` is a method, whose value is the return type.

A method key without a value has a return type of void.

:::info Escaping reserved keywords
If you'd like to use a reserved keyword, wrap it in quotes.

```d2
my_class: {
  shape: class
  "label": string
}
```
:::

## Visibilities

You can also use UML-style prefixes to indicate field/method visibility.

| visibility prefix | meaning   |
| ----------------- | --------- |
| none              | public    |
| +                 | public    |
| -                 | private   |
| `\#`              | protected |

Escape the hash in `\#cache: string` so the line declares a protected
field. A bare `#` starts a [comment](./comments.md). Quote a method name
that contains angle brackets, as in `"fetch<T>()": T`.

See [UML visibility](https://www.uml-diagrams.org/visibility.html).

Here's an example with differing visibilities and more complex types:

<CodeBlock className="language-d2">
    {Classes2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/classes-2.svg?inline')}}></div>

## Full example

<DiagramExample src="/img/generated/classes-3.svg" source={Classes3} width={2350} height={1704} wide ratio={1.38} alt="A bank manages debit cards and ATMs. Current and savings accounts inherit from Account. Withdrawals, queries, transfers and PIN validation inherit from ATM Transaction." />
