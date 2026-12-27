---
description: "Split a D2 diagram into boards. Use layers to show detail, scenarios to compare alternatives and steps to show change over time."
pagination_next: tour/layers
---

# Intro to Composition

A D2 file starts with a root board. Add boards to show a different
level of detail, an alternative design or a change over time.

This animated SVG switches between the usual deployment and a hotfix.

<DiagramZoom name="Deployment changes">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/animated.svg?inline')}}></div>
</DiagramZoom>

Choose a keyword based on what the next board should inherit.

| Keyword | Starting point |
| --- | --- |
| [`layers`](./layers.md) | A fresh board with its own shapes and connections. |
| [`scenarios`](./scenarios.md) | A copy of the parent board’s shapes and connections. |
| [`steps`](./steps.md) | The parent board for the first step, then the preceding step. |

For example, this root board contains two shapes and an arrow.

```d2-incomplete
# Root board
x -> y
```

Add a layer to draw a separate set of shapes.

```d2-incomplete
# Root board
x -> y
layers: {
  # Board named "numbers" that does not inherit anything from root
  numbers: {
    1 -> 2
  }
}
```

The root board contains `x` and `y`. The `numbers` layer contains
`1` and `2`. See [exporting multiple boards](./composition-formats.md)
for linked SVGs, animations and other output formats.
