---
description: "Set the width and height of D2 shapes in pixels and see how containers and grid cells affect the result."
---

import CodeBlock from '@theme/CodeBlock';
import Dimensions from '@site/static/d2/dimensions.d2';

# Dimensions

Set `width` and `height` in pixels. A [container](./containers.md)
can grow to fit its children.

<CodeBlock className="language-d2">
    {Dimensions}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/dimensions.svg?inline')}}></div>

In a [grid](./grid-diagrams.md#gap-size), shapes fill their cells by default.
Use `width: fit` or `height: fit` to keep a shape at its natural size along that axis.
