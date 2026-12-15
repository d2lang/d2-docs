import CodeBlock from '@theme/CodeBlock';
import OrionTickets from '@site/static/bespoke-d2/orion-tickets.d2';
import Payment from '@site/static/d2/sequence-diagrams-1.d2';
import Seats from '@site/static/d2/sequence-diagrams-scope.d2';
import Outcome from '@site/static/d2/sequence-diagrams-group.d2';
import Concurrent from '@site/static/d2/sequence-diagrams-3.d2';
import Audit from '@site/static/d2/sequence-diagrams-self.d2';
import Expiry from '@site/static/d2/sequence-diagrams-note.d2';
import Timeout from '@site/static/d2/sequence-diagrams-timeout.d2';
import Worker from '@site/static/d2/sequence-diagrams-worker.d2';
import Wait from '@site/static/d2/sequence-diagrams-wait.d2';
import Crossed from '@site/static/d2/sequence-diagrams-crossing.d2';
import Race from '@site/static/d2/sequence-diagrams-race.d2';
import Parts from '@site/static/d2/sequence-diagrams-overtake.d2';
import Lost from '@site/static/d2/sequence-diagrams-lost.d2';
import Headers from '@site/static/d2/sequence-diagrams-lifeline.d2';
import Payload from '@site/static/d2/sequence-diagrams-4.d2';
import Checkout from '@site/static/d2/sequence-diagrams-2.d2';

# Sequence Diagrams

A sequence diagram shows who sends each message and when. Read it from top to bottom.

Maya taps **Pay** for the last seat at the Orion. The bank gets the request,
but its reply gets lost. How can the box office find out whether to issue
the ticket without charging Maya twice?

<a href="/img/sequence-diagrams/orion-tickets.svg" aria-label="Open the full-size ticket checkout diagram">
  <img src="/img/sequence-diagrams/orion-tickets.svg" width="824" height="1596" style={{display: "block", width: "100%", maxWidth: 824, height: "auto", margin: "0 auto", cursor: "zoom-in"}} alt="Maya’s app requests seat A12. Checkout holds the seat and opens order H7. After the bank’s reply is lost, H7 checks the seat hold and payment status in parallel. A paid order issues a mobile pass. A decline releases the seat." />
</a>

<details>
<summary>View the D2 source for the ticket checkout</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{OrionTickets}</CodeBlock>

</details>

Follow the orange lifeline for **Order H7**. Step 8 asks the bank to charge $84.
The red cross at step 9 shows where the reply gets lost. After two seconds,
H7 checks the seat hold and looks up the original payment at the same time.
The bank's answer arrives first, even though it was sent second.

Follow **14a** if the payment went through, or **14b** if it was declined.
Both paths close the order at step 17.

## A simple exchange

Set `shape: sequence-diagram` on a diagram or a container. Each participant
gets a vertical line called a **lifeline**.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payment}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends step 1, Authorize $40. After two seconds Bank replies with step 2, Approved." style={{maxWidth: 249}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-1.svg2')}}></div>

Shop asks Bank to authorize a payment. The dotted line marks a two-second
wait. The dashed arrow brings the reply back. Each arrow gets a number,
so you can refer to **step 2** even if you rename the reply.

## Rules

### Ordering

D2 places actors (also called participants) from left to right in the
order you first mention them. To choose the order yourself, declare the
actors first. Try adding `Buyer; Shop; Bank` just below `shape: sequence-diagram`
above. Buyer gets the first column even though Shop sends the first message.

