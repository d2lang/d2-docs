---
description: "Draw two shapes and a labeled arrow in one line of D2. Open the example in the Playground to change the diagram."
pagination_next: tour/shapes
---
import CodeBlock from '@theme/CodeBlock';
import HelloWorld from '@site/static/d2/hello-world.d2';

# Hello World

<CodeBlock className="language-d2">
    {HelloWorld}
</CodeBlock>

<div
className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/hello-world.svg?inline')}}></div>

This declares a connection between two shapes, `x` and `y`, with the label, `hello world`.
