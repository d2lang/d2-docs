---
description: "Keep styles in a separate D2 file and import the same classes into multiple diagrams."
---

import CodeBlock from '@theme/CodeBlock';
import Classes from '@site/static/d2/classes.d2';
import ImportsClassesMain from '@site/static/d2/imports-classes-main.d2';

# Modular classes

This pattern mirrors web development, separating HTML and CSS.

## `classes.d2`
<CodeBlock className="language-d2-incomplete">
    {Classes}
</CodeBlock>

## `main.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsClassesMain}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-classes-main.svg?inline')}}></div>
