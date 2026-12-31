---
title: Migrating to D2 1.0
description: "Update layouts, arrows, board names, filters, SQL tables and themes for D2 1.0."
---

# Migrating to D2 1.0

Before upgrading, save a rendering of your diagram. With [D2 v0.12.2](../releases/0.12.2.md),
run `d2 validate diagram.d2` to find flat grid keys, Dagre and ELK settings
in the source, and deprecated spellings in unused classes and filters.
Compare the old and new renderings. Check grids, arrows and filters even
if validation is quiet. Some diagrams still compile with different results.

## Layout engines

TALA is the only built-in engine in D2 1.0. Check the command that runs D2
as well as the diagram itself.

| Where to look | What to change |
| --- | --- |
| CLI, build scripts and editor settings | Remove `--layout=dagre`, `--layout=elk` or their `-l` equivalents. Use `--layout=tala` to choose TALA explicitly. |
| Environment | Unset `D2_LAYOUT` or set it to `tala`. |
| `vars.d2-config.layout-engine` | Replace `dagre` or `elk` with `tala`, or omit the setting. |
| Spacing and routing | Remove `--dagre-nodesep`, `--dagre-edgesep` and `--elk-*` flags. Remove the corresponding engine settings from `vars.d2-config.data`. Keep your own metadata. |

With the 1.0 CLI, `d2 fmt --diff diagram.d2` previews how formatting will
replace literal engine selections. Check the diff before applying it with
`d2 fmt diagram.d2`. The formatter leaves engine-specific data, variables
and the syntax changes below for you to review. D2 rejects old Dagre spacing
keys and warns about recognized ELK settings it ignores.

Compare the new output with your saved rendering. For a tree, try
`layout: hierarchical`. To arrange a particular set of children in rows,
use `layout: grid` on their container. These [layouts](./layouts.md) can
coexist in one diagram. They have different spacing and routing rules from
the old engines.

## Arrows and wildcards

Use `--`, `->`, `<-` or `<->`. Longer arrows such as `--->` still work.

| If you wrote | To keep the same connection |
| --- | --- |
| `a < b` | `a <- b` |
| `a <> b` | `a <-> b` |
| `a -* b` | `a -- b` |

Quote a whole key that contains a comparison or a generic type, such as
`"latency < 100ms"` or `"Repo<Order>"`. In a label, `latency: < 100ms`
works without quotes.

Check for an asterisk touching an arrow. In 0.12.2, `app --*db` connected
`app` to a shape named `db`. In 1.0, the star belongs to the destination
pattern. Write `app -- db` for the one shape or `app -- *db` to match every
name ending in `db`. The space makes the pattern work in both versions.

```d2
eastdb
westdb
app -- *db
```

A hyphen inside a name stays part of the [glob](./globs.md).
For example, `svc-*.style.fill: red` styles `svc-1` and `svc-2`.

## Board names and filters

- [Board links](./linking.md) and `--target` match names regardless of case.
  D2 uses the declared spelling for output filenames. If a layer named
  `Build` and a step named `build` share a parent, rename one of them.
