---
description: "Split a large D2 diagram across files. Link a system overview to more detailed diagrams of services and data."
---

import CodeBlock from '@theme/CodeBlock';
import ImportsNested from '@site/static/bespoke-d2/imports-nested.d2';
import ServiceB from '@site/static/bespoke-d2/serviceB.d2';
import Data from '@site/static/bespoke-d2/data.d2';

# Nested composition

Save the three files below in one directory. Render `overview.d2` to
include the details from `serviceB.d2` and, in turn, `data.d2`.
Each file describes a single level of the composition.

### `overview.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsNested}
</CodeBlock>

### `serviceB.d2`
<CodeBlock className="language-d2-incomplete">
    {ServiceB}
</CodeBlock>

### `data.d2`
<CodeBlock className="language-d2-incomplete">
    {Data}
</CodeBlock>

## Render of `overview.d2`

<embed src={require('@site/static/img/generated/imports-nested.pdf').default} width="100%" height="800"
 type="application/pdf" />
