---
description: "Wrap a D2 diagram in a reusable template so diagrams for different clients can share a consistent design."
---

import CodeBlock from '@theme/CodeBlock';
import ImportsTemplate from '@site/static/d2/imports-template.d2';
import ImportsWrapperTemplate from '@site/static/d2/imports-wrapper-template.d2';

# Template

Save both files in the same directory and run `d2 diagram.d2`.
The spread import adds the shared border and background to the
`template` container. The diagram supplies its own contents.

- `diagram.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsTemplate}
</CodeBlock>

- `imports-wrapper-template.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsWrapperTemplate}
</CodeBlock>

To share a style across the shapes inside the template, add a
[glob](./globs.md) to the template file, such as `*.style.fill: white`.

## Render of `diagram.d2`

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-template.svg?inline')}}></div>
