---
description: "Compare alternative views of a D2 diagram. Inherit the base layer and change just the shapes and connections that differ."
---

import CodeBlock from '@theme/CodeBlock';
import Animated from '@site/static/bespoke-d2/animated.d2';

# Scenarios

A scenario inherits the shapes and connections of its parent board.
Define just the changes for each alternative. One scenario’s edits do
not affect its siblings.

In this example the root board shows a regular deployment. The `hotfix`
scenario dims the usual route and reveals a connection from `local.code`
to `aws.ec2` by changing its opacity from `0` to `1`.

<DiagramZoom name="Deployment changes">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/animated.svg?inline')}}></div>
</DiagramZoom>

<CodeBlock className="language-d2-incomplete">
    {Animated}
</CodeBlock>
