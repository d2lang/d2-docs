---
description: "Position D2 shapes, labels and icons with near. Pin a shape to a specific location with top and left."
---

import CodeBlock from '@theme/CodeBlock';
import WebPImage from '@site/src/components/WebPImage';
import NearConstant from '@site/static/d2/near-constant.d2';
import NearContainer from '@site/static/d2/near-container.d2';
import NearExplanation from '@site/static/d2/near-explanation.d2';
import NearLabelIcon from '@site/static/d2/near-label-icon.d2';
import BorderLabel from '@site/static/d2/border-label.d2';
import TooltipNear from '@site/static/d2/tooltip-near.d2';

# Positions

D2 positions shapes for you. Use `near` to suggest a location, or
[`top` and `left`](#top-and-left) to pin a shape in place.

## Near

D2 allows you to position items on set points around your diagram.

:::info Possible values
`top-left`, `top-center`, `top-right`,

`center-left`, `center-right`,

`bottom-left`, `bottom-center`, `bottom-right`
:::

Let's explore some use cases:

### Giving your diagram a title

<CodeBlock className="language-d2">
    {NearConstant}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/near-constant.svg?inline')}}></div>

### Creating a legend

<CodeBlock className="language-d2">
    {NearContainer}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/near-container.svg?inline')}}></div>

### Longform description or explanation

<CodeBlock className="language-d2">
    {NearExplanation}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/near-explanation.svg?inline')}}></div>

## Label and icon positioning

Set `label.near` or `icon.near` to position a label or icon inside a shape.
Use one of the [eight positions above](#near) or `center-center`.

<CodeBlock className="language-d2">
    {NearLabelIcon}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/near-label-icon.svg?inline')}}></div>

### Outside and border

To place a label or icon outside a shape, start with `outside-`.
To place it on the border, use `border-`. Then specify the side first
and the alignment along that side second.

| Side | Alignment | Example |
| --- | --- | --- |
| `top` or `bottom` | `left`, `center`, `right` | `outside-top-right` |
| `left` or `right` | `top`, `center`, `bottom` | `border-left-center` |

For example, `outside-top-left` puts the label above the shape, aligned
to its left edge. `outside-left-top` puts it to the left, aligned to the top.

<CodeBlock className="language-d2">
    {BorderLabel}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/border-label.svg?inline')}}></div>

## Tooltip near

By default a tooltip appears on hover. Set `tooltip.near` to one of the
[eight positions above](#near) to keep the tooltip visible.

<CodeBlock className="language-d2">
    {TooltipNear}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/tooltip-near.svg?inline')}}></div>

## Near objects

To keep two shapes close together, set `near` to the other shape's
absolute ID. This is a hint to [TALA](./tala.md).

```d2
vars: {
  d2-config: {
    layout-engine: tala
  }
}
aws: {
  load_balancer -> api
  api -> db
}
gcloud: {
  auth -> db
}

gcloud -> aws

explanation: |md
  # Why do we use AWS?
  - It has more uptime than GCloud
  - We have free credits
| {
  near: aws
}
```

<WebPImage src={require('@site/static/img/screenshots/text-2.png').default} webpSrc={require('@site/static/img/screenshots/text-2.webp').default} alt="text near example" width={800}/>

## Top and left

Set `top` and `left` together to pin a shape in place. TALA will
position the other shapes around it.

```d2
x: {
  top: 100
  left: 100
}
x -> y
```

You can run the example with [TALA](./tala.md).

```shell
d2 --layout=tala input.d2 output.svg
```
