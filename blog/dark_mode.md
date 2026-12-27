---
date: 2023-03-04
title: Dark-mode responsive diagrams
description: How diagrams in D2 are responsive to dark mode
slug: dark-mode
tags: [dark mode, show-and-tell]
image: https://raw.githubusercontent.com/d2lang/d2-docs/master/static/img/blog/dark_mode.png
hide_table_of_contents: false
---
import WebPImage from '@site/src/components/WebPImage';

I want to briefly highlight a cool new feature in D2, which is that you can set both a
light theme *and* a dark theme for diagrams in D2.

```
d2 --theme=0 --dark-theme=200 input.d2
```

How does this work? How can a diagram have two themes?

<!-- truncate -->

Try opening up your system preferences and toggling between light and dark mode.

<DiagramZoom name="Light and dark themes">
<div dangerouslySetInnerHTML={{__html: require('@site/static/blog/dark_mode/main.svg?inline')}}></div>
</DiagramZoom>


> [Playground link to modify diagram](https://play.d2lang.com/?script=jVPBjtMwEL37K4bsAZA2IfQYwQoJJMSFSxGnvbj2JDbr2JbH3VLR_ju2kzStQIKLZU_ezLx580LxaLDptTEdxMAteR7QRiZ1QBG1sx1Id7CMaev3sYOT3DCAO_i0ARJB-5heCo1xUD_AwQUj2WkG54hwo9cG89XtfqSKxNh86eBXyhV7im4EyjSInRkzelARosKxZOFP70LE0HzcbmFAi4FHF5jk4emfILbE19vUNE0oMeQXYQTkQkFW4NFyIVyQ2g4QXeJuXEhneec0AFLcYwfumZv0TmwBblp2_4kr0hDl-SkJcZruAGUR9de3Sx2AaTPVXdu2VQmVYgAfRpSawysfsMdAdSFbk8iSpJUleV5favxZda3b9301B89sOU9XGmWq9DykSDoTVRVHU4DvskFAGE70vpo7VNA0Dbx5mAAv6hq-9PPiQXG62fY91PUVsMSSg_ZGwg6Be58JyBX0t3Yz85I7RbtEXF5o5FnmoRVmY3WwaduykvPFiM2NB2_8lAdn2--fs1w4yTev1vMBc41raE5dwOuHtNubD4wij1p08E1pWsSRDsm-TPMpbgecrHf_aHco-J4Q9CRfHjCTM1roaI7FvYXT1U-snMWjxMMadjZO9uhgZ7h4SrR_Aw%3D%3D)

> Note: playground does not have support to set a dark theme yet


What you should have seen is the above diagram adapting to your preference. If you didn't
want to follow along, here's two PNGs of what it would've transitioned between:

<WebPImage src={require('@site/static/blog/dark_mode/permalight.png').default} webpSrc={require('@site/static/blog/dark_mode/permalight.webp').default} alt="d2 cheat sheet" style={{width:'50%'}}/>
<WebPImage src={require('@site/static/blog/dark_mode/permadark.png').default} webpSrc={require('@site/static/blog/dark_mode/permadark.webp').default} alt="d2 cheat sheet" style={{width:'50%'}}/>

This means that if your website already supports a responsive experience for visitors that
prefer light mode and dark mode, it takes zero extra work to include a D2 diagram that'll
adapt to light preferences. The alternative method used across the web currently is to
include two diagrams -- and toggle which one gets shown with media queries.

This is currently a new feature, and we are working on adding more themes and considering
including it by default.

How does this work? The diagram actually is a high level overview of it. All the shapes
and connections are color coded, which takes into account their depth, shape type, and a
few other factors. The themes then provide a color for that color code in CSS. Since
classes are secondary to attributes and styles, any explicitly set styles are not
overwritten. The dark mode theme simply applies a different set of colors to the color
codes with a media query.

Shoutout to first-time contributor
[https://github.com/vfosnar](https://github.com/vfosnar), who came up with the idea and
juggled commits in between high school exams to implement this &lt;3.
