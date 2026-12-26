---
description: "Change colors, borders, fills and text in D2. Style individual shapes and connections and see examples of each property."
---

import CodeBlock from '@theme/CodeBlock';
import StylesOpacity from '@site/static/d2/styles-opacity.d2';
import StylesStroke from '@site/static/d2/styles-stroke.d2';
import StylesFill from '@site/static/d2/styles-fill.d2';
import StylesFillTransparent from '@site/static/d2/styles-fill-transparent.d2';
import StylesFillPattern from '@site/static/d2/styles-fill-pattern.d2';
import StylesStrokeWidth from '@site/static/d2/styles-stroke-width.d2';
import StylesStrokeDash from '@site/static/d2/styles-stroke-dash.d2';
import StylesBorderRadius from '@site/static/d2/styles-border-radius.d2';
import Pill from '@site/static/d2/pill.d2';
import StylesShadow from '@site/static/d2/styles-shadow.d2';
import Styles3d from '@site/static/d2/styles-3d.d2';
import StylesMultiple from '@site/static/d2/styles-multiple.d2';
import StylesDoubleBorder from '@site/static/d2/styles-double-border.d2';
import StylesFont from '@site/static/d2/styles-font.d2';
import StylesFontSize from '@site/static/d2/styles-font-size.d2';
import StylesFontColor from '@site/static/d2/styles-font-color.d2';
import StylesTableColor from '@site/static/d2/styles-table-color.d2';
import StylesAnimated from '@site/static/bespoke-d2/styles-animated.d2';
import StylesTextDecoration from '@site/static/d2/styles-text-decoration.d2';
import StylesTextTransform from '@site/static/d2/styles-text-transform.d2';
import StylesRoot from '@site/static/d2/styles-root.d2';

# Styles

