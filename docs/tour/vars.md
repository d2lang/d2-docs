---
description: "Define variables in D2 and reuse them in labels and styles. Learn how nested variables, substitutions and scope work."
---

import CodeBlock from '@theme/CodeBlock';
import VarsIntro from '@site/static/d2/vars-intro.d2';
import VarsNested from '@site/static/d2/vars-nested.d2';
import VarsScoped from '@site/static/d2/vars-scoped.d2';
import VarsEscaped from '@site/static/d2/vars-escaped.d2';
import VarsSpread from '@site/static/d2/vars-spread.d2';
import VarsConfig from '@site/static/d2/vars-config.d2';

# Variables & Substitutions

`vars` is a special keyword that lets you define variables. These variables can be
referenced with the substitution syntax: `${}`.

<CodeBlock className="language-d2">
    {VarsIntro}
</CodeBlock>

<div style={{maxWidth: 400}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-intro.svg?inline')}}></div>

## Variables can be nested

Use `.` to refer to nested variables.

<CodeBlock className="language-d2">
    {VarsNested}
</CodeBlock>

<div style={{maxWidth: 200}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-nested.svg?inline')}}></div>

## Variables are scoped

They work just like variable scopes in programming. Substitutions can refer to variables
defined in a more outer scope, but not a more inner scope. If a variable appears in two
scopes, the one closer to the substitution is used.

<CodeBlock className="language-d2">
    {VarsScoped}
</CodeBlock>

<div style={{maxWidth: 600}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-scoped.svg?inline')}}></div>

## Single quotes bypass substitutions

<CodeBlock className="language-d2">
    {VarsEscaped}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-escaped.svg?inline')}}></div>

## Spread substitutions

If `x` is a map or an array, `...${x}` will spread the contents of `x` into either a map
or an array.

<CodeBlock className="language-d2">
    {VarsSpread}
</CodeBlock>

<div style={{maxWidth: 400}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-spread.svg?inline')}}></div>

## Configuration variables

To save rendering options with your diagram, put them in `vars.d2-config`.

<CodeBlock className="language-d2">
    {VarsConfig}
</CodeBlock>

Without `vars.d2-config`, you'd pass the same options on the command line.

```shell
d2 --theme=4 --dark-theme=200 --pad=0 --sketch --center input.d2
```

<div style={{maxWidth: 400}} className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/vars-config.svg?inline')}}></div>

Flags and environment variables override top-level settings. For example,
run `D2_PAD=2 d2 --theme=1 input.d2` to change just the padding and theme for one export.

- Use `animate-interval` and `animate-duration` to control
  [playback and transitions](./animation.md#configuration).
- Use `animate-progress` and `animate-progress-color` to customize the
  [playback progress line](./animation.md#playback-progress).
- Use `title` and `description` to add [accessible SVG metadata](./exports.md#accessible-metadata).

### Output scale and SVG appendix

Set `scale` to `0.5` for half size, `1` for natural size or `-1` to fit the SVG
to its container. Use `force-appendix: true` to include numbered notes for
links and tooltips in SVGs, including animations. PNGs already include them.

```d2
vars: {
  d2-config: {
    scale: 0.5
    force-appendix: true
  }
}

checkout: Checkout API {
  tooltip: Validates orders before payment
}
```

To export the same diagram at its natural size without the SVG appendix, run
`d2 --scale=1 --force-appendix=false input.d2 output.svg`.

:::info `data`
If you're embedding D2, use `vars.d2-config.data` to pass key-value pairs
to your application.

You can also specify which [seeds](./tala.md#seeds) TALA should try.
Seeds in `data` override the `--tala-seeds` flag.

```d2
vars.d2-config.data.tala-seeds: [7; 11]

layout: orthogonal
app -> api -> db
api -> cache
```
:::
