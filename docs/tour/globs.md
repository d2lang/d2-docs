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

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-intro.svg2')}}></div>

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

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-lazy.svg2')}}></div>

## Globs are case insensitive

<CodeBlock className="language-d2">
    {GlobsCasing}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-casing.svg2')}}></div>

## Globs can appear multiple times

<CodeBlock className="language-d2">
    {GlobsMultiple}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-multiple.svg2')}}></div>

## Glob connections

You can use globs to create connections.

<CodeBlock className="language-d2">
    {GlobsConnections}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-connections.svg2')}}></div>

:::info
Notice how self-connections were omitted. While not entirely consistent with what you may
expect from globs, we feel it is more pragmatic for this to be the behavior.
:::

You can also use globs to target modifying existing connections.

<CodeBlock className="language-d2">
    {GlobsIndexedConnections}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-indexed-connections.svg2')}}></div>

## Scoped globs

Notice that in the below example, globs only apply to the scope they are specified in.

<CodeBlock className="language-d2">
    {GlobsScope}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-scope.svg2')}}></div>

## Recursive globs

`**` means target recursively.

<CodeBlock className="language-d2">
    {GlobsRecursive}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive.svg2')}}></div>

<CodeBlock className="language-d2">
    {GlobsRecursive2}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-recursive-2.svg2')}}></div>


:::info
Notice how `machine B` was not captured. Similar to the exception with `* -> *` omitting
self-connections, recursive globs in connections also make an exception for practical
diagramming: it only applies to non-container (AKA leaf) shapes. Recursive `**` globs also
skip reserved subtrees and ignore inapplicable implicit fields.
:::

## Filters

Use `&` to filter what globs target. You may use any reserved keyword—including shape
options such as `&shape.orthogonal: false` or `&shape.numbered: true`—to filter on.

<CodeBlock className="language-d2">
    {GlobsFilter}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter.svg2')}}></div>

### Property filters

Aside from reserved keywords, there are special property filters for more specific
targeting.

- `connected: true|false`
- `leaf: true|false`

<CodeBlock className="language-d2">
    {GlobsFilter3}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-3.svg2')}}></div>

### Filters on array values

If the filtered attribute has an array value, the filter will match if it matches any
element of the array.

<CodeBlock className="language-d2">
    {GlobsFilter2}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-2.svg2')}}></div>

### Globs as filter values

Globs can also appear in the value of a filter. `*` by itself as a value for a filter
means the key must be specified.

<CodeBlock className="language-d2">
    {GlobsFilterGlobValue}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-glob-value.svg2')}}></div>

### AND filter

Adding multiple lines of filters counts as an AND.

<CodeBlock className="language-d2">
    {GlobsFilterAnd}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-filter-and.svg2')}}></div>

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

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-inverse-filter.svg2')}}></div>

## Nested globs

You can nest globs, combining the features above. Here the outer glob
finds [sequence diagrams](./sequence-diagrams.md) and the inner glob
gives their participants the person shape.

<CodeBlock className="language-d2">
    {GlobsNested}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" role="img" aria-label="Alice and Bob have person shapes in both conversations." dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/globs-nested.svg2')}}></div>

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

This precedence determines which value appears after a glob matches. Filters
are evaluated before classes are applied. To select shapes that use a specific
class, match the class name with `&class`.

<CodeBlock className="language-d2">
    {Defaults}
</CodeBlock>

<div style={{width: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/defaults.svg2')}}></div>
