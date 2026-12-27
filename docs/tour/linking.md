---
description: "Make a shape open another board in the same D2 diagram. Use internal links to move between views."
---

import CodeBlock from '@theme/CodeBlock';
import Cat from '@site/static/bespoke-d2/cat.d2';
import LOTR from '@site/static/bespoke-d2/lotr.d2';

# Linking between boards

We've introduced `link` before as a way to jump to external resources. They can also be
used to create interactivity to jump to other boards. We'll call these "internal links".

Board names are case-insensitive. If you declare `layers.Build`, both
`a.link: layers.build` and `--target=build` select that board. D2 keeps
the spelling `Build` in exported filenames.

Within a parent board, give layers, scenarios and steps distinct names.
For example, a layer named `Build` and a step named `build` would conflict.

<CodeBlock className="language-d2-incomplete">
    {Cat}
</CodeBlock>

<embed src={require('@site/static/img/generated/cat.pdf').default} width="100%" height="800"
 type="application/pdf" />

:::info
If your board name has a `.`, use quotes to target that board.
For example:

```d2-incomplete
a.link: layers."2012.06"

layers: {
  "2012.06": {
    hello
  }
}
```
:::

## Parent reference

The underscore `_` is used to refer to the parent scope, but when used in `link` values,
they refer not to parent containers, but to parent boards.

<CodeBlock className="language-d2-incomplete">
    {LOTR}
</CodeBlock>

<embed src={require('@site/static/img/generated/lotr.pdf').default} width="100%" height="800"
 type="application/pdf" />

## Backlinks

Notice how the navigation bar at the top is clickable. You can easily return to the root
or any ancestor page by clicking on the text.
