# D2 Documentation

[![ci](https://github.com/d2lang/d2-docs/actions/workflows/ci.yml/badge.svg)](https://github.com/d2lang/d2-docs/actions/workflows/ci.yml)
[![daily](https://github.com/d2lang/d2-docs/actions/workflows/daily.yml/badge.svg)](https://github.com/d2lang/d2-docs/actions/workflows/daily.yml)
[![license](https://img.shields.io/github/license/d2lang/d2-docs?color=9cf)](./LICENSE)
<a href="https://vercel.com/open-source-program"><img alt="Vercel OSS Program" src="https://vercel.com/oss/program-badge-2026.svg" /></a>

This is language documentation for D2, a modern, open-source text-to-diagram DSL. The
source repository for that is here:
[https://github.com/d2lang/d2](https://github.com/d2lang/d2).

Deployed at [https://d2lang.com](https://d2lang.com).

## Reference

The [Grammar page](https://d2lang.com/tour/grammar/) includes a searchable rule
atlas, D2 examples, and the complete EBNF from the
[D2 source repository](https://github.com/d2lang/d2/tree/master/docs/grammar).

To update the page for a D2 syntax change, run
`node scripts/sync-grammar.mjs ../d2 <revision>` with a local D2 checkout.
Run `node scripts/sync-grammar.mjs --check ../d2` to verify the grammar files
against the pinned commit.

## Maintaining the site

### Development

Use Node.js 24 and Yarn 1.22.22. Initialize the public submodules:

```sh
git submodule update --init
```

Install the locked dependencies and run the development server:

```sh
npx --yes --package=yarn@1.22.22 -- yarn install --frozen-lockfile
npx --yes --package=yarn@1.22.22 -- yarn run dev
```

The site is maintained in English only.

### Edit a page in the browser

After installing the dependencies above, put D2 v0.12 or newer on your `PATH`.
You can also set `D2_BIN` to the path of a development build. From the repository
root, run

```sh
npm run edit -- ports
```

This opens [Ports](http://127.0.0.1:8890/tour/ports/) in the local Docusaurus site.
Use the sidebar to switch pages, or pass another page name or path, such as
`npm run edit -- docs/tour/cycle-diagrams.md`. Set `PORT` to change the port
or append `--no-open` to start without launching a browser.

- Click a heading, paragraph, simple list item or table cell and type in place.
  Type or paste `` `layout: grid` `` to format it as inline code. You can also
  select text and use the toolbar for bold, italics, code or a link.
  Press **Enter** to split a paragraph. In a new paragraph, type `## `, `### `
  or `> ` to start a heading, subheading or quote.
- Hover over a block and click **+** to insert below it, or type `/` at the start
  of a paragraph and search. Try `/tip`, `/table` or `/d2`. The insert menu also
  includes lists, images, code blocks, dividers and custom Markdown.
- Click **Edit notice** to change the kind, title and Markdown body. Check the
  preview, then apply the change. Click **×** to remove the whole notice.
- Drag the six dots beside a block to move it, or click them to edit, convert,
  duplicate or delete it. The toolbar arrows undo and redo block changes.
  A tab set moves as a unit. Use **Edit Markdown** for its internal structure.
- Click a diagram, its D2 code or **Edit D2**. The source opens beside the page.
  The preview keeps the last successful render while you fix a syntax error.
  Use **Reset** to undo changes to just that example. For a new diagram, enter
  alternative text. Save creates the source in `static/d2/` and the SVG in
  `static/img/generated/`. Removing a block leaves existing files in place
  because other pages may share them.
- Use **Preview** to read the page with editing turned off. Use **Markdown** to
  edit the full file, including front matter, imports and custom components.
  This view previews ordinary Markdown as you type. Custom MDX runs on save.
- **Save** or **Cmd/Ctrl+S** writes to your checkout and reloads the page.
  A changed example updates its D2 source, generated SVG and any recorded
  dimensions. Fenced D2 stays in the Markdown file. A shared source affects every
  page that uses it. If a file changed on disk, copy your edits before reloading.
  Review `git diff` before committing.

Use the editor in a trusted checkout. It listens on `127.0.0.1`, and the write
API exists only in edit mode. By default D2 cannot read local files. For trusted
examples with imports or local icons, run `npm run edit -- imports --allow-local-files`.
This gives the compiler access to files readable by your user account.

Run `D2_BIN=/path/to/d2 node --test scripts/*.test.cjs` to include compiler tests.

### Production build

```sh
DOCUSAURUS_IGNORE_SSG_WARNINGS=true npx --yes --package=yarn@1.22.22 -- yarn run prod
npx --yes --package=yarn@1.22.22 -- yarn run serve
```

The static site is generated in `build/`. This includes the custom `404.html`,
hashed assets, and redirects from retired `/ko/` and `/zh-cn/` translations to the
English pages. Canonical URLs remain `https://d2lang.com/` with trailing slashes.

### Hosting

Vercel serves production at `https://d2lang.com`; `master` is the production
branch. Connect this repository to the D2 team's `d2-docs` project, select Node.js
24, and use the install/build/output settings in `vercel.json`. No build secrets
are required. Vercel initializes the public Git submodules and builds previews
for branch changes. Existing GitHub CI and daily checks continue to validate the
site independently.

Set the GitHub repository variable `D2_DOCS_VERCEL_PROJECT_ID` to this project's
Vercel ID. Keep the existing `D2_DOCS_ALGOLIA_CRAWLER_API_KEY` GitHub secret; it is
used only by the `search-index` workflow after Vercel reports a successful
production promotion. Previews and failed builds do not trigger indexing. Run
that workflow manually on `master` after the initial DNS cutover or a manual
rollback/promotion to refresh search against the live production site.

The configuration preserves the same-origin Plausible `/js/script.js` and
`/api/event` proxies and serves `/install.sh` from the existing
`d2lang/d2` installer on GitHub's raw content host. Hashed files under `/assets/`
have immutable browser caching;
other files use Vercel's default caching. Static filesystem routing serves the
generated pages and custom 404; no catch-all rewrite turns missing pages into 200s.

Rollback by promoting a previous production deployment in Vercel. The former AWS
deployment job and script are retired; retained infrastructure and DNS rollback
are managed separately in `d2lang/infra`.

### Diagrams and the cheat sheet

The [Examples gallery](ci/examples/README.md) uses `ci/examples/examples.sh`
to render standalone SVGs with TALA.

Run `ci/render.sh` to regenerate the tour diagrams. For examples that use unreleased
features, put a development build of D2 from `master` on your `PATH` first.

To regenerate the [cheat sheet](scripts/cheat-sheet/sheet.html), edit the
examples in `scripts/cheat-sheet/sheet.html` and run

```sh
D2_BIN=/path/to/d2 CHROME_BIN=/path/to/chromium node scripts/cheat-sheet/render.mjs
```

The script uses the site dependencies, Chrome or Chromium, Poppler and
`cwebp`. It renders each example with D2’s `--sketch` flag and generates the PDF,
PNG and WebP together. Check the PDF at print size before committing.

Save D2 diagrams as `.svg`. Link to the file directly for downloads and images.
For inline diagrams, import the markup with `?inline`, for example
`require('@site/static/img/generated/tables-1.svg?inline')`. This keeps D2’s
classes and links intact while sharing fonts across the page. The standalone
file still embeds its fonts.
