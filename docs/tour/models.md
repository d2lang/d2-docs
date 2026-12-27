---
description: "Define objects and relationships once. Use D2 to show a subset of a model or focus on connections to one object."
---

import CodeBlock from '@theme/CodeBlock';
import Suspend from '@site/static/d2/suspend.d2';
import Suspend2 from '@site/static/d2/suspend-2.d2';
import Suspend3 from '@site/static/d2/suspend-3.d2';
import Suspend4 from '@site/static/d2/suspend-4.d2';

# Models

Define the shapes and connections once. You can then show different
parts of the same diagram. Here’s a model of diners and restaurants.

<CodeBlock className="language-d2">
    {Suspend}
</CodeBlock>

<DiagramZoom name="Restaurants and diners">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/suspend.svg?inline')}}></div>
</DiagramZoom>

Use `suspend` to hide a shape or connection and `unsuspend` to bring
it back. This example uses [globs](./globs.md) to hide everything,
then restores only connections to `db`. Restoring the connection also
brings back its endpoints, `api` and `db`.

```d2
api -> db: reads
worker -> cache: writes

**: suspend
(** -> **)[*]: suspend

(** -> **)[*]: unsuspend {
  &dst: db
}
```

The examples below apply the same technique to diners and restaurants.

## Show only top-level shapes {#show-only-top-level}

<CodeBlock className="language-d2">
    {Suspend2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/suspend-2.svg?inline')}}></div>

## Show only connections to one restaurant {#show-only-connection-to-x}

<CodeBlock className="language-d2">
    {Suspend3}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/suspend-3.svg?inline')}}></div>

## Show only likes

<CodeBlock className="language-d2">
    {Suspend4}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/suspend-4.svg?inline')}}></div>

## Reuse a model with imports {#utilizing-imports}

The examples repeat the full model so you can try each one on its own.
To keep one copy, save the definitions in a file and
[import them into separate views](./model-view.md).
