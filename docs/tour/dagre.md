---
sidebar_label: Migrating from Dagre
---

# Migrating from Dagre

Dagre is the default layout in D2 v0.11.0. The next release uses [TALA](/tour/tala/)
by default and removes built-in Dagre support. Layout geometry can change even when
the shapes and connections in your source are unchanged.

1. On v0.11.0, save a representative diagram with `d2 --layout=dagre input.d2 before.svg`.
   On the new release, render the same source with `d2 --layout=tala input.d2 after.svg`.
   Compare the two files. TALA on v0.11.0 uses an earlier layout search and can produce different geometry.
   Try [ELK](/tour/elk/) with `--layout=elk` if you prefer a layered layout.
2. Remove `--layout=dagre`, `D2_LAYOUT=dagre`, or `layout-engine: dagre`. Select
   `tala` explicitly to use the same engine on v0.11.0 and the new release.
3. Remove `--dagre-nodesep`, `--dagre-edgesep`, and their `vars.d2-config.data` keys
   `dagre-nodesep` and `dagre-edgesep`. ELK has its own [spacing options](/tour/elk/).
4. Rebuild checked-in images and review their spacing, connections, and labels.

To reproduce an old Dagre rendering, keep the original D2 version and fonts.
The [Dagre gallery](/examples/dagre/) preserves examples from before the change.
