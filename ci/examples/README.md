# D2 diagram examples

The [gallery](https://d2lang.com/examples/overview/) groups diagrams by topic.
Every diagram uses TALA. A project can come from a real codebase. A starter
shows how a single extra line changes the diagram.

## Add or update an example

1. Put a standalone D2 file in `static/examples/<slug>.d2`. Use a short,
   descriptive slug with hyphens. Add `vars.d2-config.layout-engine: tala`,
   or set `layout-engine: tala` in the file's existing `vars.d2-config` block.
   This keeps downloads consistent on D2 releases that default to another engine.
2. Edit `static/examples/manifest.json`. The array order sets the gallery order.
   Include a name, category, one-sentence summary, useful search terms and
   alternative text explaining the diagram. For a starter, add `edit.label`,
   `edit.line` and `edit.description`. The line is appended to the source.
3. Write `docs/examples/<slug>.md`. Copy the structure of
   [job-queue.md](../../docs/examples/job-queue.md). Update the front matter,
   source import and prose. Explain one path through the diagram and suggest a
   concrete edit. Link the relevant tour page.
4. For an external project, cite the original file at a fixed revision in both
   `source` and the page. Include any shared files in the standalone version,
   check permission to share the example and keep the project's notices in
   `static/examples/NOTICE.txt`.
5. Render the SVGs. Add or update the 1200 × 630 link preview in
   `static/img/examples/cards/<slug>.jpg` using the diagram, name and category.

Keep slugs stable. Previously shared gallery links include them in
`#example-<slug>`. The old routes forward those fragments to the gallery,
which opens the corresponding page.

## Render and check

From the repository root, use a D2 build with TALA and SVG title and
description support on your `PATH`. The renderer bundles remote icons, so
regenerating the AWS Lambda and Go diagrams needs network access.

```sh
ci/examples/examples.sh job-queue orders-erd
ci/examples/examples.sh
node --test scripts/*.test.cjs
yarn prod
```

The first command renders two examples. The second renders the entire gallery.
The script writes base and edited SVGs into `static/img/examples/` after all
selected renders succeed. Commit them with the source and documentation.
Building the docs uses those checked-in SVGs.

Open `/examples/overview/` in the local site. Check search, the diagram at
phone width and the enlarged view. For a starter, try the edit and undo it.
The copied source, both downloads, the embed snippet and the Playground
should all reflect the version on screen. The page's Markdown export at
`/examples/<slug>.md` contains the base source.
