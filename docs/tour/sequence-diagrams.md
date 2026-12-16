import CodeBlock from '@theme/CodeBlock';
import OrionTickets from '@site/static/bespoke-d2/orion-tickets.d2';
import Payment from '@site/static/d2/sequence-diagrams-1.d2';
import Seats from '@site/static/d2/sequence-diagrams-scope.d2';
import Numbering from '@site/static/d2/sequence-diagrams-numbers.d2';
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

Use `layout: sequence` on a diagram or [container](./containers.md) to show
who sends each message and when. Read the messages from top to bottom.

<a href="/img/sequence-diagrams/orion-tickets.svg" aria-label="Open the full-size ticket checkout diagram">
  <img src="/img/sequence-diagrams/orion-tickets.svg" width="824" height="1596" style={{display: "block", width: "100%", maxWidth: 824, height: "auto", margin: "0 auto", cursor: "zoom-in"}} alt="Maya’s app reserves a seat. After a lost reply, the box office checks the payment status and either issues the ticket or frees the seat." />
</a>

<details>
<summary>View D2 source</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{OrionTickets}</CodeBlock>

</details>

## Basics

Use `->` for a message, `--` for a wait and `style.stroke-dash` for a dashed reply.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payment}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends step 1, Authorize $40. After two seconds Bank replies with step 2, Approved." style={{maxWidth: 249}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-1.svg2')}}></div>

## Rules

### Ordering

Messages appear from top to bottom in source order. Actors appear left to right
in order of first use. Declare them first to choose their order.

### Scoping

Frames share actors. Use the full path for actors inside a group, e.g. `Shop.Orders`.

<CodeBlock className="language-d2">{Seats}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Orders and Stock belong to Shop. The Reserve seats frame contains their two messages. App sits outside both groups." style={{maxWidth: 436}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-scope.svg2')}}></div>

## Features

### Groups

- `shape: actor-group` groups participants, like Shop above.
- `shape: edge-group` frames messages, like Reserve seats.

Both can nest. Keep each frame's messages together.

### Numbering

D2 numbers messages in send order and skips waits.
Use `layout: sequence {numbered: inline}` to put the numbers in the labels.

