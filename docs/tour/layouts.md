---
pagination_next: tour/tala
---
import CodeBlock from '@theme/CodeBlock';
import WebPImage from '@site/src/components/WebPImage';
import DirectionRight from '@site/static/d2/direction-right.d2';
import DirectionUp from '@site/static/d2/direction-up.d2';

# Overview

D2 supports using a variety of different layout engines. The choice of layout engines can
significantly influence your overall diagram. Each layout also has varying degrees of
support for certain keywords. Though we try our best to keep things consistent, ultimately
we have the most control over our custom-built layout engine and are limited by what the
other layout engines support.

## Layout engines

- [TALA](/tour/tala/) is D2's native layout engine for software architecture diagrams
  (default starting in v0.12.0). It supports orthogonal routing, nested directions, and
  fixed positions.
- [ELK](/tour/elk/) provides layered and other layouts with configurable spacing and ordering.

Run `d2 layout` to list the engines in your installation, and `d2 layout tala` or
`d2 layout elk` for engine-specific options.
Select one with `d2 --layout=elk input.d2`, the `D2_LAYOUT` environment variable, or
`vars.d2-config.layout-engine` in the diagram.

:::info Changing the default
D2 v0.11.0 and earlier default to Dagre. Starting in D2 v0.12.0, TALA is the default and
the built-in Dagre engine has been removed. To preview how your diagram changes, compare
`d2 input.d2` on v0.11.0 with `d2 --layout=tala input.d2` (or with D2 v0.12.0).
If you already selected ELK, your diagram will keep using ELK. See the
[Dagre migration guide](/tour/dagre/) for old files and CI configurations.
:::

### Layout-specific functionality

Layout engines support different positioning and routing features.

- `near` set to another object. `near` can be set to constants for all layout engines, but
  only TALA can use it to set to objects.
- `top` and `left` to lock positions only work in TALA.
- `shape: hierarchy` (and `shape: hierarchy { orthogonal: false }`) for layered scopes and
  non-orthogonal hierarchy routing works in TALA.

## Direction

Set `direction` to one of the following to influence an explicit direction your diagram
flows towards.

:::info Options
- `up`
- `down`
- `right`
- `left`
:::

<CodeBlock className="language-d2">
    {DirectionRight}
</CodeBlock>

<div
className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/direction-right.svg2')}}></div>

<CodeBlock className="language-d2">
    {DirectionUp}
</CodeBlock>

<div
className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/direction-up.svg2')}}></div>

### Directions per container (TALA only)

:::info
ELK only supports setting `direction` at the global level, while TALA supports setting
directions per container.
:::

```d2
vars: {
  d2-config: {
    layout-engine: tala
  }
}
direction: down
a -> b -> c

b: {
  direction: right
  1 -> 2 -> 3
}

a: {
  direction: left
  foo -> bar
}
```

<WebPImage src={require('@site/static/img/screenshots/tala-direction.png').default} webpSrc={require('@site/static/img/screenshots/tala-direction.webp').default} alt="directions in TALA" />
