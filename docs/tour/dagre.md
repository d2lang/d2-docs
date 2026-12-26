---
unlisted: true
---

# Dagre in D2 0.x

D2 1.0 uses [TALA](./tala.md). If an older script sets `--layout=dagre`,
remove that flag and any Dagre spacing options. See
[Migrating to D2 1.0](./migrating-to-1-0.md#layout-engines) for the
configuration keys and a way to check your files.

## Reference

The settings below describe the [Dagre engine](https://github.com/dagrejs/dagre)
bundled with D2 v0.12.1. To reproduce an old rendering, use that version
with `--layout=dagre`.

## Spacing

D2 v0.12.1 accepted Dagre spacing in `vars.d2-config.data`.

```text
vars: {
  d2-config: {
    data: {
      dagre-nodesep: 120
      dagre-edgesep: 40
    }
  }
}

gateway -> api
gateway -> worker
```

`dagre-nodesep` controls the spacing between nodes in the same rank (default 60
pixels). `dagre-edgesep` controls the spacing between edges (default 20 pixels).
Both take nonnegative whole numbers. Each value in the diagram takes precedence
over its corresponding CLI flag, `--dagre-nodesep` or `--dagre-edgesep`.

## Pros

Dagre provided fast hierarchical layouts. In D2 1.0, use
[`layout: hierarchical`](./hierarchical-diagrams.md) to arrange children
in ranks.

## Cons

Dagre used curved, multi-segment edges. D2 handled containers separately,
so moving a diagram to TALA can change connection paths and spacing. Review
connections that cross a container boundary.
