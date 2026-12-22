---
description: "Group shapes inside containers, nest services in a network and connect objects across container boundaries in D2."
---

import CodeBlock from '@theme/CodeBlock';
import Containers1 from '@site/static/d2/containers-1.d2';
import Containers2 from '@site/static/d2/containers-2.d2';
import Containers3 from '@site/static/d2/containers-3.d2';
import ContainersUnderscore from '@site/static/d2/containers-underscore.d2';

# Containers

Use a dot to put one shape inside another, e.g. `server.process`.

<CodeBlock className="language-d2">
    {Containers1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/containers-1.svg?inline')}}></div>

## Nested syntax

You can avoid repeating containers by creating nested maps.

<CodeBlock className="language-d2">
    {Containers2}
</CodeBlock>

<DiagramZoom name="Cloud providers">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/containers-2.svg?inline')}}></div>
</DiagramZoom>

## Container labels

There are two ways to label a container.

### 1. Shorthand container labels

```d2-incomplete
gcloud: Google Cloud {
  ...
}
```

### 2. Reserved keyword `label`

```d2-incomplete
gcloud: {
  label: Google Cloud
  ...
}
```

## Example

<CodeBlock className="language-d2">
    {Containers3}
</CodeBlock>

<DiagramZoom name="Cloud deployment">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/containers-3.svg?inline')}}></div>
</DiagramZoom>

You can give a container its own [layout](./layouts.md#mix-and-match).
To connect to an input or output on its border, use a [port](./ports.md).

## Reference parent

To connect to something outside the container, use `_` to refer to its parent.

<CodeBlock className="language-d2">
    {ContainersUnderscore}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/containers-underscore.svg?inline')}}></div>
