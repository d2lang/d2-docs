---
pagination_next: tour/elk
---

# TALA

**[🔗 Gallery](/examples/tala)**

D2's built-in default layout and edge-routing engine (starting in v0.12.0), designed
specifically for software architecture diagrams.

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

TALA compares three deterministic starting seeds by default, 1, 2 and 3, and
selects the best complete layout. Use `--tala-seeds` on the CLI,
`D2_TALA_SEEDS` in the environment (v0.12.0+), or
`vars.d2-config.data.tala-seeds` in D2 source to choose a different list.
Diagram settings take precedence over `--tala-seeds`, which takes precedence
over `D2_TALA_SEEDS`.

## Cons

- Because TALA searches across layouts, a small change to a label or structure can change
  the overall arrangement (use `top`/`left` or `--tala-seeds` to pin a layout).
