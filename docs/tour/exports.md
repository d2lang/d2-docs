---
description: "Export D2 diagrams as SVG, PNG, PDF, PowerPoint, video, GIF, APNG, ASCII or JSON. Learn how to embed an interactive SVG in HTML."
---

# Exports

import WebPImage from '@site/src/components/WebPImage';

On the CLI, you may export `.d2` into
* [SVG](#svg)
* [PNG](#png)
* [PDF](#pdf)
* [PPTX](#pptx)
* [WebM](#webm)
* [GIF](#gif)
* [APNG](#apng)
* [MP4](#mp4)
* [ASCII](#ascii)
* [JSON](#json)
* [Stdout](#stdout)
* [HTTP server](#http-server)

## SVG

```shell
d2 in.d2 out.svg
```

`d2 in.d2` produces `in.svg` by default. To change the name or format,
give D2 a second path, e.g. `d2 in.d2 diagram.png`.

The second path is always the output, even with `--watch`. D2 won't write
over a `.d2` file.

Use `-` for the input to read from stdin or for the output to write to
[stdout](#stdout).

You can open the SVG in your browser or embed it in a webpage. D2 includes
the CSS in the file. Support for CSS and fonts varies by SVG viewer.

### Embedding SVGs in HTML

Use `<img src="orders.svg" alt="Order flow">` to show a diagram as an image.
You can reuse the same file anywhere on the page. To keep links and tooltips
interactive, insert trusted SVG markup directly into the page.

For inline SVG, give each placement its own `--salt`, even when you render
the same source twice. D2 mixes the salt into the diagram hash used for
generated IDs and styles. Copying one export twice also copies all its IDs.

```sh
d2 --no-xml-tag --salt=overview orders.d2 overview.svg
d2 --no-xml-tag --salt=detail orders.d2 detail.svg
```

Consider using `<img>` in either of these cases.

- In D2 0.12.0, some styles, gradients and shadows can still conflict with
  the page even with different salts.
- If the page's Content Security Policy blocks `<style>` elements or `style`
  attributes, labels can move or change appearance.

:::info Targeting a shape
Give a shape an explicit class, such as `my-shape: {class: customer-facing}`.
From the diagram's SVG element, use `svg.querySelector(".customer-facing")`.
D2 also emits a URL-safe Base64 class for the object ID. For `my-shape`,
use `svg.querySelector('[class~="bXktc2hhcGU="]')`, including the final `=`.
Generated paint IDs and element order may change between renders.
:::

### Reading the D2 version

Check the outer SVG for `data-d2-version`. Board animations exported by
D2 0.12.0 use `d2Version` in SVG files, which HTML parsers lowercase to `d2version`.
To read both formats, use

```js
const version = svg.getAttribute("data-d2-version")
  ?? svg.getAttribute("d2Version")
  ?? svg.getAttribute("d2version");
```

The marker is optional. `--omit-version` removes it and `--no-xml-tag`
removes the XML declaration independently.

### Accessible metadata

Give the diagram a short title. Use the description to explain what a reader
should learn from the diagram.

```d2
vars.d2-config: {
  title: Payment pipeline
  description: Checkout records each payment in the ledger before queuing an event.
}

Checkout -> Ledger -> Outbox
```

At the top level, `title: Payment pipeline` draws a shape named `title`.
Put `title` inside `vars.d2-config` to name the SVG itself.

If either field has text, D2 adds `role="img"` to the outer SVG. This works for
both static and animated diagrams. The title names the image (`aria-labelledby`)
and the description supplies the details (`aria-describedby`). If you supply
only a description, it becomes the image name.

D2 0.12.0 included both fields in the name. Re-export with D2 0.12.1 or
later to separate them.

For some sequence diagrams with a title, D2 can generate a description from
the messages. A description you write takes precedence.

The `--title` and `--description` flags override `D2_TITLE` and `D2_DESCRIPTION`,
which override `vars.d2-config.title` and `vars.d2-config.description`.

When embedding an SVG with `<img>`, provide `alt` on the HTML element too.
The page uses that text as the image name.

```html
<img src="payment.svg" alt="Checkout records each payment before queuing an event.">
```

## PNG

```shell
d2 in.d2 out.png
```

PNG exports have no external dependencies. D2 renders them directly, unlike Mermaid,
which uses a headless browser like Chromium to render diagrams and take screenshots.

### Transparent backgrounds

Use a transparent canvas to let the page or slide behind your diagram show
through. This works for both SVG and PNG.

```shell
d2 --background transparent in.d2 out.svg
d2 --background transparent in.d2 out.png
```

Set `vars.d2-config.background: transparent` in the diagram or
`D2_BACKGROUND=transparent` in your environment to use the same setting
across exports. An explicit `style.fill` on the root takes precedence.

## PDF

```shell
d2 in.d2 out.pdf
```

D2 places a PNG of each rendered board on its own PDF page.
Links can open a URL or jump to another board in the PDF.
Animations appear as still images.

<WebPImage src={require('@site/static/img/screenshots/linked_pdf.png').default} webpSrc={require('@site/static/img/screenshots/linked_pdf.webp').default} alt="linked PDF example in D2" width={500}/>

## PPTX

```shell
d2 in.d2 out.pptx
```

D2 puts each rendered board on a separate slide. Use
[composition](./composition.md) to turn layers, scenarios or steps into a
presentation. Links between boards take you to the corresponding slides.

## WebM

Run `d2 in.d2 out.webm` to export a VP9 video.
Install FFmpeg 5.1 or newer with the `libvpx-vp9` encoder and make sure
`ffmpeg` is on your `PATH`.

WebM uses the same video settings as [MP4](#mp4). Choose `low`, `medium`, `high`
(the default), or `best` with `--video-quality`. Lower settings produce smaller
files. The canvas follows the diagram by default. Use `--video-size=1920x1080`
to fit and center it at a specific resolution.

D2 plays the selected boards once. Use `--video-duration` to trim or repeat a
tour, or to record motion on a single board. In this six-second clip, a dot
reaches the price cache every 200 ms and the catalog database every 1.2 seconds.

<video autoPlay muted playsInline controls width="542" height="416" style={{maxWidth: '100%', height: 'auto'}} aria-label="Pricing API sends requests to the price cache and catalog database at different speeds">
  <source src="/img/animation/pricing.webm" type="video/webm" />
</video>

To reproduce the clip, download the <a href="/bespoke-d2/animate-icon-travel-time.d2" download>D2 source</a> and run this command.

```shell
d2 --video-quality=medium --video-duration=6s animate-icon-travel-time.d2 pricing.webm
```

This single-board clip uses the default interval. Add `--animate-progress` to
show the [playback progress line](./animation.md#playback-progress).

## GIF

```shell
d2 in.d2 out.gif
```

This export format is useful for giving presentations when used with short compositions.
For example, show two Scenarios, show a couple of steps. Something that the audience can
digest in a loop that lasts a couple of seconds without needing to flip through it
manually.

## APNG

Use an animated PNG for a looping [animation](./animation.md) with lossless
color. D2 encodes it at 60 frames per second without FFmpeg.

```shell
d2 in.d2 out.apng
d2 --video-duration=6s --video-size=1280x720 in.d2 out.apng
```

Each frame stores only the pixels that changed. For a diagram with a lot of
stationary content, an APNG can be smaller than a GIF.

## MP4

Use a `.mp4` output filename to play the boards once
as an H.264 video. Install FFmpeg 5.1 or newer with the `libx264` encoder and make
sure `ffmpeg` is on your `PATH`.

```shell
d2 in.d2 out.mp4
d2 --video-size=1920x1080 --video-quality=medium in.d2 out.mp4
```

The default resolution follows the diagram. Choose `low`, `medium`, `high`
(default), or `best` for quality. Use `--video-duration=10s` to trim or repeat
the animation to ten seconds. See [Playback progress](./animation.md#playback-progress)
to show elapsed time in the video.

## ASCII

:::warning Beta
ASCII output can simplify shapes and omit styling. Check the result in a
monospaced font, especially for complex diagrams.
:::

ASCII exports render diagrams as text-based art, perfect for documentation, terminals, and environments where graphical formats aren't suitable. D2 automatically detects the `.txt` file extension and renders in ASCII format.

```shell
d2 in.d2 out.txt
```

### Character sets

D2 supports two ASCII character modes:

#### Extended mode (default)
Uses Unicode box-drawing characters for cleaner output:

```shell
d2 in.d2 out.txt
```

```ascii
┌───────┐       ┌───────┐
│ Hello │──────▶│ World │
└───────┘       └───────┘
```

#### Standard mode
Uses basic ASCII characters for maximum compatibility:

```shell
d2 --ascii-mode standard in.d2 out.txt
```

```ascii
+-------+       +-------+
| Hello |------>| World |
+-------+       +-------+
```

### Notes

- In D2 1.0, ASCII output uses [TALA](./tala.md). If your script still
  selects an older engine, see [Migrating to D2 1.0](./migrating-to-1-0.md#layout-engines).
- Some shapes are supported, like Person, but some shapes are hard to represent cleanly in
  ASCII. It's best to avoid using these shapes when the output is ASCII, but if it can't
  be avoided, in these cases, an icon on the top-left corner represents what the shape is
  meant to be.
- Many styles are moot in ASCII, such as shadow or multiple or animated. It's best to keep
  it as simple box and arrow type diagrams.

## JSON

Export the laid-out diagram to use its geometry in another program. Each entry
in `shapes` includes the shape's `id`, position (`pos`), `width` and `height`.
Each entry in `connections` includes the points along its `route`.

```shell
d2 in.d2 out.json
d2 in.d2 --stdout-format=json - | jq '.shapes[] | {id, pos, width, height}'
```

The output contains all boards in one document. Use `--target` to select a
board or subtree. For example, `d2 --target layers.detail in.d2 detail.json`
exports the layer named `detail`.

For validation diagnostics, run `d2 validate --json in.d2`.

## Stdout

D2 accepts `-` in place of the input and/or output arguments. SVG is the default format
for stdout. To write a [WebM video](#webm), run `d2 --stdout-format=webm in.d2 - > out.webm`.

For example, this writes a D2 script of `x -> y` and outputs it to a file `example.svg`.

```shell
echo "x -> y" | d2 - - > example.svg
```

For image, document, or text output, select the format the same way. For example, this writes a PNG.

```shell
echo "x -> y" | d2 --stdout-format=png - - > example.png
```

Supported formats are `svg`, `png`, `pdf`, `pptx`, `gif`, `apng`, `mp4`, `webm`, `json`, and `ascii` (`txt` also works).

## HTTP server

Run `d2 serve` to start a built-in HTTP render daemon without external dependencies.

```shell
d2 serve --host localhost --port 8080
curl -X POST --data-binary @in.d2 "http://localhost:8080/render/svg?layout=tala&theme=0" -o out.svg
```

Endpoints include `/healthz` and `/render/*` (`svg`, `png`, `txt`, `ascii`, `gif`, `apng`, `pdf`,
and `pptx`). Send raw D2 source in a `POST` body or compressed source via `GET ?script=...`,
and override render options with query parameters (`layout`, `theme`, `dark-theme`, `sketch`,
`pad`, `center`, `scale`, `target`, `bundle`, `force-appendix`, `animate-interval`,
`animate-duration`, `animate-progress`, `animate-progress-color`, `title`, `description`,
`ascii`, and `ascii-mode`). Local file reads remain disabled unless `--allow-local-files` is
explicitly enabled; see the [CLI manual](./man.md) for all flags.
