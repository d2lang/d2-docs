import CodeBlock from '@theme/CodeBlock';
import StyleClasses1 from '@site/static/d2/style-classes-1.d2';
import StyleClasses2 from '@site/static/d2/style-classes-2.d2';
import MultipleClasses from '@site/static/d2/multiple-classes.d2';
import OrderedClasses from '@site/static/d2/ordered-classes.d2';

# Classes

Classes let you aggregate attributes and reuse them.

<CodeBlock className="language-d2">
    {StyleClasses1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/style-classes-1.svg2')}}></div>

## Connection classes

As a reminder of D2 syntax, you can apply classes to connections both at the initial
declaration as well as afterwards.

On initial declaration:

```d2
a -> b: {class: something}
```

Targeting:

```d2
a -> b
# ...
(a -> b)[0].class: something
```

## Overriding classes

D2 resolves each property separately. A value written directly on a shape or
connection takes precedence over the value from its class. The class takes
precedence over a value supplied by a [glob](./globs.md). This ordering holds
even when the glob appears last.

```d2
classes.warning.style.fill: orange

normal
slow: {class: warning}
offline: {class: warning; style.fill: red}

*.style.fill: lightblue
```

Here, `normal` gets the light blue default, `slow` gets the orange class fill,
and `offline` keeps its explicit red fill. In D2 v0.11.0 and earlier, a glob
could override a class or a value written directly on a shape.

The same rule applies across steps. For example, if a connection starts with
an explicit `style.opacity: 0`, reveal it with `(a -> b)[0].style.opacity: 1`.
To reveal many connections with a glob, use a glob for their initial opacity
as well.

<CodeBlock className="language-d2">
    {StyleClasses2}
</CodeBlock>

<div style={{width: 100, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/style-classes-2.svg2')}}></div>

## Multiple classes

You may use arrays for the value as well to apply multiple classes.

<CodeBlock className="language-d2">
    {MultipleClasses}
</CodeBlock>

<div style={{width: 200, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/multiple-classes.svg2')}}></div>

### Order matters

When multiple classes are given, they are applied left-to-right.

<CodeBlock className="language-d2">
    {OrderedClasses}
</CodeBlock>

<div style={{width: 200, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/ordered-classes.svg2')}}></div>

## Advanced: Using classes as tags

If you want to post-process D2 diagrams, you can also use classes to arbitrarily tag
objects. Any `class` you apply is written into the SVG element as a `class` attribute. So
for example, you can then apply custom CSS like `.stuff { ... }` (or use Javascript for
  onclick handlers and such) on a web page that D2 SVG is embedded in.