<div className="embedSVG overflow" role="img" aria-label="In paired mode the reply has an outline. Filled uses two solid markers, tinted uses lighter markers, and inline puts the number in the text." style={{maxWidth: 508}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-numbers.svg2')}}></div>

<details>
<summary>View D2 source for the four styles</summary>

A [grid](./grid-diagrams.md) holds four sequences. Each one sets its own `layout.numbered`.

<CodeBlock className="language-d2" hidePlaygroundLink>{Numbering}</CodeBlock>

</details>

| Value | Style |
| --- | --- |
| `paired` (default) or `true` | Filled, outlined for dashed one-way replies |
| `filled` | Solid |
| `tinted` | Tinted background |
| `inline` | Text prefix |
| `false` | No numbers |

### Options and branched groups

Set `branched: true` on an edge group. Each child is a branch.

<CodeBlock className="language-d2" hidePlaygroundLink>{Outcome}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="On approval the buyer sees steps 1, 2a, 3a and 4. On decline the middle steps are 2b and 3b." style={{maxWidth: 375}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-group.svg2')}}></div>

Set `numbered: true` on the frame to number each path separately.
Numbering resumes after the longest path. Nested branches add a letter, e.g. `3a.b`.

### Spans

Connect to a child of an actor to create a span. Overlapping spans sit side by side.

<CodeBlock className="language-d2" hidePlaygroundLink>{Concurrent}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Mobile starts Save while Read is still running. Two bars share the API lane and each returns to its own caller." style={{maxWidth: 452}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-3.svg2')}}></div>

Spans can nest, e.g. `API.read.lookup`. Use distinct IDs for independent calls
across branches. Declare a span explicitly to share it.

### Self-messages

Connect an actor to itself or one of its spans.

<CodeBlock className="language-d2">{Audit}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends an ID to its own audit operation. The return reaches the audit bar, which sends Authorize to Bank." style={{maxWidth: 292}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-self.svg2')}}></div>

### Notes

Use `shape: page` for a note. To span adjacent actors, repeat the page ID
without a label on the next actor.

<CodeBlock className="language-d2" hidePlaygroundLink>{Expiry}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="One expiry note spans Shop and Bank between the hold and the reply to App." style={{maxWidth: 415}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-note.svg2')}}></div>

Keep the pages consecutive and in the same branch and frame.
Attach a note to a span with `Shop.work.memo: Check ID {shape: page}`.
Use an [annotation](./annotations.md) to comment on a message.

### Events

Other shapes on a lifeline mark events. The shape declaration sets the event's
position. Styling it earlier doesn't move it.

<CodeBlock className="language-d2" hidePlaygroundLink>{Timeout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The timeout diamond on Client appears halfway down the Result arrow. Client discards the late result after delivery." style={{maxWidth: 356}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-timeout.svg2')}}></div>

Reusing an event ID edits the same event, even across branches.

### Actor lifetimes

Send a message to `Worker.create` to start a lifeline or `Worker.delete` to end it.

<CodeBlock className="language-d2" hidePlaygroundLink>{Worker}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A new source starts a worker, runs a scan and retires it. No worker exists in the Blank field branch." style={{maxWidth: 453}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-worker.svg2')}}></div>

Each actor has one lifetime. For a branch-local actor, put both messages
in the same innermost branch. An actor can delete itself.

Quote `Worker."create"` or `Worker."delete"` to use those names for spans.

## Message timing

### Waits

`App -- App` pauses one actor. `API.pay -- API.pay` pauses one span.

<CodeBlock className="language-d2" hidePlaygroundLink>{Wait}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A local wait on App shares a row with the Build report self-call. The wait takes no step number." style={{maxWidth: 433}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-wait.svg2')}}></div>

### Slanted messages

Set `height` on a one-way message between actors. The arrowhead lands that
many pixels below the tail.

<CodeBlock className="language-d2" hidePlaygroundLink>{Crossed}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Store sends Shipped first. Buyer sends Cancel before receiving Shipped. The two arrows cross and Store replies Too late." style={{maxWidth: 313}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-crossing.svg2')}}></div>

`vertical-gap` on a message sets when the next action starts.

| Value | Next action |
| --- | --- |
| Positive | That many pixels after receipt |
| `0` | At receipt |
| Negative | Before receipt, down to `-height` |
| Omitted | After all outstanding deliveries |

### Parallel messages

Use `vertical-gap: 0` to share a row or reply immediately.
Arrows can meet at an actor but can't share the same horizontal segment.

<CodeBlock className="language-d2" hidePlaygroundLink>{Race}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App fetches from Origin and CDN at once. The cached copy arrives first. App immediately acknowledges it while the origin response is still in flight." style={{maxWidth: 394}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-race.svg2')}}></div>

### Out-of-order delivery

Use a negative gap to send the next message while the first is in flight.
Keep overlapping messages in the same frame and branch.

<CodeBlock className="language-d2" hidePlaygroundLink>{Parts}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Part A leaves first. Part B crosses it, arrives first, and Store replies only after both parts arrive." style={{maxWidth: 334}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-overtake.svg2')}}></div>

Part B arrives at 100 pixels (`160 - 100 + 40`), ahead of Part A at 160.

For pipelined or crossed messages, use the same endpoints and distinct
send and arrival times. Crossed messages in opposite directions both need
positive heights.

### Lost messages

Set `width` and put a cross on the receiving end. Width is measured
horizontally from the sender.

<CodeBlock className="language-d2" hidePlaygroundLink>{Lost}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The 201 response stops short of Client. Client times out, retries and learns that Server already saved the order." style={{maxWidth: 275}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lost.svg2')}}></div>

For `Client <- Server` use `source-arrowhead.shape: cross`.
Omit `width` to place the cross at the receiver. Both lifelines continue.

## Layout and styling

### Customization

Lifelines inherit the actor's `stroke` and `stroke-dash`.

<CodeBlock className="language-d2">{Headers}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Buyer and Shop repeat after the hold and at the bottom. Shop has a solid teal lifeline." style={{maxWidth: 254}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lifeline.svg2')}}></div>

| Setting | Repeats |
| --- | --- |
| `layout.mirrored: true` | Active participants at the bottom |
| `shape: sequence-diagram-checkpoint` | Active participants at this row |
| `Buyer.again: {shape: actor}` | Just Buyer |

### Message labels

Messages support Markdown, code, LaTeX and icons.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payload}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App sends a POST request with a JSON order. API replies with a JSON status. Each arrow has one step number outside its code panel." style={{maxWidth: 462}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-4.svg2')}}></div>

Use `label.near` to pin a caption. On a frame, `label.style.fill` colors the
title tab. On a span, an inside label widens the bar to fit.

### Spacing

Use `layout: sequence {gap: 48}` to set both gaps to 48 pixels.
`layout.horizontal-gap` controls the space between actors and
`layout.vertical-gap` controls the space between rows. An individual
message can override its own `vertical-gap`.

### Fit a column

```sh
d2 --sequence-width 640 orders.d2 orders.svg
d2 --target scenarios.delayed --sequence-width 640 orders.d2 delayed.svg
```

The width includes padding (24 px by default for a standalone sequence).
D2 wraps plain messages and auto-sized notes. If they still don't fit,
D2 warns and keeps the wider layout.

Use `D2_SEQUENCE_WIDTH` in the environment, `sequenceWidth` in [D2.js](./d2js.md)
or `CompileOptions.SequenceWidth` in Go. Set the width when compiling.

## Composition

### Sequence diagrams are D2 objects

A container can use `layout: sequence` while the rest of the diagram uses
[a different layout](./layouts.md). Inside a sequence, use [groups](#groups)
to organize actors and messages. You cannot nest another layout there.

Outside connections attach to the participant's original header.

<CodeBlock className="language-d2">{Checkout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The Shop participant in Checkout connects to an external email queue. Only Buy and Receipt are numbered." style={{maxWidth: 496}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-2.svg2')}}></div>

### Editing messages

Index messages within their frame or branch, starting at zero.
`result.accepted.(Bank -> Shop)[0].style.stroke: teal` styles the first
matching message in [Accepted](#options-and-branched-groups).

Use `(** -> App)[*].style.stroke-dash: 3` to include replies from nested spans.

### Reusing a frame

`attempt.d2`

```d2-incomplete
shape: edge-group
Client -> API: Upload
API.log: Save attempt {shape: page}
API -> Client: Timeout {style.stroke-dash: 3}
```

`main.d2`

```d2-incomplete
layout: sequence
First: @attempt
Client -> API: Check status
Second: @attempt
Second.(API -> Client)[0].label: Stored
Second.API.log.label: Save retry
```

[Imported frames](./imports.md) share actors. Each copy has its own messages,
notes and events.

### Visibility

`API.style.opacity: 0` hides the actor and lifeline but keeps the lane.
`API: suspend` removes the lane and its messages. `API: unsuspend` restores them.

### Migrating a sequence

Replace `shape: sequence-diagram` with `layout: sequence`. Move
`shape.numbered` and `shape.mirrored` to `layout.numbered` and
`layout.mirrored`. Keep frame options on `shape: edge-group`.

The older spelling `shape: sequence_diagram` (with an underscore) still
uses the original sequence rules. Check actor order, groups and notes
when you switch to `layout: sequence`.

## Exports

- `--title` names an SVG. D2 can describe short sequences automatically.
  Set `--description` to supply your own.
- Pin a tooltip with `tooltip.near` to display it beside its owner.
  Pinned tooltips don't get a footnote in [static exports](./exports.md).
- In JSON, `sequenceNumber` is the global step. Use `sequenceNumberText`
  for branch numbers and `wrappedLabel` for wrapped captions when present.

### ASCII

Use `d2 --ascii-mode standard in.d2 out.txt` for plain ASCII.
Message numbers appear inline.

<div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 21rem), 1fr))", gap: "1rem"}}>
<div>

[Lost messages](#lost-messages)

```ascii
 +-------+         +-------+
 |Client |         |Server |
 +-------+         +-------+
     | 1. Place order  |
     |---------------->|
     |                 |
     |         2. 201  |
     |        X--------|
     |                 |
  Timeout              |
.....|.....            |
     |    3. Retry     |
     |---------------->|
     |                 |
     |4. Already saved |
     |<----------------|
     |                 |
```

</div>
<div>

[Crossed messages](#slanted-messages)

```ascii
+------+                 +------+
|Buyer |                 |Store |
+------+                 +------+
     |       1. Order       |
     |--------------------->|
     |                      |
     |     2. Shipped       |
     |  +-------------------|
     |  |                   |
     |-------------------+  |
     |  |                |  |
     |<-+                |  |
     |                   |  |
     |                   +->|
     |      3. Cancel       |
     |                      |
     |     4. Too late      |
     |<---------------------|
```

</div>
</div>

`d2 in.d2 out.txt` uses [Unicode](./exports.md#ascii) by default.

[Branched groups](#options-and-branched-groups)

```ascii
 ┌─────┐         ┌─────┐      ┌──────┐
 │Shop │         │Bank │      │Buyer │
 └─────┘         └─────┘      └──────┘
     │    1. Pay     │            │
     │──────────────▶│            │
     │               │            │
┌────────────────Payment───────────────┐
│    │               │            │    │
│    │ [Accepted]    │            │    │
│    │  2a. Charge   │            │    │
│    │◀──────────────│            │    │
│    │               │            │    │
│    │        3a. Receipt         │    │
│    │───────────────────────────▶│    │
│    │               │            │    │
│- - - - - - - - - - - - - - - - -│- - │
│    │ [Declined]    │            │    │
│    │  2b. Decline  │            │    │
│    │◀──────────────│            │    │
│    │               │            │    │
│    │   3b. Try another card     │    │
│    │───────────────────────────▶│    │
└──────────────────────────────────────┘
     │               │            │
     │ 4. Disconnect │            │
     │──────────────▶│            │
```

## Glossary

| Term | Meaning |
| --- | --- |
| Actor | Participant |
| Lifeline | Vertical line below an actor |
| Span | Activation bar |
| Frame | Message group |
| Guard | Branch condition |
