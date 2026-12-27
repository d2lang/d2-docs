---
description: "Match multiple D2 shapes and connections with one rule. Apply styles across containers and include or exclude specific matches."
---

import CodeBlock from '@theme/CodeBlock';
import GlobsIntro from '@site/static/d2/globs-intro.d2';
import GlobsLazy from '@site/static/d2/globs-lazy.d2';
import GlobsCasing from '@site/static/d2/globs-casing.d2';
import GlobsMultiple from '@site/static/d2/globs-multiple.d2';
import GlobsConnections from '@site/static/d2/globs-connections.d2';
import GlobsIndexedConnections from '@site/static/d2/globs-indexed-connections.d2';
import GlobsScope from '@site/static/d2/globs-scope.d2';
import GlobsRecursive from '@site/static/d2/globs-recursive.d2';
import GlobsRecursive2 from '@site/static/d2/globs-recursive-2.d2';
import GlobsFilter from '@site/static/d2/globs-filter.d2';
import GlobsFilter2 from '@site/static/d2/globs-filter-2.d2';
import GlobsFilter3 from '@site/static/d2/globs-filter-3.d2';
import GlobsFilterAnd from '@site/static/d2/globs-filter-and.d2';
import GlobsFilterEndpoints from '@site/static/d2/globs-filter-endpoints.d2';
import GlobsFilterGlobValue from '@site/static/d2/globs-filter-glob-value.d2';
import GlobsInverseFilter from '@site/static/d2/globs-inverse-filter.d2';
import GlobsNested from '@site/static/d2/globs-nested.d2';
import Defaults from '@site/static/d2/defaults.d2';

# Globs