Messages and events follow the order you write them in. Use
[message timing](#message-timing) to show actions happening together or
a reply arriving late.

### Scoping

In this example, Orders and Stock belong to Shop. They talk to each
other inside a frame labeled **Reserve seats**.

<CodeBlock className="language-d2">{Seats}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Orders and Stock belong to Shop. The Reserve seats frame contains their two messages. App sits outside both groups." style={{maxWidth: 436}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-scope.svg2')}}></div>

Use `Shop.Orders` both inside and outside the frame. A frame shares
actors with the rest of the sequence. You can introduce an actor in
the middle of a frame just by sending it a message.

## Features

### Groups

Use `shape: actor-group` to put a heading over **participants**, like
Shop above. Use `shape: edge-group` to draw a frame around **messages**,
like Reserve seats. Both kinds of groups can nest.

Keep the events in each frame together. You can still
[edit a message](#editing-messages) in a frame after the conversation
has moved on.

### Numbering

Set `shape.numbered` on the diagram or write
`shape: sequence-diagram {numbered: inline}`. The four styles below
show the same request and reply.

<div className="embedSVG overflow" role="img" aria-label="In paired mode the reply has an outline. Filled uses two solid markers, tinted uses lighter markers, and inline puts the number in the text." style={{maxWidth: 508}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-numbers.svg2')}}></div>

| Value | How D2 numbers the arrows |
| --- | --- |
| `paired` (default) or `true` | Filled markers, with outlines for dashed, single-headed replies |
| `filled` | Solid markers on every arrow |
| `tinted` | Digits on a tint of the theme accent |
| `inline` | A text prefix, such as `1. Pay` |
| `false` | No numbers |

Numbers follow **send order**, even if messages arrive out of order
or share a row. A `--` wait never advances the counter.

### Options and branched groups

What happens if the bank declines a payment? Set `branched: true` on
an edge group and give each outcome its own map.

<CodeBlock className="language-d2" hidePlaygroundLink>{Outcome}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="On approval the buyer sees steps 1, 2a, 3a and 4. On decline the middle steps are 2b and 3b." style={{maxWidth: 375}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-group.svg2')}}></div>

D2 puts each condition in brackets and separates the branches with a
dashed line. Finish one branch before starting the next.

By default, numbering continues across branches. With `numbered: true`
on the **frame**, each path starts at the same number. Read the example
as **1, 2a, 3a, 4** on approval or **1, 2b, 3b, 4** on decline.

The shared step follows the longest path. Even an empty branch takes a
letter. Nested numbered decisions add a letter at each level, as in
`3a.b`. The diagram still controls the style and can hide all numbers.

### Spans

A **span**, or activation bar, shows how long an operation is active.
Send a message to `API.read` to open a span on API. Reply from
`API.read` to show which operation answered.

<CodeBlock className="language-d2" hidePlaygroundLink>{Concurrent}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Mobile starts Save while Read is still running. Two bars share the API lane and each returns to its own caller." style={{maxWidth: 452}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-3.svg2')}}></div>

Mobile starts saving an avatar while Web is still reading the profile.
The two operations have different IDs, so their bars sit side by side.
Use `API.read.lookup` to nest an operation inside Read. A message to
`API` itself connects to the lifeline.

The span ID stays hidden. Give the span a label to display a caption.
D2 finds room beside the bar, or you can pin the caption inside with
`API.read.label.near: top-left`. The bar widens to fit it.

Give independent calls in different branches distinct span IDs, too.
If both branches use `API.read` for a complete call and reply, D2 can
warn that one bar spans both paths. Declare `API.read` explicitly to
share that bar.

### Self-messages

A message to the same actor makes a loop. Here Shop starts an audit
and the audit calls Bank.

<CodeBlock className="language-d2">{Audit}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends an ID to its own audit operation. The return reaches the audit bar, which sends Authorize to Bank." style={{maxWidth: 292}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-self.svg2')}}></div>

`Shop.audit <- Shop` draws the same loop. The lower leg enters the
activation. Use `source-arrowhead` and `target-arrowhead` to label the
two ends. The loop grows to fit them. The caption, icon and number go
on the upper leg unless you move them with `label.near`.

### Notes

Give a child of an actor `shape: page` to add a note. To share one
note across two actors, give the first page a caption and repeat the
page ID on the next actor without a caption.

<CodeBlock className="language-d2" hidePlaygroundLink>{Expiry}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="One expiry note spans Shop and Bank between the hold and the reply to App." style={{maxWidth: 415}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-note.svg2')}}></div>

Add `App.expiry: {shape: page}` immediately after `Bank.expiry` to
extend the note to the left. Each page must belong directly to an
actor next to either end of the note. A message, another timeline
item or a frame or branch boundary separates the notes. So does a
second caption, icon, link, tooltip or annotation.

The first page supplies the text and styling. The last explicit
`vertical-gap` sets the space below the whole note. To keep a note next
to one activation, use a path like `Shop.work.memo: Check ID {shape: page}`.

To comment on an arrow, put an [annotation](./annotations.md) on the
message, as in `App -> Shop: Buy {annotation: Last seat}`. It follows
the arrow without adding a row. Use `annotation: Last seat {near: center-left}`
or `center-right` to choose a side. D2 can tighten a ring around a note
or event to clear nearby captions.

### Events

Give a child another shape, such as `diamond`, to mark an event on
a lifeline. Here the client times out while a result is on its way.

<CodeBlock className="language-d2" hidePlaygroundLink>{Timeout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The timeout diamond on Client appears halfway down the Result arrow. Client discards the late result after delivery." style={{maxWidth: 356}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-timeout.svg2')}}></div>

The first mention of `Client.limit` sets its colors. Its declaration
with `shape: diamond` places it on the timeline. You can also set links,
tooltips, dimensions and label positions ahead of time.

An ID names one event, even across branches. To rename it, set
`Client.limit.label: Expired`. To show two timeouts, give them different
IDs. `d2 validate` warns about conflicting captions or shapes and duplicate
labeled pages across branches.

Messages connect to actors and spans. To send a message at a note,
event or repeated header, use the actor as the endpoint. Actors with
`shape: class` or `shape: sql-table` keep their member and column syntax.
Give a child an explicit shape to place it on the timeline.

### Actor lifetimes

Send a message to `Worker.create` to introduce Worker when the message
arrives. Send one to `Worker.delete` to end the lifeline with a cross.
Here only a new camera source needs a worker.

<CodeBlock className="language-d2" hidePlaygroundLink>{Worker}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A new source starts a worker, runs a scan and retires it. No worker exists in the Blank field branch." style={{maxWidth: 453}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-worker.svg2')}}></div>

An actor has one lifetime. Without a creation message it starts at the
top. Without a deletion message it continues to the bottom.

- For a worker on one path, put both boundaries in the same innermost
  branch. Ordinary frames can separate them.
- To share a worker across paths, create it before the decision and
  retire it afterwards.
- An actor can end its own lifeline with `Worker -> Worker.delete: Idle timeout`.
  The cross marks the return leg. Incoming messages must arrive by then.
  A sender can retire while its final outgoing message is still traveling.

Only unquoted, lowercase `create` and `delete` directly under an actor
have this meaning, and only as implicit receivers of one-way messages.
`Worker.create <- Queue` works too. Use `Worker."create"` for an ordinary
activation. Declaring the span explicitly, sending a reply from it or
nesting it in another span also keeps it an activation.

## Message timing

### Waits

Use `Shop -- Bank: 2 seconds` for a dotted pause between participants.
Repeat an endpoint to pause just that actor or activation. Here App
waits while Service builds a report.

<CodeBlock className="language-d2" hidePlaygroundLink>{Wait}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A local wait on App shares a row with the Build report self-call. The wait takes no step number." style={{maxWidth: 433}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-wait.svg2')}}></div>

`App -- App` and the self-call share a row because of `vertical-gap: 0`.
Use `API.pay -- API.pay` to pause just one operation on a busy actor.
A wait can have an icon, a caption, both or neither. The caption
doesn't set the duration. Style the line and text as you would any
other connection. A dashed `->` still counts as a message.

### Sending and receiving

A buyer cancels an order just as the store ships it. Did the store
receive the cancellation in time?

<CodeBlock className="language-d2" hidePlaygroundLink>{Crossed}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Store sends Shipped first. Buyer sends Cancel before receiving Shipped. The two arrows cross and Store replies Too late." style={{maxWidth: 313}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-crossing.svg2')}}></div>

The arrows cross. Store sends **Shipped** before it receives **Cancel**,
and Buyer sends **Cancel** before it receives **Shipped**.

| Setting on Shipped | What it does |
| --- | --- |
| `height: 120` | Places receipt 120 pixels below the send point |
| `vertical-gap: -80` | Starts the next action 80 pixels before receipt |
| `vertical-gap: 0` | Starts the next action at receipt |
| `vertical-gap: 40` | Starts the next action 40 pixels after receipt |
| Omit `vertical-gap` | Waits for outstanding deliveries and uses the diagram's spacing |

Use `height` on a one-way message between different actors. A positive
integer lowers the arrowhead, including on `Buyer <- Store`. Zero or
omitted height gives a horizontal arrow. A negative gap requires a
positive height and can be as low as `-height`.

For crossed messages in opposite directions, use the same two endpoints,
including activation names. Give both arrows positive heights, distinct
send times and distinct arrival times. Keep overlapping actions inside
the same frame and branch.

### Parallel messages

Put Origin and CDN on opposite sides of App. A zero gap after the first
**Fetch** puts both requests on the same row.

<CodeBlock className="language-d2" hidePlaygroundLink>{Race}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App fetches from Origin and CDN at once. The cached copy arrives first. App immediately acknowledges it while the origin response is still in flight." style={{maxWidth: 394}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-race.svg2')}}></div>

The cached copy leaves second and arrives first. Its acknowledgement
leaves immediately from the tip of step 4. The gap after step 5 is
implicit, so App waits for the other response before acknowledging it.

Horizontal arrows can meet at a participant if they use different
segments. A slanted arrow can turn straight into a horizontal or slanted
reply. Chain zero gaps to share a row across more items. A local wait,
event, note or repeated header needs a free lane. A chain like
`A -> B -> C` on its own still advances through the timeline.

To frame parallel work, wrap it in an `edge-group`. Opening and closing
a frame starts a fresh row. Put the next shared action below the frame.

### Out-of-order delivery

To pipeline an upload, send the next part before the previous one
arrives. Keep the same endpoints and give each part a distinct send
time and arrival time.

<CodeBlock className="language-d2" hidePlaygroundLink>{Parts}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Part A leaves first. Part B crosses it, arrives first, and Store replies only after both parts arrive." style={{maxWidth: 334}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-overtake.svg2')}}></div>

Count from the start of Part A. Part B leaves at `160 - 100 = 60` and
arrives at `60 + 40 = 100`. Part A arrives at 160. Store replies after both.

Try giving Part B the same height as Part A to keep delivery in order.
Remove Part B's `height` for instant delivery. Local events and self-calls
can also happen during delivery. Allow room for the full loop and its labels.

### Lost messages

To show a reply that never arrives, put a cross on the receiving end
and set `width` to the distance from the sender.

<CodeBlock className="language-d2" hidePlaygroundLink>{Lost}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The 201 response stops short of Client. Client times out, retries and learns that Server already saved the order." style={{maxWidth: 275}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lost.svg2')}}></div>

For `Client <- Server` use `source-arrowhead.shape: cross`. The distance
is horizontal, even on a slant. Without `width` the cross lands on the
receiver. Both lifelines continue. To show a lost stop request, send it
to `Worker`. Sending it to `Worker.delete` ends the lifeline and D2 warns
that it ignored the width.

Only a one-way message between different actors can stop in transit.
D2 adjusts the width and warns if the caption needs space or the cross
would hit a lifeline. Another wire can use the same row beyond the cross.
Render the diagram to check the fit. Validation alone doesn't measure
the labels.

## Layout and styling

### Customization

Lifelines inherit the actor's `style.stroke` and `style.stroke-dash`.
Use a checkpoint to repeat the participant headers between messages
and `shape.mirrored: true` to repeat them at the bottom.

<CodeBlock className="language-d2">{Headers}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Buyer and Shop repeat after the hold and at the bottom. Shop has a solid teal lifeline." style={{maxWidth: 254}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lifeline.svg2')}}></div>

Checkpoints use all lanes and repeat the actors alive at that point.
To repeat just Buyer, write `Buyer.again: {shape: actor}`. Headers with
different heights line up at their centers.

- **Actors** accept `width`, `height` and `style.font-size`. A single-line
  rectangular header normally uses 16-pixel bold text and is 34 pixels tall.
- **Actor groups** have a bold heading and a borderless fill. Set
  `style.stroke-width: 2` for an outline or `label.near: bottom-center`
  to place the heading below the actors.
- **Frames** center the title on the border or use an inset tab when
  space is tight. Use `label.style.fill` to color the tab or `style.fill`
  to tint the frame. Opacity applies to branch dividers too.
- **Group icons** sit beside the title or above the contents if the title
  is empty. Use `icon.near` to place one independently.

### Message labels

Use `style.stroke-dash: 3` on a one-way message to draw a reply with an
open tip and a quieter caption. An explicit arrowhead or `style.font-color`
takes precedence. A linked caption keeps its underline and color.

Use Markdown to put a title and a payload on the same arrow. For code
alone, give the language directly, as on the reply below.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payload}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App sends a POST request with a JSON order. API replies with a JSON status. Each arrow has one step number outside its code panel." style={{maxWidth: 462}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-4.svg2')}}></div>

Each arrow gets one number outside the payload. For a formula, try
`App -> Bank: |latex A = P(1+r)^n |`. Use `style.fill` to highlight it.
For just an icon, omit the caption and set `shape.numbered: false`.

### Spacing

Set `horizontal-gap` between actors and `vertical-gap` between rows.
`grid-gap` sets both unless a directional gap overrides it. Ordinary
message rows are 46 pixels apart by default. A gap on an individual
message, note, event, checkpoint, repeated header or frame applies
**after** that item.

D2 can slide a caption along its wire, move a label across the wire
or widen a lane to clear a bar. An immediate reply to a slanted message
usually has its caption below the turn. Pin a caption with `label.near`.
Use `outside-bottom-center` for below the wire or `center-center` for
on it. Left and right refer to the page, even on replies.

If pinned captions or endpoint labels collide, D2 warns once and keeps
the requested times. Move one label or increase `height` or `vertical-gap`.

### Fit a column

To fit a standalone sequence into a documentation column, give D2 a
width in pixels, including padding, before scaling.

```sh
d2 --sequence-width 640 orders.d2 orders.svg
d2 --target scenarios.delayed --sequence-width 640 orders.d2 delayed.svg
```

D2 first reduces spare space between actors, respecting explicit gaps.
It can turn the last actor's self-call to the left if the loop fits
there. It then wraps plain messages and auto-sized page notes, including
shared notes. A note with an explicit width, height, icon or label
position keeps its line breaks.

D2 preserves font sizes, authored breaks, Markdown and code. If wrapping
makes a caption too tall for its row, D2 tries fewer lines. When the
content still needs more room, D2 warns and keeps a wider diagram.

- Set a positive integer with `--sequence-width` or `D2_SEQUENCE_WIDTH`.
  Omit it to use natural widths. Standalone sequences have 24 pixels of
  padding. Set `--pad` or `vars.d2-config.pad` to change it.
- Selecting one board gives it standalone spacing. Use `--target ''`
  for the root alone. Nested sequences, subtrees and multi-board exports
  keep their surrounding canvas settings.
- In [D2.js](./d2js.md), pass `{sequenceWidth: 640}` to `compile()` or
  `renderSVG()`. Add `target: "scenarios.delayed"` to fit one board.
  Recompile when the column width changes.
- In Go, set `CompileOptions.SequenceWidth` to a pointer to a positive
  `int64`. To fit one board, pass its path to `SequenceTarget` and use
  the same path with `Diagram.GetBoard`.

## Working with other diagrams

### Sequence diagrams are D2 objects

Nest a sequence in a larger diagram and connect its actors to other
objects. Here `checkout.Shop` connects to a queue outside Checkout.

<CodeBlock className="language-d2">{Checkout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The Shop participant in Checkout connects to an external email queue. Only Buy and Receipt are numbered." style={{maxWidth: 496}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-2.svg2')}}></div>

An outside connection attaches to the original participant header,
even when a span is active or the header repeats. It can reach another
sequence too. Only internal messages take up rows and step numbers.
[Ports](./ports.md) and [connections to connections](./connecting-to-connections.md)
are unavailable inside a sequence.

### Editing messages

Use the frame, endpoints, direction and zero-based index to edit one
message. In the [payment decision](#options-and-branched-groups),
`result.accepted.(Bank -> Shop)[0].style.stroke: teal` changes only
the first matching arrow in Accepted. You can also add an arrow to an
open branch by its path, as in `result.accepted.(Bank -> Shop): Charge`.

Each frame or branch has its own indexes. Removing `[0]` leaves `[1]`
in place. The next matching arrow gets `[2]`. These addresses also
identify exported connections, independently of the visible step numbers.

To style every reply to App across frames, use
`(** -> App)[*].style.stroke-dash: 3`. The recursive [glob](./globs.md)
`**` reaches senders such as `API.work`. A single `*` matches one path
component. For example, `**.shape: oval` gives actors oval headers while
`Worker.job` still opens a span and `Worker.create` still starts a lifeline.

### Reusing a frame

Save this frame as `attempt.d2`.

```d2-incomplete
shape: edge-group
Client -> API: Upload
API.log: Save attempt {shape: page}
API -> Client: Timeout {style.stroke-dash: 3}
```

[Import](./imports.md) it twice in `main.d2`. Each copy owns its
messages, notes and events. Both use the same Client and API lifelines.

```d2-incomplete
shape: sequence-diagram
First: @attempt
Client -> API: Check status
Second: @attempt
Second.(API -> Client)[0].label: Stored
Second.API.log.label: Save retry
```

Only the second reply and page change. If you use a map variable as
a template, put indexed styles inside it. D2 resolves those styles
before expanding the variable.

### Hiding participants

In a [scenario or step](./composition.md), `API.style.opacity: 0` hides
the header and lifeline but reserves the lane. `API: suspend` removes
the lane and its messages throughout the sequence. Use `API: unsuspend`
to bring it back. Suspending a frame hides the messages and notes it
declares, including references to outer actors.

Removing the only message to `API.work` removes its implicit activation.
Declare the span separately to keep it. A reply or child event also
keeps it on the timeline. Similarly, declare `Worker` separately to keep
its lane when you remove its only creation message.

If you hide the first actor of a shared note with `suspend` or remove its
page with `null`, the other pages keep its text, style, icon, link and
tooltip. Override these on the first visible page or use `link: null`
there to clear an inherited link.

## Exports

### Tooltips and links

Use `Shop.tooltip: Ticket office` with `Shop.tooltip.near: center-right`
to keep a tooltip visible. D2 reserves space for pinned tooltips on
headers and events, and for link and tooltip icons beside activations.

PNG and PDF exports put links and tooltips in numbered footnotes.
Use `--force-appendix` to include them in SVG. The width target also
wraps footnotes. A long URL may need a wider column.

D2 identifies a message by step and caption, or by endpoints for a wait
or unnumbered message. Repeated headers reuse unchanged footnotes.
Pinned tooltips need no footnote. A page with `style.opacity: 0` keeps
its row without a click target, keyboard focus or footnote.

### Accessible SVG

Save the [simple exchange](#a-simple-exchange) as `payment.d2`. Give it
an accessible name with `vars.d2-config.title: Card check` or run
`d2 --title "Card check" payment.d2 payment.svg`. D2 adds a description
that a screen reader can read.

> Shop sends “Authorize $40” to Bank. Wait 2 seconds. Bank sends “Approved” to Shop.

Automatic English descriptions cover short, labeled exchanges of up to
12 messages including waits and up to 600 characters. They can describe
endpoint labels, lost messages, lifetimes and simple alternatives.
For overlapping deliveries, events, notes, rich payloads or nested
decisions, supply a description with `vars.d2-config.description` or
`--description`. Your description always takes precedence.

### Terminal and JSON

ASCII and Unicode use inline numbers and show the visible text of
Markdown labels. Look for dotted waits, stepped slants and an X for
a lost message or a deleted actor. Distinct arrival times at one actor
stay on separate rows. Place a `shape: text` at `near: top-center` or
`near: bottom-center` for a title or footer.

In compiled data, `sequenceRole` identifies each part of the diagram.
A deletion cross has role `delete`. A lost message keeps both endpoint
IDs and sets `sequenceLost`. A repeated header sharing a footnote has
`sequenceRepeatOf` set to the original actor ID.

Numbered arrows carry `sequenceNumber` and `sequenceNumberStyle`. Display
`sequenceNumberText` when present to show a path number such as `2b`.
Use `wrappedLabel` for the displayed caption when available. The original
`label` stays intact and excludes the number. The compiled diagram stores
its generated description in `sequenceDescription`.

## Glossary

| Term | Meaning |
| --- | --- |
| Actor or participant | A person or system with a lane in the diagram |
| Lifeline | The vertical line showing when the actor exists |
| Span or activation | A bar showing when an operation is active |
| Frame or fragment | A box around related messages and events |
| Guard | A condition in brackets at the start of a branch |
