# D2 diagram examples

The [gallery](https://d2lang.com/examples/overview/) shows a diagram and
title for each example. The detail page pairs the same diagram with its
source. The renderer and the Playground link both select TALA. Keep the
source free of layout engine settings.

## Add an example

1. Put a standalone, formatted D2 file in `static/examples/<slug>.d2`.
   Use a short, descriptive slug with hyphens. Keep it stable so links to
   the page and downloads continue to work.
2. Add the slug, name, topics, alternative text and search keywords to
   `static/examples/manifest.json`. List the examples in gallery order.
   Each example appears under every filter in its `topics` array.
   Put the primary topic first. Include `Large` for detailed diagrams
   that benefit from the wider cards at `/examples/overview/?topic=large`.
   Describe the content of the diagram in the alternative text. The SVG
   uses it as its accessible description. The ASCII view uses it as the
   accessible name of the text drawing.

   For a themed or sketched SVG, set `theme` or `sketch` in the source's
   `vars.d2-config` and mirror the settings in the manifest for the Playground.
   For example, use `"render": {"theme": 6, "sketch": true}` for a Grape Soda
   sketch. Run `d2 themes` to look up theme IDs. For a nonwhite canvas, set
   `render.background` to the SVG background color, e.g. `"#1e1e2e"`.
   Use `"render": {"ascii": true}` for text output. This is an output format
   and doesn't require any changes to the D2 source.
3. Copy [job-queue.md](../../docs/examples/job-queue.md) to
   `docs/examples/<slug>.md`. Update the title, description, image and
   source import. The component supplies the heading and controls.
4. For an external project, link to a fixed revision in the manifest's
   `source` field. Check permission to share the example and keep its
   notices in `static/examples/NOTICE.txt`.
5. Render the diagram and add a 1200 × 630 link preview to
   `static/img/examples/cards/<slug>.jpg`. Commit both files with the
   source and page. Site builds use the checked-in assets.

## Render and check

Use a D2 build with TALA and SVG title and description support on your
`PATH`. Bundling the icons for AWS Lambda, the Go worker queue and the
release bot needs network access. From the repository root, render selected
examples or the full set.

```sh
ci/examples/examples.sh job-queue orders-erd
ci/examples/examples.sh
node --test scripts/*.test.cjs
yarn prod
```

The script writes SVGs to `static/img/examples/` and ASCII drawings to
`static/examples/ascii/` after every selected render succeeds. Reproduce
each format with `d2 --layout=tala --pad=18 job-queue.d2 job-queue.svg` or
`d2 --layout=tala --stdout-format=ascii tcp-handshake.d2 -`.
The ASCII view uses D2's default Unicode box drawing characters. Check
that copying the drawing preserves its spacing and matches the TXT download.

Check the thumbnail on `/examples/overview/` and the enlarged diagram at
phone width. Zoom in and pan to a corner, then check that Fit restores the
whole diagram. The source on the page, in the D2 download, on the clipboard,
in the Playground and in `/examples/<slug>.md` should agree. Old links
ending in `#example-<slug>` should still open the corresponding example.

The old Stripe image shows a different diagram from the webhook example.
Keep its redirect pointed at the archived SVG so existing embeds still
show the original content.
