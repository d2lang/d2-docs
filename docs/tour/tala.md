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
- First-class consideration for containers.
- `direction` can be set per-container.
- `near` can be specified to be to another shape.
- `sql-table` connections point to the exact row.
- Dynamic label positioning to avoid obstructions.
- Connections for grid cells use TALA's routing engine instead of always straight lines.
- Supports layered hierarchies via `shape: hierarchy` (at the root or on individual
  containers) and opt-in non-orthogonal routing via `shape: hierarchy { orthogonal: false }`,
  with an automatic layered fast path for dense directed graphs.

## Hierarchies

Set `shape: hierarchy` on the diagram or on a container to request a layered TALA layout
(defaulting to `direction: down` when omitted). Pass `orthogonal: false` (default `true`)
to route hierarchy edges directly with straight lines and smooth cubic Bézier detours while
keeping outer container connections orthogonal:

```d2
vars.d2-config.layout-engine: tala

pipeline: {
  shape: hierarchy {
    orthogonal: false
  }
  direction: right
  ingest -> transform -> serve
  ingest -> audit -> serve
}
```

## Seeds

TALA automatically picks a search size. Flat flowcharts can finish with a layered
layout. For the general search, graphs with at least 24 nodes or edges start from
one seed, and smaller graphs try three. Larger graphs also skip optional full
placements for spacing and alternate ranks. To compare specific starts and
enable the extended placement search, use `--tala-seeds=1,2,3` on the CLI or
`vars.d2-config.data.tala-seeds` in D2 source.

## Cons

- Because TALA searches across layouts, a small change to a label or structure can change
  the overall arrangement (use `top`/`left` or `--tala-seeds` to pin a layout).