- [Endpoint filters](./globs.md#connection-endpoint-filters) match IDs
  case-insensitively, one segment at a time. Use `&src: api.east` for `East`
  inside `API`. For one shape named `API.East`, write `&src: "api.east"` or
  `&src: api\.east`. The same rules apply to `&dst` and negated filters.
- `&class: Store` also finds members of `store`. Label and URL filters
  remain case-sensitive.

Check the set of matches before applying a rule that deletes objects
or connections with `null`.

## Sequence diagrams

The two old spellings had different behavior.

| D2 0.x | D2 1.0 |
| --- | --- |
| `shape: sequence-diagram` | `layout: sequence` |
| `shape.numbered` on the diagram | `layout.numbered` |
| `shape.mirrored` on the diagram | `layout.mirrored` |
| `shape: sequence_diagram` | `layout: sequence` and explicit roles for groups and notes |

The underscore spelling inferred roles from the surrounding messages. For
example, in this older diagram `conversation` grouped two messages.

```text
shape: sequence_diagram
alice
bob
conversation: {
  alice -> bob: Hello
  bob -> alice: Welcome
}
```

Changing the first line alone makes `conversation` a third actor. Mark
it as an edge group to keep the original two actors. Use `numbered: false`
to leave the messages unnumbered.

```d2
layout: sequence {numbered: false}
alice
bob
conversation: {
  shape: edge-group
  alice -> bob: Hello
  bob -> alice: Welcome
}
```

Use `shape: page` for a note and `shape: actor-group` for a group of
participants. A child of an actor without a shape is a span. Compare actor
order, message endpoints, span labels and activation boundaries. Keep the
options of an individual edge group on its `shape`. See
[Sequence diagrams](./sequence-diagrams.md).

## Grids

Put grid settings on the same object under `layout: grid`.

| Flat key | Inside `layout: grid` |
| --- | --- |
| `grid-rows` | `rows` |
| `grid-columns` | `columns` |
| `grid-gap` | `gap` |
| `horizontal-gap` | `horizontal-gap` |
| `vertical-gap` | `vertical-gap` |
| `grid-map` | `map` |

The new default fills each row from left to right. If `grid-columns` came
first or was the only dimension, add `flow: column` for top-to-bottom
placement. Leave sequence and message spacing alone.

```d2
layout: grid {
  columns: 2
  rows: 2
  flow: column
  gap: 12
}
A
B
C
D
```

The old layout could balance a row unevenly. If three boxes sat above one
wide box, `rows: 2` alone would give you two boxes per row. Repeat the
wide box's name to span the bottom row. A `map` defines its own dimensions
and order. Omit `rows`, `columns` and `flow` when using one.

```d2
layout: grid {
  widths: equal
  map: |
    Build  Test  Deploy
    Logs   Logs  Logs
  |
}
```

Check the space around nested grids. In a named grid with no explicit
spacing, the old inset was 60 pixels. The new inset follows the gap, which
defaults to 40 pixels. Use `layout.padding: 60` to restore the old inset.
A fitted track such as `layout.widths: fit` keeps its natural width.
See [Grid diagrams](./grid-diagrams.md) for sizing and nested grids.

In a sequence diagram, a legend with a fixed position such as
`near: bottom-center` can use `layout: grid` in D2 v0.12.2 and later.
Upgrade older renderers before converting that legend.
Actors on the timeline cannot use a grid.

## Hierarchy, shapes and themes

| D2 0.x | D2 1.0 |
| --- | --- |
| `shape: hierarchy` | `layout: hierarchical` |
| `shape.orthogonal` on that diagram | `layout.orthogonal` |
| `shape: sql_table` | `shape: sql-table` |
| `shape: stored_data` | `shape: stored-data` |
| `constraint: primary_key` | `constraint: primary-key` |
| `constraint: foreign_key` | `constraint: foreign-key` |
| `vars.d2-config.theme-id` | `vars.d2-config.theme` |
| `vars.d2-config.dark-theme-id` | `vars.d2-config.dark-theme` |

Keep existing theme numbers or names. Update SQL constraints in lists, too.
Use lowercase, hyphenated spellings for built-in names. Keep your own
identifiers, labels, URLs and custom constraints as written. For instance,
`stored_data.shape: stored-data` keeps the identifier `stored_data`.

Check imported files, unused classes and [glob filters](./globs.md), even
when a selector matches nothing in the current diagram. A selector
such as `&shape: hierarchy` becomes `&layout: hierarchical`. Check which
objects it selects, especially where a class sets a layout. The source
changes leave JavaScript options such as `themeID` and `darkThemeID` alone.

## Mixed case

Check filters and style values if you used capital letters. For example,
`&LEAF: true` now matches the same objects as `&leaf: true`, and
`style.text-transform: UPPERCASE` now changes the displayed label.
Write `label.near: top-center` for a named anchor. Keep the original case
of an ID used as a `near` target.
