---
sidebar_label: Migrating from Dagre
---

# Migrating from Dagre

Dagre was the default layout in D2 v0.11.0 and earlier. Starting in D2 v0.12.0,
[TALA](/tour/tala/) is the built-in default and Dagre has been removed. Layout geometry
can change even when the shapes and connections in your source are unchanged.

D2 v0.12.0 reports explicit Dagre selections and retired Dagre spacing options as errors
across the CLI, Go library, D2.js, `d2 serve`, and language server.

## Migration steps

1. On v0.11.0, save a representative diagram with `d2 --layout=dagre input.d2 before.svg`.
2. Remove `--layout=dagre` and `D2_LAYOUT=dagre`, and update `vars.d2-config.layout-engine: dagre`
   (including imported config files). Running `d2 fmt` automatically replaces
   `vars.d2-config.layout-engine: dagre` with `tala`, or select `elk` explicitly if needed.
3. Remove `--dagre-nodesep`, `--dagre-edgesep`, and their `vars.d2-config.data` keys
   `dagre-nodesep` and `dagre-edgesep`.
4. Render with TALA (`d2 input.d2 after.svg` on v0.12.0, or `d2 --layout=tala input.d2 after.svg`
   to preview on v0.11.0) and compare the two files. Try [ELK](/tour/elk/) with
   `--layout=elk` if you prefer a layered layout, or add `shape: hierarchy` on scopes where
   you want layered placement in TALA.
5. Rebuild checked-in images and review their spacing, connections, and labels.

## Retired spacing and library callers {#spacing}

- **Spacing:** Dagre's `--dagre-nodesep` and `--dagre-edgesep` options (and their
  `vars.d2-config.data` keys) are removed. TALA and ELK use different spacing models; run
  `d2 layout tala` or `d2 layout elk` for the available options.
- **Go library:** `d2layouts/d2dagrelayout` has been removed. Call `d2lib.Compile` without
  a layout override to use the built-in TALA default, or import `d2layouts/d2talalayout`
  for low-level layout and routing.
- **D2.js and HTTP server:** Remove `{ layout: "dagre" }` overrides in D2.js and
  `?layout=dagre` query parameters in `d2 serve` to use the TALA default, or switch to
  `"tala"` or `"elk"`.

To reproduce an old Dagre rendering, keep the original D2 version and fonts.
The [Dagre gallery](/examples/dagre/) preserves examples from before the change.
