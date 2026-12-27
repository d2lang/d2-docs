---
description: "Add icons to D2 diagrams. Place an image inside a shape, use a standalone icon and position its label."
sidebar_label: Icons & Images
---
import CodeBlock from '@theme/CodeBlock';
import Icons1 from '@site/static/d2/icons-1.d2';
import IconPlacement from '@site/static/d2/icon-placement.d2';
import IconsImage from '@site/static/d2/icons-image.d2';

# Icons

:::tip
We host a collection of icons commonly found in software architecture diagrams for free to
help you get started: [https://icons.d2lang.com](https://icons.d2lang.com).
:::

Set `icon` to the URL of an image. Use a public HTTPS URL so others can
render the diagram in the Playground.

<CodeBlock className="language-d2">
    {Icons1}
</CodeBlock>

<div style={{width: "200px", margin: "0 auto 20px auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/icons-1.svg?inline')}}></div>

:::info
With the CLI, you can also use a local file. For `icon: ./my_cat.png`,
save the image beside the diagram. The file must be available wherever
you run D2.
:::

D2 places icons automatically. In this diagram, containers have icons in
the top left, and the EC2 instance has a centered icon.

<CodeBlock className="language-d2">
    {IconPlacement}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/icon-placement.svg?inline')}}></div>

:::info
Use [`icon.near`](./positions.md#label-and-icon-positioning) to choose an icon’s position.
:::

An [animated connection](./animation.md#animate-connection-icons) uses a circle
by default. Set `icon` on the connection to send your own image.

## Add `shape: image` for standalone icon shapes

<CodeBlock className="language-d2">
    {IconsImage}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/icons-image.svg?inline')}}></div>

Set `width` and `height` on the shape. Inside `shape: image`, set the image
URL with `src` and control how the image fits in that space.
Use `fit` to choose `contain`, `cover`, `fill`, `none` or `scale-down`.
Set `position` to `center` or an anchor such as `top-center` or `center-right`.
For rounded corners, set `icon.style.border-radius` on the shape.

```d2
preview: {
  shape: image {
    src: https://icons.d2lang.com/tech/022-server.svg
    fit: contain
    position: center-right
  }
  width: 240
  height: 160
}
```
