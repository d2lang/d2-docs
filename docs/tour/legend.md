---
description: "Explain a diagram’s symbols with a D2 legend. Add entries, hide shapes and change the legend title."
---

import CodeBlock from '@theme/CodeBlock';
import Legend from '@site/static/d2/legend.d2';
import LegendHidden from '@site/static/d2/legend-hidden.d2';

# Legend

Define a legend in `vars.d2-legend`.

<CodeBlock className="language-d2">
    {Legend}
</CodeBlock>

<div style={{width: "100%"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/legend.svg?inline')}}></div>

## Hiding shapes

A connection such as `a -> b` adds three entries to the legend, one for
each shape and one for the connection. To show just the connection, set
`style.opacity: 0` on both shapes inside the legend.

<CodeBlock className="language-d2">
    {LegendHidden}
</CodeBlock>

<div style={{width: "100%"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/legend-hidden.svg?inline')}}></div>

## Rename "legend"

Set the label of `d2-legend` to change the title. This example uses
the Japanese title `凡例`.

```d2
vars: {
  d2-legend: "凡例" {
    storage: Database {shape: cylinder}
  }
}

API -> DB
DB.shape: cylinder
```
