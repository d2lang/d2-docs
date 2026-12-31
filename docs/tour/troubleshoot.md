---
description: "Fix D2 errors with labels and reserved words, improve crowded connections and troubleshoot interactive SVGs in HTML."
---

# Troubleshooting

* [It won't compile a specific label or value](#it-wont-compile-a-specific-label-or-value)
* [My diagram exceeds an expansion limit](#my-diagram-exceeds-an-expansion-limit)
* [The text is rendered too wide/long](#the-text-is-rendered-too-widelong)
* [Connections look cluttered](#connections-look-cluttered)
* [Reserved keywords as regular keys](#reserved-keywords-as-regular-keys)
* [My diagram is breaking with HTML in Markdown](#my-diagram-is-breaking-with-html-in-markdown)
* [My SVG isn't interactive when I embed into HTML](#my-svg-isnt-interactive-when-i-embed-into-html)
* [Non-ASCII text breaks stuff](#non-ascii-text-breaks-stuff)

## It won't compile a specific label or value

Try enclosing the key or value in single or double quotes. In a key,
a dot separates path segments, a star starts a pattern and a less-than
sign can start an arrow. Quotes keep these characters literal.

```d2
"x(int y)": "[]int"
'$dollarbills$'
```

## My diagram exceeds an expansion limit

D2 limits how much work a diagram can generate during compilation. A small
source file can still produce a large diagram when it repeats a variable or
inherits shapes across many boards. Increasing `--timeout` won't change these
limits.

If you only need to share styles, try a [class](./classes.md). Anyone with the
source can reuse it without changing their CLI settings.

```d2
classes.card.style: {
  fill: lightblue
  stroke: blue
}
api.class: card
worker.class: card
```

For a trusted local diagram that still hits a variable, traversal or board
expansion limit, D2 v0.12.2 and later support a larger allowance. Pass the flag to each
command that needs it.

```sh
d2 validate --large-diagram input.d2
d2 --large-diagram input.d2
```

`--large-diagram` raises those limits by a factor of four and can increase
memory use. Other limits, including wildcard and connection expansion, stay
in place. A diagram cannot enable this flag, and it is unavailable in
`d2 serve`, MCP and LSP.

## The text is rendered too wide/long

Add newlines.

```d2
x: When you go out to buy,\ndon't show your silver.
```

## Connections look cluttered

If you have a highly connected diagram with many connections on shapes with short labels,
you will get better results by manually setting widths and heights on them. By default,
D2 adds a minimal amount of padding to shapes past the label dimensions. When a shape has
many connections, increasing dimensions will give it more surface area for the connections
to route aesthetically to.

## Reserved keywords as regular keys

If you'd like to use a reserved keyword as a key, just quote it:

```d2
x: {
  "width": width
}
```

## My diagram is breaking with HTML in Markdown

SVG uses XML syntax. If you include raw HTML, close each element.
For example, write `<br/>` for a line break.

## My SVG isn't interactive when I embed into HTML

There are a few different ways to embed SVG into HTML, each with tradeoffs. If you use plain
`<img>` tags, interactivity is blocked. Here are two good resources to learn more:

1. tldr:
   [https://docs.asciidoctor.org/asciidoc/latest/macros/image-svg/#options-for-svg-images](https://docs.asciidoctor.org/asciidoc/latest/macros/image-svg/#options-for-svg-images)
2. The official W3 spec:
   [https://www.w3.org/Graphics/SVG/IG/resources/svgprimer.html#SVG_in_HTML](https://www.w3.org/Graphics/SVG/IG/resources/svgprimer.html#SVG_in_HTML)

## Non-ASCII text breaks stuff

D2 accepts Unicode names and labels. Some punctuation looks like D2
syntax but is part of the name. In `hello世界：مرحبا بالعالم`, the
fullwidth colon `：` stays in the key.

Use the ASCII colon `:` to separate the key from its label.

```d2
hello世界: مرحبا بالعالم
```
