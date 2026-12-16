import CodeBlock from '@theme/CodeBlock';
import Dimensions from '@site/static/d2/dimensions.d2';

# Dimensions

You can specify the `width` and `height` of most shapes.

:::info
You can also set these keywords on containers. [TALA](./tala.md) may increase
the dimensions to fit the children.
In a [grid](./grid-diagrams.md#gap-size), use `width: fit` or `height: fit`
on a cell to keep its natural size and center it along that axis.
:::

<CodeBlock className="language-d2">
    {Dimensions}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/dimensions.svg2')}}></div>
