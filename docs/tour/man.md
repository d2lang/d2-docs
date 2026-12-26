---
description: "Look up D2 command-line flags, environment variables and examples for rendering, watching and exporting diagrams."
pagination_next: tour/exports
---

# CLI manual

This manual covers D2 v0.12.1. Run `man d2` to see the manual for your installed version.

To connect an AI client, see [MCP server & AI tools](/tour/mcp/).

```text
NAME
     d2 – compiles and renders d2 diagrams into svgs.

SYNOPSIS
     d2 [--watch false] [--theme theme] [--salt string]
	[--sequence-width pixels] file.d2
	[file.svg | file.png | file.pdf |
	file.pptx | file.gif | file.apng |
	file.mp4 | file.webm | file.txt | file.json]
     d2 layout [name]
     d2 fmt [--check] [--diff] file.d2 | file.md | - ...
     d2 play file.d2
     d2 validate [--warn rule] [--max-warnings count] [--json] file.d2 | -
     d2 storyboard file.d2 [board.png]
     d2 lint --motion file.d2
     d2 lsp [--stdio]
     d2 mcp [--root dir] [--no-ui] [--timeout seconds]
     d2 serve [-h, --host localhost] [-p, --port 0]

DESCRIPTION
     d2 compiles and renders file.d2 to file.svg | file.png | file.pdf |
     file.pptx | file.gif | file.apng | file.mp4 | file.webm | file.txt |
     file.json.

     It defaults to file.svg if no output path is passed.  The second path
     names the output, even with --watch.  To protect source files, d2 rejects
     output paths ending in .d2 regardless of case.

     Pass - to have d2 read from stdin or write to stdout.

     JSON exports contain the laid-out diagram, including shape positions,
     styling and connection routes.  By default, one document contains all
     boards.  Use --target to select a board or subtree.  For example, d2
     input.d2 --stdout-format=json - writes the layout to standard output.
     Use d2 validate --json input.d2 for diagnostics.

     PNG exports support up to 32768 pixels per dimension, subject to
     rendering resource limits.

     Never use the presence of the output file to check for success.  Always
     use the exit status of d2.  This is because sometimes when errors occur
     while rendering, d2 still write out a partial render anyway to enable
     iteration on a broken diagram.

     See more docs, the source code and license at
     https://github.com/d2lang/d2.

     Hosted icons at https://icons.d2lang.com.

     Playground runner at https://play.d2lang.com.

OPTIONS
     -w, --watch false
		 Watch for changes to input and live reload. Use $PORT and
		 $HOST to specify the listening address.

     -h, --host localhost
		 Host listening address when used with watch or serve.

     -p, --port 0
		 Port listening address when used with watch or serve.

     -t, --theme theme
		 Set the diagram theme by ID or name. For example, 300 and
		 Terminal select the same theme.  The default is 0 (Neutral
		 Default).  Run d2 themes to list the available names and IDs.

     --dark-theme theme
		 The theme ID or name to use when the viewer's browser is in
		 dark mode.  The default of -1 leaves this option unset. When
		 left unset --theme is used for both light and dark mode. Be
		 aware that explicit styles set in D2 code will still be
		 applied and this may produce unexpected results. We plan on
		 resolving this by making style maps in D2 light/dark mode
		 specific. See https://github.com/d2lang/d2/issues/831.

     -s, --sketch false
		 Renders the diagram to look like it was sketched by hand.

     --center flag
		 Center the SVG in the containing viewbox, such as your
		 browser screen.

     --scale -1  Scale the output. For example, 0.5 halves the default size.
		 The default of -1 fits SVGs to the screen and uses the
		 default render size for other exports.  Use 1 for an SVG with
		 explicit dimensions.  Set the scale in the diagram with vars:
		 {d2-config: {scale: 0.5}}.  An explicit flag or SCALE
		 environment variable overrides the diagram..

     --font-regular
		 Path to .ttf file to use for the regular font. If none
		 provided, Source Sans Pro Regular is used.

     --font-italic
		 Path to .ttf file to use for the italic font. If none
		 provided, Source Sans Pro Regular-Italic is used.

     --font-bold
		 Path to .ttf file to use for the bold font. If none provided,
		 Source Sans Pro Bold is used.

     --font-semibold
		 Path to .ttf file to use for the semibold font. If none
		 provided, Source Sans Pro Semibold is used.

     --font-mono
		 Path to .ttf file to use for the monospace font. If none
		 provided, Source Code Pro Regular is used.

     --font-mono-bold
		 Path to .ttf file to use for the monospace bold font. If none
		 provided, Source Code Pro Bold is used.

     --font-mono-italic
		 Path to .ttf file to use for the monospace italic font. If
		 none provided, Source Code Pro Italic is used.

     --font-mono-semibold
		 Path to .ttf file to use for the monospace semibold font. If
		 none provided, Source Code Pro Semibold is used.

     --pad pixels
		 Set the padding around the rendered diagram.  The default is
		 24 pixels for a standalone sequence-diagram and 100 pixels
		 otherwise.

     --sequence-width pixels
		 Wrap plain messages and auto-sized page notes in a standalone
		 sequence-diagram to fit a positive width, including padding,
		 before scaling.  Selecting a single sequence board with
		 --target also enables width fitting and the default 24-pixel
		 margin.  Subtree and multi-board exports retain the shared
		 canvas.  By default messages and notes use their natural
		 widths.  Notes with an explicit width, height, icon or label
		 position keep their original line breaks.  If the diagram
		 cannot fit, D2 warns and uses the wider layout.

     --animate-interval 0
		 Set the minimum time each board is displayed in an animated
		 SVG, GIF, APNG, MP4, or WebM. The flag takes milliseconds.
		 Set the same interval in D2 source with vars: {d2-config:
		 {animate-interval: 800ms}}.  A positive interval plays the
		 exported boards in order, including linked layers.  The
		 source value accepts integer milliseconds or a duration such
		 as 1.5s.  The flag takes precedence over D2_ANIMATE_INTERVAL,
		 which takes precedence over the entry file.  When a
		 standalone diagram is imported as a board, the entry diagram
		 controls playback for the combined export.  Zero selects
		 ordinary SVG export.  Video exports and multiboard GIFs
		 default to 1000ms per board. GIFs allow time for icon
		 departures and derive a single-board loop from the
		 animation..

     --animate-duration 0
		 Set the transition duration for changes to numeric
		 properties, colors, and grid layouts across steps and
		 scenarios.  For linked layers, a positive duration zooms
		 through the enclosing shape on entry or return.  A move
		 between sibling layers passes through their shared parent
		 within the same duration.  In a standalone SVG, following a
		 board link pauses the automatic tour.	A scenario inherits
		 its parent. During playback, it can animate from the parent
		 or from the preceding visible sibling scenario. An
		 intervening layer or nested board breaks that comparison. A
		 tour of scenarios cuts back to the opening board when the
		 loop repeats.	Changes can be authored directly or through
		 variables.  Direct numeric changes include opacity, stroke-
		 width, stroke-dash, border-radius, font-size, left, top,
		 width, and height.  Pinned positions, shape dimensions, grid
		 moves, and fades to or from zero opacity use cubic ease-in-
		 out.  Compatible gradients have the same kind, direction, and
		 number of stops.  Each stop interpolates its color and
		 position.  In grids, cells with the same ID move to their new
		 positions.  New cells ease into view as they grow. Removed
		 cells ease out as they shrink.  D2 also animates complete row
		 or column changes, replacements in a fixed slot, and cells
		 that expand or collapse a nested grid.  Individual nodes can
		 also grow in or shrink away when surviving shapes and
		 connections keep their positions and appearance.  In TALA
		 steps and scenarios, connections can draw toward arriving
		 nodes, containers can form around their contents, and
		 services can move between containers.	Appended SQL rows can
		 drop into place and sequence messages can trace from sender
		 to receiver.  If text leaves one arrowhead label and appears
		 at the opposite end of the same connection, the label travels
		 along the wire during the transition.	The flag takes
		 milliseconds. The file also accepts durations, for example
		 vars: {d2-config: {animate-interval: 800ms; animate-duration:
		 300ms}}.  All interpolated values change together for 300ms,
		 then hold their values for the remaining 500ms.  A longer
		 transition extends the board to its duration.	The duration
		 defaults to zero, which disables interpolation, and accepts
		 values up to ten minutes.  The flag takes precedence over
		 D2_ANIMATE_DURATION, which takes precedence over the file.
		 Static exports show the authored values..

     --animate-progress
		 Show elapsed playback time as a thin line at the bottom of an
		 animated SVG, GIF, APNG, MP4, or WebM.  The full track is
		 visible from the first frame, with gaps at board changes.
		 The line stays fixed during camera moves and uses the RGB
		 inverse of its background.  If the inverse has less than 3:1
		 contrast, D2 uses whichever of black or white has higher
		 contrast.  The unplayed track shows that color at 24%
		 opacity.  Its height is 1% of the shorter canvas dimension,
		 rounded to the nearest pixel and limited to two through six
		 pixels (one on a single-row canvas).  The line sits at least
		 eight pixels below the diagram's padded area.	An explicit
		 --video-size includes this space within the requested
		 dimensions.  The line appears by default when the effective
		 --animate-interval or source interval is positive.  Set
		 --animate-progress=false to hide it.  GIF and video exports
		 using their built-in interval show the line only when
		 explicitly enabled.  Set the default with D2_ANIMATE_PROGRESS
		 or vars.d2-config.animate-progress.  The flag takes
		 precedence over the environment, which takes precedence over
		 the file.

     --animate-progress-color color
		 Override the color of the elapsed portion of the progress
		 line in animated SVG, GIF, APNG, MP4, and WebM exports.  Use
		 an opaque named color or a three- or six-digit hex color.
		 The explicit color applies to both light and dark themes.
		 Set the color with D2_ANIMATE_PROGRESS_COLOR or
		 vars.d2-config.animate-progress-color.  The flag takes
		 precedence over the environment, which takes precedence over
		 the file.

     --video-duration duration
		 Set the total length of an MP4, WebM, or APNG export, for
		 example --video-duration=10s.	By default, a video plays the
		 selected boards once.	A shorter duration trims the tour and
		 a longer duration repeats it.	For a single board,
		 independent effects animate throughout the clip.  Motion is
		 sampled at 60 frames per second.  Still frames retain their
		 playback duration.  Durations round up to the next 1/60
		 second.  Encoding requires ffmpeg version 5.1 or newer on
		 PATH with libx264 for MP4 or libvpx-vp9 for WebM.  APNG is
		 encoded losslessly by d2 itself and loops forever.

     --video-size WIDTHxHEIGHT
		 Render into an exact canvas, preserving the diagram's aspect
		 ratio and centering it.  For example, use 1920x1080,
		 3840x2160 or 1080x1920.  The default uses the diagram
		 dimensions and scale.	An explicit video size overrides the
		 diagram's scale.  Choose either a video size or a positive
		 --scale on the command line.  The option also applies to
		 APNG.	Each dimension must be even and at least 48 pixels.
		 All three formats use the same canvas limits. The coded width
		 is at most 4096 pixels and the height at most 2304, subject
		 to the H.264 Level 5.2 macroblock limit at 60 fps.

     --video-quality low|medium|high|best
		 Select the encoding quality for MP4 or WebM.  The default is
		 high.	Lower settings reduce file size.  Higher settings
		 preserve finer detail.

     --browser true
		 Browser executable that watch opens. Setting to 0 opens no
		 browser.

     -l, --layout dagre
		 Set the diagram layout engine to the passed string. For a
		 list of available options, run layout.  The flag selects the
		 engine for the entire document.  In the source, use layout on
		 the board or inside a container to arrange its children.  The
		 default is auto.  Use layout: grid for rows and columns or
		 layout: sequence for ordered messages.  The modes
		 hierarchical, orthogonal and cycle select TALA unless an
		 incompatible engine is explicitly selected.  Use layout:
		 cycle to arrange children clockwise on the board or in a
		 container.  Set layout.center: hub to put the child named hub
		 in the middle.  Use layout.start: left to keep the first peer
		 on the left.

     --tala-seeds list
		 Give TALA a comma-separated list of starting seeds, for
		 example 7,11.	TALA keeps the best completed layout.  The
		 diagram setting vars.d2-config.data.tala-seeds: [7; 11] takes
		 precedence over this flag.

     --dagre-nodesep pixels
		 Set the spacing between nodes in a Dagre rank.

     --dagre-edgesep pixels
		 Set the spacing between edges in a Dagre layout.  Both Dagre
		 settings accept nonnegative whole pixels.  Values in the
		 diagram take precedence over the corresponding flags, for
		 example vars: {d2-config: {data: {dagre-nodesep: 200;
		 dagre-edgesep: 30}}}.

     --elk-algorithm algorithm
		 Select the ELK layout algorithm. The default is layered.
		 Other choices for connected diagrams are force, stress,
		 mrtree and radial.

     --elk-forceModel model
		 Use the fruchterman_reingold (default) or eades force model.

     --elk-forceRepulsion strength
		 Set repulsion between unconnected nodes in the eades force
		 model. The default is 5.

     --elk-stressDesiredEdgeLength distance
		 Set the target center-to-center distance between connected
		 nodes in stress layout. The default is 100.

     --elk-mrtreeSearchOrder order
		 Build the spanning tree depth-first (dfs, the default) or
		 breadth-first (bfs).

     --elk-mrtreeWeighting order
		 Order sibling branches by model_order (the default),
		 descendants or fan.

     --elk-radialRadius distance
		 Set the initial spacing between tree levels in radial layout.
		 The default, 0, chooses it automatically.

     --elk-radialWedgeCriteria criterion
		 Divide angular space between radial branches by node_size
		 (the default) or leaf_number.

     --elk-radialCompactor mode
		 Pack radial rings with radial_compaction or individual
		 branches with wedge_compaction. The default is none.

     --elk-nodeNode, --elk-edgeNode, --elk-edgeEdge distance
		 Minimum spacing between nodes, between edges and nodes, or
		 between edges in the same ELK layer.

     --elk-edgeRouting style
		 Route ELK edges with orthogonal or polyline segments.

     --elk-wrappingStrategy strategy
		 Wrap a long ELK pipeline with single_edge or multi_edge. The
		 default is off.

     --elk-forceNodeModelOrder
		 Preserve the declaration order of nodes within layers at the
		 root of the diagram.

     --elk-feedbackEdges
		 Route backward connections around the main flow.

     --elk-mergeEdges
		 Share attachment points for ordinary incoming or outgoing
		 edges.  Set these options in a diagram with the flag name
		 inside vars.d2-config.data.  Diagram settings take precedence
		 over the CLI.	Set elk-layer-constraint on a shape to first,
		 last or none.	These option values are case-insensitive.

     -b, --bundle true
		 Bundle all assets and layers into the output svg.

     --allow-private-network false
		 Allow remote image assets to access private, loopback, and
		 link-local networks. Only enable this for trusted diagrams.

     --allow-local-files true
		 Allow the diagram to read local files: imports, and images
		 bundled into or rendered in the output. Disable it to render
		 untrusted diagrams.

     --force-appendix false
		 Add a numbered appendix for tooltips and links to SVG and
		 video exports and to storyboard panels.  Ordinary PNG exports
		 include an appendix by default.  Set this preference in the
		 diagram with vars: {d2-config: {force-appendix: true}}.  An
		 explicit flag or D2_FORCE_APPENDIX environment variable
		 overrides the diagram..

     --target	 Target board to render. Pass '' for the root board alone or
		 '*' for all boards.  A plain target such as 'steps.s1'
		 renders only that board, skipping its incoming transition.
		 Use 'steps.s1.*' to include its children and play its
		 incoming transition in an animated export.

     -d, --debug
		 Print debug logs.

     --img-cache true
		 In watch mode, images used in icons are cached for subsequent
		 compilations. This should be disabled if images might change.

     --timeout 120
		 Set the maximum render time in seconds.  Video exports have
		 no default timeout..

     --check false
		 With fmt, exit with status 1 if an input needs formatting.

     --warn rule
		 With validate, enable an optional warning.  Choose unmatched-
		 glob or overwritten-style. Repeat to enable both.

     --max-warnings count
		 With validate, fail when the number of warnings exceeds this
		 nonnegative limit.  By default warnings alone do not fail
		 validation.

     --json	 With validate, write a versioned JSON diagnostic report to
		 standard output.

     --diff false
		 With fmt, print a unified diff instead of writing formatted
		 input.  Combine with --check to fail if changes are needed.

     --salt string
		 Use a different salt for each inline SVG on the same page.
		 The salt is mixed into the diagram hash used for generated
		 IDs and styles.

     -h, --help  Print usage information and exit.

     -v, --version
		 Print version information and exit.

     --stdout-format string
		 Set the output format to png, svg, ascii, txt, pdf, pptx,
		 gif, apng, mp4, webm or json.	An explicit flag also
		 overrides a named file's extension.  The environment variable
		 D2_STDOUT_FORMAT applies only to standard output.

     --no-xml-tag false
		 Omit XML tag (<?xml ...?>) from output SVG files. Useful when
		 generating SVGs for direct HTML embedding.

     --omit-version false
		 Omit the data-d2-version attribute from static and animated
		 SVGs.

     --title string
		 Use the SVG <title> as the accessible name of the image.  Set
		 with D2_TITLE or vars.d2-config.title.  The flag takes
		 precedence over the environment, which takes precedence over
		 the file.

     --description string
		 Use the SVG <desc> as the accessible description of the
		 image.  Without a title, this text supplies the accessible
		 name.	Set with D2_DESCRIPTION or vars.d2-config.description.
		 The flag takes precedence over the environment, which takes
		 precedence over the file.

     --background transparent
		 Export SVG and PNG with a transparent canvas.	An explicit
		 root style.fill takes precedence.  Set with D2_BACKGROUND or
		 vars.d2-config.background.

     --ascii-mode extended
		 ASCII rendering mode for text outputs. Options: 'standard'
		 (basic ASCII chars) or 'extended' (Unicode chars).

SUBCOMMANDS
     layout	 Lists available layout engine options with short help.

     layout [name]
		 Display long help for a particular layout engine, including
		 its configuration options.

     themes	 Lists available themes.

     fmt file.d2 | file.md | - ...
		 Format D2 source files in place.  For .md and .markdown
		 files, format only fenced code blocks marked d2.  Pass - to
		 read D2 from stdin and always print the formatted source on
		 success.

     play file.d2
		 Opens the file in playground, an online web viewer
		 (https://play.d2lang.com)

     validate file.d2 | -
		 Compile the input and report source warnings on standard
		 error.  Pass - to read from standard input.  Use --warn to
		 enable optional warnings, --max-warnings 0 to fail on any
		 warning, or --json for structured diagnostics.

     storyboard file.d2 [board.png]
		 Render one PNG contact sheet with board names and playback
		 timestamps.  The sheet includes every drawable board and uses
		 remaining panels for intermediate motion.  All panels use a
		 shared viewport, as in animated SVG playback.	The sheet
		 holds up to 64 panels and fits frames to a fixed panel size
		 regardless of the source export scale.  It uses the diagram's
		 animation timing and accepts the same layout and timing
		 overrides as GIF export.  The default interval is 1000
		 milliseconds.	The default output for film.d2 is
		 film.storyboard.png.  Pass - to read source or write the PNG
		 on standard output.

     lint --motion file.d2
		 Check the playback timeline for crowded transitions, short-
		 lived labels, hidden caption targets, and possible shape ID
		 replacements.	Print findings with file, line, column, board,
		 and rule.  The command exits with status 1 when it finds a
		 warning and 0 when the input passes.

     lsp [--stdio]
		 Runs the D2 language server on standard input and output for
		 editors.  Editors receive compile errors and default source
		 warnings.  Each warning includes a rule code and a source
		 range.

     mcp	 Run a Model Context Protocol server on standard input and
		 standard output.  AI clients can read the D2 language guide,
		 check diagrams for errors and default source warnings, render
		 PNG, SVG or text, and review animations with the storyboard
		 and lint_motion tools.  The server denies local file access
		 by default.  Use --root dir or D2_MCP_ROOT to allow .d2
		 source files and local images beneath that directory.
		 Diagram paths and their symbolic link targets must end in
		 .d2.  Use --no-ui or D2_MCP_NO_UI to disable the inline
		 diagram viewer.  Set the per-call time limit with --timeout
		 seconds or D2_MCP_TIMEOUT.  The default is 60 seconds and the
		 accepted range is 1 through 600.  When a call reaches its
		 deadline, the server asks the renderer to stop.  If the
		 renderer finishes successfully, the server returns the
		 completed diagram.

     serve	 Runs an HTTP server responding to /healthz and /render/*
		 requests (for example /render/svg, /render/png, /render/txt,
		 /render/ascii, /render/gif, /render/apng, /render/pdf, and
		 /render/pptx).  Send raw D2 source in a POST request body, or
		 pass URL-encoded compressed D2 source via GET with
		 ?script=<urlenc>.  Render options can be overridden per
		 request via query parameters (such as layout, theme,
		 dark-theme, sketch, pad, center, scale, target, bundle,
		 force-appendix, animate-interval, animate-duration,
		 animate-progress, animate-progress-color, title, description,
		 ascii, and ascii-mode).  Local-file reads and host system-
		 font fallback remain disabled by default unless
		 --allow-local-files or D2_ALLOW_LOCAL_FILES is explicitly
		 enabled, and --timeout controls the per-request render
		 deadline (1 to 600 seconds, default 120).

ENVIRONMENT VARIABLES
     Many flags can also be set with environment variables.

     D2_WATCH
	     See -w[atch] flag.

     D2_LAYOUT
	     See -l[ayout] flag.

     D2_THEME
	     See -t[heme] flag.

     D2_DARK_THEME
	     See --dark-theme flag.

     D2_PAD  See --pad flag.

     D2_SEQUENCE_WIDTH
	     See --sequence-width flag.

     D2_CENTER
	     See --center flag.

     D2_SKETCH
	     See -s[ketch] flag.

     D2_BUNDLE
	     See -b[undle] flag.

     D2_ALLOW_PRIVATE_NETWORK
	     See --allow-private-network flag.

     D2_ALLOW_LOCAL_FILES
	     See --allow-local-files flag.

     D2_FORCE_APPENDIX
	     See --force-appendix flag.

     D2_FONT_REGULAR
	     See --font-regular flag.

     D2_FONT_ITALIC
	     See --font-italic flag.

     D2_FONT_BOLD
	     See --font-bold flag.

     D2_FONT_SEMIBOLD
	     See --font-semibold flag.

     D2_FONT_MONO
	     See --font-mono flag.

     D2_FONT_MONO_BOLD
	     See --font-mono-bold flag.

     D2_FONT_MONO_ITALIC
	     See --font-mono-italic flag.

     D2_FONT_MONO_SEMIBOLD
	     See --font-mono-semibold flag.

     D2_ANIMATE_INTERVAL
	     See --animate-interval flag.

     D2_ANIMATE_DURATION
	     See --animate-duration flag.

     D2_ANIMATE_PROGRESS
	     See --animate-progress flag.

     D2_ANIMATE_PROGRESS_COLOR
	     See --animate-progress-color flag.

     D2_TIMEOUT
	     See --timeout flag.

     D2_CHECK
	     See --check flag.

     D2_ASCII_MODE
	     See --ascii-mode flag.

     DEBUG   See -d[ebug] flag.

     IMG_CACHE
	     See --img-cache flag.

     HOST    See -h[ost] flag.

     PORT    See -p[ort] flag.

     BROWSER
	     See --browser flag.

     D2_STDOUT_FORMAT
	     See --stdout-format flag.

     D2_NO_XML_TAG
	     See --no-xml-tag flag.

     OMIT_VERSION
	     See --omit-version

     D2_TITLE
	     See --title flag.

     D2_DESCRIPTION
	     See --description flag.

     D2_BACKGROUND
	     See --background flag.

AUTHORS
     D2 contributors
```
