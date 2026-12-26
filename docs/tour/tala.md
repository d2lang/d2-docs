---
description: "See how TALA, the built-in D2 layout engine, positions shapes and routes connections in software diagrams."
displayed_sidebar: tourSidebar
---
# TALA

TALA is D2's built-in layout engine. It decides where to put your shapes
and how to route the connections between them.

```sh
d2 --layout=tala input.d2
```

You can [mix layouts](./layouts.md#mix-and-match) in the same diagram
or [pin individual shapes](./positions.md#top-and-left).
Browse [examples rendered with TALA](/examples/overview/).

## Hierarchies

If you want a tree or a pipeline, use [`layout: hierarchical`](./hierarchical-diagrams.md).
You can also [allow diagonal connections](./hierarchical-diagrams.md#route-connections).

## Seeds

Want to see another arrangement of the same diagram? Try a different seed.

```sh
d2 --layout=tala --tala-seeds=7 input.d2
```

You can pass several seeds, e.g. `--tala-seeds=7,11`, and let TALA pick the
best result. By default it starts with `1`, `2` and `3`.

To save the seeds with your diagram, set
[`vars.d2-config.data.tala-seeds`](./vars.md) to `[7; 11]`.
This overrides the CLI flag.

## Watch mode

```sh
d2 --watch --layout=tala input.d2
```

When you change a color or undo an edit, TALA can reuse a recent layout.
This works on single boards without grids or sequences.
In [D2.js](./d2js.md#reuse-a-layout), enable `layoutCache`.