A [glob](https://en.wikipedia.org/wiki/Glob_(programming)) lets you match
multiple shapes or connections with one rule.
`*` matches any number of characters in a key. For example, `*mini` matches
all keys ending in `mini`. A hyphen can be part of the pattern.
`svc-*.style.fill: red` colors both `svc-1` and `svc-2` red.

<CodeBlock className="language-d2">
    {GlobsIntro}
</CodeBlock>

<DiagramZoom name="Matching names">
<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-intro.svg?inline')}}></div>
</DiagramZoom>

## Globs apply backwards and forwards

It doesn't matter whether you declare a shape before or after the glob.

<CodeBlock className="language-d2">
    {GlobsLazy}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-lazy.svg?inline')}}></div>

## Globs are case insensitive

<CodeBlock className="language-d2">
    {GlobsCasing}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-casing.svg?inline')}}></div>

## Globs can appear multiple times

<CodeBlock className="language-d2">
    {GlobsMultiple}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-multiple.svg?inline')}}></div>

## Select a path or create a child

Say you want to color each environment's `api`. A glob only matches
existing paths, so `*.api` won't create a missing `qa.api`.

```d2
prod.api
qa.db

*.api.style.fill: salmon
```

Want to **create** an `api` wherever it's missing? Declare it inside the glob.

```d2
prod.api
qa.db

*: {
  api.style.fill: salmon
}
```

## Glob connections

`*.api -> metrics` connects each matching `api` to `metrics`.
D2 creates `metrics` if it doesn't exist.

The `*` is part of the pattern even when it touches the arrow.
If you have `eastdb` and `westdb`, both `app -- *db` and `app --*db`
connect `app` to those two shapes.

You can use a glob on both ends. `* -> *` connects every shape to every
other shape, skipping self-connections.

<CodeBlock className="language-d2">
    {GlobsConnections}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-connections.svg?inline')}}></div>

To edit all matching connections, use the
[`[*]` index](./connections.md#referencing-connections).

<CodeBlock className="language-d2">
    {GlobsIndexedConnections}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-indexed-connections.svg?inline')}}></div>

## Scoped globs

Put a glob inside a [container](./containers.md) to limit it to that container.

<CodeBlock className="language-d2">
    {GlobsScope}
</CodeBlock>

<DiagramZoom name="Glob scope">
<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-scope.svg?inline')}}></div>
</DiagramZoom>

## Recursive globs

Use `**.api` to match `api` at any depth, including the top level.

```d2
api
prod.api
prod.eu.api

**.api.style.fill: salmon
```

- `*.**.api` matches only nested APIs.
- `prod.**.api` limits the search to `prod`.

`**.api -> metrics` includes the top-level `api`. Adding `api -> metrics`
as well would [draw that connection twice](./connections.md#repeated-connections).

To style every shape, put `**` directly before the attribute.
It skips reserved keys like `classes` and `vars`.

<CodeBlock className="language-d2">
    {GlobsRecursive}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive.svg?inline')}}></div>

As a connection endpoint, `**` only matches shapes without children.

<CodeBlock className="language-d2">
    {GlobsRecursive2}
</CodeBlock>

<DiagramZoom name="Deployment zones">
<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive-2.svg?inline')}}></div>
</DiagramZoom>

## Filters

Prefix an attribute with `&` to filter on it. For example, `&shape: person`
matches people. You can filter on [layout](./layouts.md) options too,
like `&layout.numbered: true`.

<CodeBlock className="language-d2">
    {GlobsFilter}
</CodeBlock>

<DiagramZoom name="Matching teams">
<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter.svg?inline')}}></div>
</DiagramZoom>

### Filters and classes

`&shape: cylinder` matches cylinders even if you set the shape through
a [class](./classes.md).

```d2
classes.store.shape: cylinder
primary.class: store
backup.shape: cylinder
cache: {class: store; shape: rectangle}

*: {
  &shape: cylinder
  style.stroke: red
}
```

To include `cache` even though it overrides the shape, use `&class: store`.
Class names are case-insensitive, so `&class: Store` matches the same members.

### Property filters

You can also filter on whether a shape has connections or children.

- `&connected: true` matches shapes with at least one connection.
- `&leaf: true` matches shapes without children.

Use `false` for the opposite.

<CodeBlock className="language-d2">
    {GlobsFilter3}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-3.svg?inline')}}></div>

### Filters on array values

For arrays, any one matching element is enough.

<CodeBlock className="language-d2">
    {GlobsFilter2}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-2.svg?inline')}}></div>

### Globs as filter values

Use `*` as a filter value to check if an attribute is set.
For example, `&link: *` matches any shape with a link.

<CodeBlock className="language-d2">
    {GlobsFilterGlobValue}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-glob-value.svg?inline')}}></div>

### AND filter

If you specify several filters, all of them must match.

<CodeBlock className="language-d2">
    {GlobsFilterAnd}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-and.svg?inline')}}></div>

### Connection endpoint filters

Use `&src` and `&dst` to filter by either endpoint's attributes.

<CodeBlock className="language-d2">
    {GlobsFilterEndpoints}
</CodeBlock>

<div style={{maxWidth: 180, margin: "0 auto"}} className="embedSVG" role="img" aria-label="Arrows from a are dashed, arrows to c are cyan, and the arrow from b to c is thicker." dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-endpoints.svg?inline')}}></div>

To filter by ID, use the full path, even inside a container. Each part of
the path is case-insensitive. Quotes let you include a dot in a name.

- `&src: api.east` matches `East` inside the container `API`.
- `&src: "api.east"` or `&src: api\.east` matches one shape named `API.East`.
- `&dst: api."east.us"` matches the shape named `East.US` inside `API`.

For nested endpoints, use a recursive selector. Here, only the
connection to `archive` turns blue. Remove the quotes from the filter
value to color the connection to `log` instead.

```d2
API.East -> log
"API.East" -> archive

(** -> **)[*]: {
  &src: "api.east"
  style.stroke: blue
}
```

Label and URL filters are case-sensitive. For example, `&label: API`
matches the uppercase label `API`.

## Inverse filters

Use `!&` to exclude matches.

<CodeBlock className="language-d2">
    {GlobsInverseFilter}
</CodeBlock>

<DiagramZoom name="Excluding teams">
<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-inverse-filter.svg?inline')}}></div>
</DiagramZoom>

## Nested globs

Want to give every actor in every [sequence diagram](./sequence-diagrams.md)
the same shape? Nest one glob inside another.

<CodeBlock className="language-d2">
    {GlobsNested}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-nested.svg?inline')}}></div>

## Global globs

Use `***` to apply a rule across [layers](./layers.md).

```d2
***.style.fill: yellow
**.shape: circle
*.style.multiple: true

x: {
  y
}

layers: {
  next: {
    a
  }
}
```

<embed src={require('@site/static/img/generated/triple-glob.pdf').default} width="100%" height="800"
 type="application/pdf" />

:::info Imports
Of the three globs, only `***` carries over when you [import](./imports.md) a file.
:::

## Changing defaults

Use a glob to change a theme's defaults. To make an exception, apply a
[class](./classes.md#overriding-classes) or set the attribute directly
on a shape or connection.

<CodeBlock className="language-d2">
    {Defaults}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/defaults.svg?inline')}}></div>