Use `style` to set colors, borders and text on shapes and connections.
For colors, start with [stroke](#stroke), [fill](#fill) or [font color](#font-color).

Below is a catalog of all valid styles, applied individually to this baseline diagram.

<div style={{maxWidth: 400, margin: "20px auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-base.svg?inline')}}></div>

:::note
The following SVGs are rendered with `direction: right`, but omitted from the shown scripts for
brevity.
:::

:::tip
Want to change the default styles for shapes and/or connections? See [globs to change defaults](/tour/globs/#changing-defaults).
:::

## Style keywords

- [opacity](#opacity)
- [stroke](#stroke)
- [fill](#fill) (shape only)
- [fill-pattern](#fill-pattern) (shape only)
- [stroke-width](#stroke-width)
- [stroke-dash](#stroke-dash)
- [border-radius](#border-radius)
- [shadow](#shadow) (shape only)
- [3D](#3d) (rectangle/square only)
- [multiple](#multiple) (shape only)
- [double-border](#double-border) (rectangles and ovals)
- [font](#font)
- [font-size](#font-size)
- [font-color](#font-color)
- [animated](#animated)
- [bold, italic, underline](#bold-italic-underline)
- [text-transform](#text-transform)
- [root](#root)

## Opacity

Float between `0` and `1`.

<CodeBlock className="language-d2">
    {StylesOpacity}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-opacity.svg?inline')}}></div>

## Stroke

CSS color name, hex code, or a subset of CSS gradient strings.

<CodeBlock className="language-d2">
    {StylesStroke}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-stroke.svg?inline')}}></div>

<br/>

For `sql-table`s and `class`es, `stroke` is applied as `fill` to the body (since `fill` is
already used to control header's `fill`).

<DiagramZoom name="Table borders">
<div style={{maxWidth: 600, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-table-stroke.svg?inline')}}></div>
</DiagramZoom>

## Fill

CSS color name, hex code, or a subset of CSS gradient strings.

<CodeBlock className="language-d2">
    {StylesFill}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-fill.svg?inline')}}></div>

<br/>

For `sql-table`s and `class`es, `fill` is applied to the header.

<DiagramZoom name="Table fill">
<div style={{maxWidth: 600, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-table-fill.svg?inline')}}></div>
</DiagramZoom>

Want transparent?

<CodeBlock className="language-d2">
    {StylesFillTransparent}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-fill-transparent.svg?inline')}}></div>

## Fill Pattern

Available patterns:

- `dots`
- `lines`
- `grain`
- `none` (for cancelling out ones set by certain themes)

<CodeBlock className="language-d2">
    {StylesFillPattern}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-fill-pattern.svg?inline')}}></div>

For `dots` and `lines`, you can customize the pattern color with `style.fill-pattern.color`
or a map under `style.fill-pattern`:

```d2
x.style.fill-pattern: dots {
  color: white
}
```

## Stroke Width

Number between `0` and `15` (decimal values such as `1.5` are supported). Leaf shapes and
connections default to `1.5`, and containers default to `1` at `30%` border opacity
(preserving C4, sequence diagrams, and double-bordered themes).

<CodeBlock className="language-d2">
    {StylesStrokeWidth}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-stroke-width.svg?inline')}}></div>

## Stroke Dash

Integer between `0` and `10`.

<CodeBlock className="language-d2">
    {StylesStrokeDash}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-stroke-dash.svg?inline')}}></div>

## Border Radius

Set `style.border-radius` to a whole number of pixels. Use `0` for sharp corners.

By default, rectangles use `6`, containers use `10` and connection bends use `8`.
SQL tables, classes and the Terminal, Terminal Grayscale and Origami themes use `0`.

<CodeBlock className="language-d2">
    {StylesBorderRadius}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-border-radius.svg?inline')}}></div>

You can [draw a port as a dot](./ports.md#draw-a-port-as-a-dot) or
give a rectangle a high radius to make a pill.

<CodeBlock className="language-d2">
    {Pill}
</CodeBlock>

<div style={{maxWidth: 200, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/pill.svg?inline')}}></div>

## Shadow

`true` or `false`.

<CodeBlock className="language-d2">
    {StylesShadow}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-shadow.svg?inline')}}></div>

## 3D

`true` or `false`.

<CodeBlock className="language-d2">
    {Styles3d}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-3d.svg?inline')}}></div>

## Multiple

`true` or `false`.

<CodeBlock className="language-d2">
    {StylesMultiple}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-multiple.svg?inline')}}></div>

## Double Border

`true` or `false`.

<CodeBlock className="language-d2">
    {StylesDoubleBorder}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-double-border.svg?inline')}}></div>

## Font

Set `mono` for monospace, or `default` to reset a monospaced theme or override back to the
diagram's regular font.

<CodeBlock className="language-d2">
    {StylesFont}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-font.svg?inline')}}></div>

## Font Size

Integer between `8` and `100`.

<CodeBlock className="language-d2">
    {StylesFontSize}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-font-size.svg?inline')}}></div>

## Font Color

CSS color name, hex code, or a subset of CSS gradient strings.

<CodeBlock className="language-d2">
    {StylesFontColor}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-font-color.svg?inline')}}></div>

<br/>

For `sql-table`s and `class`es, `font-color` is applied to the header text only (theme
controls other colors in the body).

<DiagramZoom name="Table text color">
<div style={{maxWidth: 600, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-table-color.svg?inline')}}></div>
</DiagramZoom>

## Animated

`true` or `false`. To send a dot or image along a connection, [animate its icon](./animation.md#animate-connection-icons).

<CodeBlock className="language-d2">
    {StylesAnimated}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-animated.svg?inline')}}></div>

## Bold, italic, underline

`true` or `false`.

<CodeBlock className="language-d2">
    {StylesTextDecoration}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-text-decoration.svg?inline')}}></div>

## Text transform

`text-transform` changes the casing of labels.

- `uppercase`
- `lowercase`
- `title`
- `none` (used for negating caps lock that special themes may apply)

<CodeBlock className="language-d2">
    {StylesTextTransform}
</CodeBlock>

<div style={{maxWidth: 400, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-text-transform.svg?inline')}}></div>

## Root

Some styles are applicable at the root level. For example, to set a diagram background
color, use `style.fill`.

Currently the set of supported keywords are:

- `fill`: diagram background color
- `fill-pattern`: background fill pattern
- `stroke`: frame around the diagram
- `stroke-width`
- `stroke-dash`
- `double-border`: two frames, which is a popular framing method

<CodeBlock className="language-d2">
    {StylesRoot}
</CodeBlock>

<div style={{maxWidth: 400, margin: "20px auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/styles-root.svg?inline')}}></div>

:::info
All diagrams in this documentation are rendered with `pad=0`. If you're using `stroke` to
create a frame for your diagram, you'll likely want to add some padding.
:::
