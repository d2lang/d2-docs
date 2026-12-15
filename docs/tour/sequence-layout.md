import CodeBlock from '@theme/CodeBlock';
import Width from '@site/static/bespoke-d2/sequence-width.d2';
import Payload from '@site/static/d2/sequence-diagrams-4.d2';

# Sequence layout and exports

A diagram that fits a terminal window may be too wide for a reference
page. D2 can wrap plain captions and notes while keeping the original
font size and delivery times.

:::info[Version support]
Width fitting and the output changes here are [new since v0.11.0](./sequence-diagrams.md#changes-since-v0110).
Use a [build from master](https://github.com/d2lang/d2/tree/master) to try them.
:::

## Fit a column

Save this as `seats.d2`. Compare the same reservation at its natural
width and with a 340-pixel target.

<CodeBlock className="language-d2" hidePlaygroundLink>{Width}</CodeBlock>

```sh
d2 seats.d2 seats.svg
d2 --sequence-width 340 seats.d2 narrow.svg
```

**Natural width**

<div className="embedSVG overflow" role="img" aria-label="The request, shared note and reply each fit on one line." style={{maxWidth: 513}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-natural.svg2')}}></div>

**340-pixel target**

<div className="embedSVG overflow" role="img" aria-label="The request and shared note wrap between words. The letters stay the same size." style={{maxWidth: 307}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-fit.svg2')}}></div>

Use a positive integer for `--sequence-width` or `D2_SEQUENCE_WIDTH`.
The target includes padding and applies before scaling. With no target,
D2 measures the captions at their natural widths.

1. D2 first reduces unused space between participants, respecting explicit
   `horizontal-gap` or `grid-gap` settings. A self-call on the last
   participant can bend left if that saves space and clears other items.
   A self-deletion keeps its direction.
2. D2 then wraps plain messages and auto-sized page notes, including shared
   notes. Explicit line breaks, Markdown and code stay intact. A note with
   a fixed width or height, an icon or a pinned label keeps its line breaks.
3. If the wrapped label is too tall for the available time, D2 tries fewer
   lines. If the content still needs more room, D2 warns and keeps a wider
   diagram. Try a shorter caption or a larger width.

A standalone sequence now has **24 pixels of padding** on each side.
Use `--pad 100` for the previous margin or `vars.d2-config.pad: 0`
to remove it. Nested sequences and multi-board exports keep the
surrounding canvas settings.

### Select a board

Selecting one sequence board gives it standalone padding and width
fitting. In a file with a `delayed` scenario, select it by its full path.

```sh
d2 --target scenarios.delayed --sequence-width 640 orders.d2 delayed.svg
```

Use `--target ''` for the root alone. A subtree such as
`--target 'scenarios.delayed.*'` keeps the shared layout.

### Compile for a width

In [D2.js](./d2js.md), pass `sequenceWidth` to `compile()` or `renderSVG()`.
If you select a board, pass `target` at compile time too. Recompile for a
different column width.

```js
const svg = await d2.renderSVG(source, {
  sequenceWidth: 640,
  target: "scenarios.delayed",
});
```

In Go, set `d2lib.CompileOptions.SequenceWidth` to a pointer to a positive
`int64`. For one board, set `SequenceTarget` to a path such as
`[]string{"scenarios", "delayed"}` and pass that path to `Diagram.GetBoard`
on the compiled document. An empty path selects the root alone. Leave
`SequenceTarget` unset for the whole document.

## Space the timeline

Set gaps on the sequence itself or change the gap after one item.

| Setting | Where it applies |
| --- | --- |
| `horizontal-gap` | Between participant columns |
| `vertical-gap` on the sequence | Between rows, normally 46 pixels for ordinary messages |
| `grid-gap` | Both directions unless a directional gap overrides it |
| `vertical-gap` on a message, note, event, checkpoint or repeated actor | After that item, measured from receipt for a [slanted message](./sequence-timing.md#sending-and-receiving) |
| `vertical-gap` on a frame | Between the bottom of the frame and the next item |

D2 considers all messages before placing actors. If a caption spans
several lanes, the intermediate lanes share the spare space. Moving
a message without changing the spacing constraints keeps the columns
in place.

### Message labels and replies

A directed message normally has an upright 18-pixel caption above the
wire. Set `style.stroke-dash: 3` on a one-way arrow to draw a reply with
an open tip and a quieter caption. Explicit arrowheads and
`style.font-color` take precedence. For example, `target-arrowhead.shape: triangle`
keeps a solid tip on `A -> B`.

D2 can slide a caption along the wire to clear a bar or move an
arrowhead label to the other side. An immediate reply to a slanted
request normally has its caption below the turn. Between two immediate
turns, the middle caption can sit on the wire.

Pin a caption with `label.near`. Use `outside-bottom-center` for below,
`center-center` for on the wire or `outside-top-left` for above the left
end, regardless of arrow direction. If pinned captions or endpoint labels
still collide, D2 warns once and preserves the requested timing. Move
one label, increase `height` or leave a larger `vertical-gap`.

## Rich message labels

Put a Markdown title and fenced payload on one arrow. Use the language
directly for a code-only response.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payload}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App sends a POST request with a JSON order. API replies with a JSON status. Each arrow has one step number outside its code panel." style={{maxWidth: 462}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-4.svg2')}}></div>

The theme colors both code panels. A message number stays separate from
the payload. For a formula, try `App -> Bank: |latex A = P(1+r)^n |`.
Set `style.fill` on the message to highlight it. Markdown and LaTeX
captions have a background where they cross activations. To show only
an icon, set `shape.numbered: false` and leave the caption empty.

## Headers and frames

Plain rectangular headers have rounded corners, a theme fill, a 1.5-pixel
outline and bold 16-pixel text. A single line fits in 34 pixels of height.
Change `width`, `height` or `style.font-size` on an actor. Headers of
different heights line up at their centers, including at checkpoints
and in mirrored rows. Events with a person or image shape place their
captions below the shape.

- **Actor groups** have a bold heading and borderless fill. Give one an
  outline with `style.stroke-width: 2` or use `style.bold: false`.
  Neighboring headings align. `label.near: bottom-center` moves the
  heading below the actors, including mirrored headers.
- **Message frames** have a thin border and a centered title. D2 makes
  room for long titles and uses an inset tab when a title needs space or
  would cross a bar. Use `label.style.fill` to color the tab or
  `style.fill` to tint the frame and fill the tab. Opacity also applies
  to branch dividers. `bottom-center` puts the title inside the lower
  border and `outside-bottom-center` puts it below the frame.
- **Group icons** sit beside the title or above the contents when the
  title is empty. Use `icon.near` for independent placement.

## Tooltips and printed notes

Set `Shop.tooltip: Ticket office` and `Shop.tooltip.near: center-right`
to keep a tooltip visible. D2 reserves space for pinned tooltips on
participants and events. Links and tooltips on activation bars get
space beside the bar. Links on plain message and wait captions keep
their underline and respect `style.font-color`. Messages can carry links
and tooltips even without captions.

[Static exports](./exports.md) such as PNG and PDF print links and
tooltips in a numbered appendix. Use `--force-appendix` to include it
in an SVG. The width target also wraps footnotes between words.
A long URL can still require a wider column.

D2 identifies a message by its step and caption, or by its endpoints
for a wait or unnumbered message. It distinguishes repeated calls and
like-named participants in different groups. Repeated headers reuse
unchanged footnotes. A pinned tooltip is already visible and gets no
footnote. A page with `style.opacity: 0` keeps its row but has no
click target, keyboard focus or printed note.

## Accessible SVG

Give a standalone sequence or a single selected board an accessible name
with `vars.d2-config.title` or `--title`. For the
[opening payment example](./sequence-diagrams.md), run
`d2 --title "Card check" payment.d2 payment.svg`.
D2 adds a separate English description that a screen reader can read.

> Shop sends “Authorize $40” to Bank. Wait 2 seconds. Bank sends “Approved” to Shop.

Automatic descriptions cover short, labeled exchanges of up to 12 messages
including waits and up to 600 characters. They can describe endpoint
labels, local waits, lost messages, creation, deletion and simple
alternatives. D2 skips the entire automatic description when it cannot
describe the sequence in full. Examples include overlapping deliveries,
simultaneous sends, nested alternatives, rich payloads, events and notes.

Write your own description with `vars.d2-config.description` or
`--description` for those diagrams or for another language. An authored
description always wins.

## Terminal output

Save the [opening example](./sequence-diagrams.md) as `payment.d2` and
run `d2 payment.d2 payment.txt` for Unicode output.

```text
┌─────┐            ┌─────┐
│Shop │            │Bank │
└─────┘            └─────┘
    │1. Authorize $40 │
    │────────────────▶│
    │                 │
    │... 2 seconds ...│
    │                 │
    │   2. Approved   │
    │◀────────────────│
    │                 │
```

ASCII and Unicode use inline numbers for every enabled numbering style
and show the visible text of Markdown labels. Look for dotted waits,
stepped slants and an X for a lost message or a deleted actor.
Different arrival times at the same participant stay on separate rows
even when the difference is small. Disjoint simultaneous calls can
share a row.

For a visible title or footer, put a top-level `shape: text` at
`near: top-center` or `near: bottom-center`. It sits outside the timeline.

## Compiled data

If you build a viewer or inspect a JSON export, keep the source address,
step number and displayed caption separate.

| Field | Meaning |
| --- | --- |
| `sequenceRole` | The diagram is a `container`. Roles distinguish actors, groups, branches, spans, notes, events, repeats, messages, lifelines and dividers. A deletion cross has role `delete`. Creation connects to the actor header. |
| `sequenceRepeatOf` | Original actor ID when a repeated header shares its link or tooltip footnote |
| `sequenceLost` | A message that stopped in transit. Both endpoint IDs are retained. |
| `sequenceNumber` and `sequenceNumberStyle` | One-based global step and marker style on numbered arrows. Waits omit both. |
| `sequenceNumberText` | Display text when path numbering changes the global number, including after a join. Fall back to `sequenceNumber`. |
| `label` and `wrappedLabel` | Original caption and optional wrapped display text. Neither contains the step number. |
| `sequenceDescription` | Generated description on the compiled diagram |
