# TALA

**[🔗 Gallery](/examples/tala)**

D2's built-in layout and edge-routing engine designed specifically for software
architecture diagrams.

## Pros

- As a general orthogonal layout engine, TALA is not constrained to one type like
  hierarchies or trees or radial. For fundamentally non-hierarchical layouts, TALA can
  produce diagrams like a human would on a whiteboard.
- `top` and `left` can be used to lock positions.
- Considers and prefers symmetry.
- [Cycle diagrams](./cycle-diagrams.md) can rotate to face callers or keep the first node on a fixed side.
- First-class consideration for containers.
- `direction` can be set per-container.
- `near` can refer to another shape.
- `sql-table` connections point to the exact row.
- Dynamic label positioning to avoid obstructions.
- Connections for grid cells use TALA's routing engine instead of always straight lines.
- Supports layered hierarchies via `shape: hierarchy` (at the root or on individual
  containers) and opt-in non-orthogonal routing via `shape: hierarchy { orthogonal: false }`,
  with an automatic layered fast path for dense directed graphs.

## Hierarchies

Set `shape: hierarchy` on the diagram or on a container to arrange shapes in layers.
The default direction is `down`. Connections turn at right angles by default.
Set `orthogonal: false` to use straight lines and smooth curves around obstacles.

```d2
vars.d2-config.layout-engine: tala

source -> pipeline -> dashboard
pipeline: {
  shape: hierarchy {orthogonal: false}
  direction: right
  ingest -> transform -> serve
  ingest -> audit -> serve
}
```

Here, only the connections inside `pipeline` can curve. Each connection uses the
setting of the smallest container that holds both ends. If you set
`orthogonal: false` on the diagram, set it again on any nested container whose
connections should also curve.

A hierarchy container takes the same styles as a rectangle, including
`style.border-radius`, `style.3d` and `style.double-border`.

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

## Cons

- A small change to a label or structure can change the overall arrangement,
  even with the same seeds. Use [`top` and `left`](./positions.md#top-and-left)
  to lock a shape in place.
