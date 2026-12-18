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

:::note Etymology
> The glob command, short for global, originates in the earliest versions of Bell Labs' Unix... to expand wildcard characters in unquoted arguments ...

[https://en.wikipedia.org/wiki/Glob_(programming)](https://en.wikipedia.org/wiki/Glob_(programming))
:::

Globs are a powerful language feature to make global changes in one line.

<CodeBlock className="language-d2">
    {GlobsIntro}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-intro.svg2')}}></div>

## Globs apply backwards and forwards

In the following example, the instructions are as follows:
1. Create a shape `a`.
2. Apply a glob rule. This immediately applies to existing shapes, i.e., `a`.
3. Create a shape `b`. Existing glob rules are re-evaluated, and applied if they meet the
   criteria. This does, so it applies to `b`.
4. Same with `c`.

<CodeBlock className="language-d2">
    {GlobsLazy}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-lazy.svg2')}}></div>

## Globs are case insensitive

<CodeBlock className="language-d2">
    {GlobsCasing}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-casing.svg2')}}></div>

## Globs can appear multiple times

<CodeBlock className="language-d2">
    {GlobsMultiple}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-multiple.svg2')}}></div>

## Select a path or create a child

A wildcard in a path selects shapes that match the whole path. This rule
colors `prod.api` without creating an API under `qa`.

```d2
*.api.style.fill: salmon
prod.api
qa.db
```

To give **both** environments an API, move the child inside the rule.
This is also how to keep the behavior of `*.api.style.fill` from v0.11
and earlier.

```d2
prod.api
qa.db
*: {
  api.style.fill: salmon
}
```

## Glob connections

A wildcard endpoint selects existing shapes. With just `prod.api` and
`qa.db`, the rule `*.api -> *.db` draws one connection. A literal endpoint
can still create a shape, so `*.api -> metrics` adds `metrics`.

<CodeBlock className="language-d2">
    {GlobsConnections}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-connections.svg2')}}></div>

:::info
Notice how self-connections were omitted. While not entirely consistent with what you may
expect from globs, we feel it is more pragmatic for this to be the behavior.
:::

To edit all matching connections, use the
[`[*]` index](./connections.md#referencing-connections).

<CodeBlock className="language-d2">
    {GlobsIndexedConnections}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-indexed-connections.svg2')}}></div>

## Scoped globs

Notice that in the below example, globs only apply to the scope they are specified in.

<CodeBlock className="language-d2">
    {GlobsScope}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-scope.svg2')}}></div>

## Recursive globs

Before a name, `**.` matches zero or more levels of containers.

```d2
**.api*.style.fill: salmon

api
prod.api
prod.eu.api2
```

This colors all three APIs, including the top-level `api`. To match only
nested APIs, use `*.**.api*.style.fill: salmon`. If you have a separate
`api*` rule for the top level, check whether you still need it. Two rules
that create the same connection draw two arrows.

Before a property, `**` applies that property to every shape in scope.

<CodeBlock className="language-d2">
    {GlobsRecursive}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive.svg2')}}></div>

<CodeBlock className="language-d2">
    {GlobsRecursive2}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive-2.svg2')}}></div>


:::info
Notice how `machine B` was not captured. Similar to the exception with `* -> *` omitting
self-connections, recursive globs in connections also make an exception for practical
diagramming: it only applies to non-container (AKA leaf) shapes. Recursive `**` globs also
skip reserved subtrees and ignore inapplicable implicit fields.
:::

## Filters

Use `&` to filter what globs target. You can filter on reserved keywords,
including [layout](./layouts.md) options such as `&layout.orthogonal: false`
or `&layout.numbered: true`.

<CodeBlock className="language-d2">
    {GlobsFilter}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter.svg2')}}></div>

### Filters and classes

A filter sees properties supplied by a [class](./classes.md). A shape can
override them directly.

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

The red stroke goes to `primary` and `backup`, the two cylinders. Change
the filter to `&class: store` to match `primary` and `cache` instead.

### Property filters

Aside from reserved keywords, there are special property filters for more specific
targeting.

- `connected: true|false`
- `leaf: true|false`

<CodeBlock className="language-d2">
    {GlobsFilter3}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-3.svg2')}}></div>

### Filters on array values

If the filtered attribute has an array value, the filter will match if it matches any
element of the array.

<CodeBlock className="language-d2">
    {GlobsFilter2}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-2.svg2')}}></div>

### Globs as filter values

Globs can also appear in the value of a filter. `*` by itself as a value for a filter
means the key must be specified.

<CodeBlock className="language-d2">
    {GlobsFilterGlobValue}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-glob-value.svg2')}}></div>

### AND filter

Adding multiple lines of filters counts as an AND.

<CodeBlock className="language-d2">
    {GlobsFilterAnd}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-and.svg2')}}></div>

### Connection endpoint filters

Connections can be filtered by properties on their source and destination shapes.

<CodeBlock className="language-d2">
    {GlobsFilterEndpoints}
</CodeBlock>

Endpoint filters also work with IDs, e.g. `&src: b`.

:::info
Endpoint IDs are absolute. For example, `a.c` instead of just `c`, even if the glob is
declared within `a`.
:::

## Inverse filters

Use `!&` to inverse-filter what globs target.

<CodeBlock className="language-d2">
    {GlobsInverseFilter}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-inverse-filter.svg2')}}></div>

## Nested globs

You can nest globs, combining the features above.

<CodeBlock className="language-d2">
    {GlobsNested}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-nested.svg2')}}></div>

## Global globs

Triple globs apply globally to the whole diagram. The difference between a double glob and
a triple glob is that a triple glob will apply to nested `layers` (see the section on
[composition](/tour/composition/) for more on `layers`), as well as persist across imports.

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
If you import a file, the globs declared inside it are usually not carried over. Triple
globs are the exception -- since they are global, importing a file with triple glob will
carry that glob as well.
:::

## Changing defaults

One common use case of globs is to change the default styling of a theme.
A shape or connection can override a glob's default with a class or by setting
the property directly. See [Overriding classes](./classes.md#overriding-classes)
for an example and a note about earlier versions.

<CodeBlock className="language-d2">
    {Defaults}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/defaults.svg2')}}></div>
