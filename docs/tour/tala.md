---
displayed_sidebar: tourSidebar
---
# TALA

TALA is D2’s built-in layout and routing engine. You can
[mix layouts](./layouts.md#mix-and-match) in one diagram, set
[`direction`](./layouts.md#direction) per container and
[pin shapes](./positions.md#top-and-left) in place.

Run `d2 --layout=tala input.d2` to render the [layout examples](./layouts.md)
with TALA. See the [gallery](/examples/tala/) for complete diagrams.

## Hierarchies

Use [`layout: hierarchical`](./hierarchical-diagrams.md) for a diagram or
container with several levels. Set `orthogonal: false` to
[allow diagonal and curved connections](./hierarchical-diagrams.md#route-connections).

## Seeds

Each seed gives TALA a different starting point. By default, TALA tries seeds
`1`, `2` and `3`. On crowded diagrams it may try one extra seed or a layered
layout. It keeps the best completed layout.

To limit the search to two seeds, run `d2 --layout=tala --tala-seeds=7,11 input.d2`
or set `vars.d2-config.data.tala-seeds: [7; 11]` in the diagram. The diagram
takes precedence over the flag. Even listing `[1; 2; 3]` in the diagram turns
off the extra attempt.

Put your preferred seeds first. On some diagrams with 40 to 200 connections,
TALA can skip routing a weaker layout after it finishes the first two.

## Watch mode

`d2 --watch --layout=tala input.d2` remembers up to four recent layouts in
memory. If you change a fill color or undo an edit, D2 can reuse the positions
and routes from a previous layout. This works on single boards without grids
or sequence diagrams. In [D2.js](./d2js.md#reuse-a-layout), opt in with `layoutCache`.

## Keeping positions stable

- A small change to a label or structure can change the overall arrangement,
  even with the same seeds. Use [`top` and `left`](./positions.md#top-and-left)
  to lock a shape in place.
