import CodeBlock from '@theme/CodeBlock';
import StyleClasses1 from '@site/static/d2/style-classes-1.d2';
import StyleClasses2 from '@site/static/d2/style-classes-2.d2';
import MultipleClasses from '@site/static/d2/multiple-classes.d2';
import OrderedClasses from '@site/static/d2/ordered-classes.d2';

# Classes

Classes let you reuse a set of attributes across shapes and connections.

<CodeBlock className="language-d2">
    {StyleClasses1}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/style-classes-1.svg2')}}></div>

## Connection classes

You can apply a class when you create a connection or use a
[reference](./connections.md#referencing-connections) to apply it later.

```d2
classes.retry.style.stroke-dash: 5

api -> cache: {class: retry}

api -> db
(api -> db)[0].class: retry
```

## Overriding classes

To make an exception, set the attribute directly on the shape or connection.
The rest of the class still applies.

<CodeBlock className="language-d2">
    {StyleClasses2}
</CodeBlock>

<div style={{width: 100, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/style-classes-2.svg2')}}></div>

Use a [glob](./globs.md) to set the default fill for all shapes.
The class overrides the glob, even if the glob comes last.

```d2
classes.unhealthy.style.fill: red

api1
api2.class: unhealthy
api3: {class: unhealthy; style.fill: orange}

*.style.fill: lightblue
```

The same rules apply across [steps](./steps.md). If you hide a connection with
`(a -> b)[0].style.opacity: 0`, show it again with `(a -> b)[0].style.opacity: 1`.
To reveal a group of connections with a glob, hide them with a glob too.

## Multiple classes

Use an array to apply multiple classes. Separate the names with commas or
line breaks. For example, `logo.class: [d2, sphere]` applies both classes.
`logo.class: ["d2, sphere"]` applies one class whose name includes a comma.

:::warning[AI DRAFT]
In D2 0.12, inline arrays use semicolons. When upgrading, change
`[d2; sphere]` to `[d2, sphere]`. Check for unquoted commas too. What used to
be one name can now apply two classes. The line breaks below work in both versions.
:::

<CodeBlock className="language-d2">
    {MultipleClasses}
</CodeBlock>

<div style={{width: 200, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/multiple-classes.svg2')}}></div>

### Order matters

If two classes set the same attribute, the last one in the array wins.

<CodeBlock className="language-d2">
    {OrderedClasses}
</CodeBlock>

<div style={{width: 200, margin: "0 auto"}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/ordered-classes.svg2')}}></div>

## Advanced: Using classes as tags

D2 includes your class names in the SVG's `class` attributes.
If you embed the SVG inline, you can target `.unhealthy` with CSS or JavaScript.
