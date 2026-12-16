---
unlisted: true
---

# Dagre

**[🔗 Gallery](/examples/dagre)**

For versions of D2 that include Dagre, this page describes its engine options.
See [Layouts](./layouts.md) for the layouts you can use inside a diagram.

## Reference

[https://github.com/dagrejs/dagre](https://github.com/dagrejs/dagre)

## Spacing

You can set Dagre spacing in `vars.d2-config.data` (available in D2 v0.10.0 and later).

```d2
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

- Very fast.
- Battle tested (thanks to MermaidJS, which exclusively uses Dagre for its flowcharts).
- Generally good results.
- Theory behind algorithms are the papers that power Graphviz.
- Renders hierarchical layouts well.

## Cons

- Unmaintained. Development stopped in 2018.
- Makes some inexplicable edge routing decisions occasionally
  ([https://github.com/dagrejs/dagre/issues/256](https://github.com/dagrejs/dagre/issues/256)).
- Layout algorithm is strictly hierarchical, even if underlying diagram is not
  hierarchical.
- Container child to another container (or another container child) is not natively
  supported by dagre. D2 has added a shim to make it work, but there's some core algorithm
  considerations that are missed due to the shim.
- Multi-segment edge routes are curved, instead of orthogonal. Can result in unaesthetic
  squiggly lines.
