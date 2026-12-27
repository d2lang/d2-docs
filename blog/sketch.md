---
date: 2023-03-11
title: Hand-drawn diagram aesthetic
description: How you can make diagrams look hand-drawn in D2
slug: hand-drawn-diagrams
tags: [hand-drawn, show-and-tell]
image: https://raw.githubusercontent.com/d2lang/d2-docs/master/static/img/blog/sketch.png
hide_table_of_contents: false
---
import CodeBlock from '@theme/CodeBlock';
import WebPImage from '@site/src/components/WebPImage';
import Animated from '@site/static/blog/sketch/animated.d2';

Sketch mode started out as a "wouldn't it be cool" weekend feature, and has since turned
into one of the things people love most about D2.

When you pass the `sketch` flag like so, you'll get a diagram that kind of looks hand-drawn.

```
d2 --sketch input.d2
```

<!-- truncate -->

<DiagramZoom name="Training and inference">
<div dangerouslySetInnerHTML={{__html: require('@site/static/blog/sketch/main.svg?inline')}}></div>
</DiagramZoom>


> [Playground link to modify diagram](https://play.d2lang.com/?script=nVNNj9MwEL3nV4yK9pg2u1CEckBCyxYhvgoFcdmL60waaxM7jMcNLdr_znjThFaoYsXFsmee33je-BWGULNxNgcym4qTZElOo_fGbmBpWqyNxRx-JQC-Uq1sGX9yPPGuxmnpLKfe7CU-n0vUoiKBuDbVaBkpuY-E2I6cPZXRsWDF3Pp8NosnPxU0Kc8UNE-1a2ZqHwgvrhavFau18ugvrrIV0tZoiWbXrnYk2Vc9Klt9fi9rxH5XhJULHqd-u4n1N23I4UOo2aRvlt9u7VdSxsb2Hv2STmovvri1Y6OPt0OFm62qH9-YCCHaGFVHqsvLLN0718jjjR343toSCa3G_yTNsnkqkm9INQ3SwPqJdIVyRbGjnrgd57sIdQ2dozvR5dYO8QfQOPgfAQNK4P6voUL6Eo7ZpwNB1P58Msp2PjuKcB5y0lKExfnD-AGS5PTcN70k0yja5afN6Z0wFvJhY38AKxSVi3_CHkwwQEpTyy-YPCmLco1PJ4NSk4-OBdMhaGVBZKuV9MQVgjt-fWe4gndhjWSR0UNXoY2XKFhwgcGVcke09uIuKNzk4MnehYfK2fz59bObyak7dXSK1K8M45iRqu4O084UXOWQSfywfZFlo43lk7Nr_jj5Nw%3D%3D&sketch=1)

Most of the credit here goes to [RoughJS](https://roughjs.com/) for providing such an
excellent library for converting normal SVG paths into imperfect ones, making the slight
inaccuracies that our hand might when whiteboarding these types of diagrams in real life.
[Preet](https://twitter.com/preetster) is an example of just a solo developer
responsible for maintaining a small project that's behind-the-scenes for what is now a
good chunk of a lot of diagrams you see on the web today! Please consider sponsoring him
if you like this aesthetic.

For the most part, the implementation was as simple as using this library to convert
paths, tune the parameters (e.g. we don't want paths to look as roughly drawn as shapes),
and pick an appropriate font to match the aesthetic. Since D2 runs on Go and RoughJS is
obviously a Javascript library, we embed a pure Go Javascript-runner as the bridge.

However, we did make one significant modification to this method: background fills.

RoughJS comes with many default `fill` patterns, but we thought they were all too jarring
for diagramming. For example, this is a render on Excalidraw, another diagramming tool
  that leverages RoughJS.

<WebPImage src={require('@site/static/blog/sketch/excalidraw.png').default} webpSrc={require('@site/static/blog/sketch/excalidraw.webp').default} alt="excalidraw hand-drawn example" style={{width:'50%'}}/>

While this does emulate a color-pencil type of fill, true to a hand-drawn aesthetic, it
also makes the contents hard to read. We looked into options like putting a mask on the
text so it dodges those lines, but even if it solves that problem, it brings a sharpness
to the diagram that looks a bit intense, like we're aggressively coloring in something.

The solution that our designer came up with is to overlay a subtle texture of streaks that
blends into the background. And to make it visible on all colors, the method of blending
changes depending on how bright the background color is.

<WebPImage src={require('@site/static/blog/sketch/overlay.png').default} webpSrc={require('@site/static/blog/sketch/overlay.webp').default} alt="streak texture overlays" style={{width:'100%'}}/>

If you inspect the main diagram of this post, you can see it in effect with the various
brightness of fills.

It even works with animated connections!

<CodeBlock className="language-d2">
    {Animated}
</CodeBlock>

<DiagramZoom name="Seasonal changes">
<div style={{width:'30%'}} dangerouslySetInnerHTML={{__html: require('@site/static/blog/sketch/animated.svg?inline')}}></div>
</DiagramZoom>
