---
sidebar_label: Overview
---

import CodeBlock from '@theme/CodeBlock';
import Payment from '@site/static/d2/sequence-diagrams-1.d2';
import Seats from '@site/static/d2/sequence-diagrams-scope.d2';
import Checkout from '@site/static/d2/sequence-diagrams-2.d2';
import Concurrent from '@site/static/d2/sequence-diagrams-3.d2';
import Outcome from '@site/static/d2/sequence-diagrams-group.d2';
import Expiry from '@site/static/d2/sequence-diagrams-note.d2';
import Audit from '@site/static/d2/sequence-diagrams-self.d2';
import Headers from '@site/static/d2/sequence-diagrams-lifeline.d2';

# Sequence Diagrams

Set `shape: sequence-diagram` to show who sends each message and when.
Each participant gets a column. Read down the vertical line under its
name, called its **lifeline**, to see what happens to it.

Shop asks Bank to authorize a payment. The dotted line marks a pause.
The dashed arrow brings the answer back. Only the two arrows get numbers.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payment}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends step 1, Authorize $40. After two seconds Bank replies with step 2, Approved." style={{maxWidth: 249}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-1.svg2')}}></div>

:::info[Which version do I need?]
[D2 v0.11.0](https://github.com/d2lang/d2/releases/tag/v0.11.0) already
supports the hyphenated spelling, groups, branches and activations.
These examples use [D2 on master](https://github.com/d2lang/d2/tree/master).
Use a build from that branch to try the changes below. An older Playground
may draw the same source differently or reject newer options.
:::

## Changes since v0.11.0

When upgrading, check three defaults first. Messages now get
[paired numbers](#numbering), undirected connections draw
[dotted waits](./sequence-timing.md#waits) and standalone diagrams have
[24 pixels of padding](./sequence-layout.md#fit-a-column) instead of 100.

| If you want to… | Start here |
| --- | --- |
| Change the new default numbers or number each outcome separately | [Numbering](#numbering) and [branches](#options-and-branched-groups) |
| Draw a wait, an immediate reply, a timeout or a message that never arrives | [Timing and delivery](./sequence-timing.md) |
| Start or stop an actor partway through a conversation | [Actor lifetimes](./sequence-timing.md#actor-lifetimes) |
| Show concurrent work, share a note or put code on an arrow | [Spans](#spans), [notes](#notes) and [rich labels](./sequence-layout.md#rich-message-labels) |
| Change a single copy of an imported frame or hide a participant | [Editing a sequence](#editing-a-sequence) |
| Fit a column, adjust the new margins or describe an SVG | [Layout and exports](./sequence-layout.md) |

## Numbering

Set `shape.numbered` on the diagram, or put the option inside its shape,
as in `shape: sequence-diagram {numbered: inline}`. Each arrow gets a step
in **send order**, even if two leave together or the second arrives first.
A `--` wait always skips the counter.

<div className="embedSVG overflow" role="img" aria-label="In paired mode the reply has an outline. Filled uses two solid markers, tinted uses lighter markers, and inline puts the number in the text." style={{maxWidth: 508}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-numbers.svg2')}}></div>

| Value | What you see |
| --- | --- |
| `paired` (default) or `true` | A filled marker for a request and an outline for a dashed, single-headed reply |
| `filled` | A solid marker on every arrow |
| `tinted` | Digits on a tint of the theme accent, with contrast reversed in dark themes |
| `inline` | A prefix such as `1. Pay` |
| `false` | No numbers |

In v0.11.0, numbering was off by default and `true` meant inline.
To keep the old appearance, choose `false` or `inline` explicitly.

## Rules

### Ordering

D2 gives actors (also called participants) columns from left to right
as it first encounters them. Declare them first to choose a different
order. In the opening example, add `Buyer; Shop; Bank` after the shape.
Buyer now appears on the left even though Shop sends the first message.

Messages and events follow source order. Set [message timing](./sequence-timing.md)
to put actions on the same row or to separate sending from receiving.

### Scoping

Use `shape: actor-group` to group **people or services** and
`shape: edge-group` to frame **part of their conversation**.

<CodeBlock className="language-d2">{Seats}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Orders and Stock belong to Shop. The Reserve seats frame contains their two messages. App sits outside both groups." style={{maxWidth: 436}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-scope.svg2')}}></div>

Use the full path `Shop.Orders` wherever you refer to that service.
The `hold` frame shares the same actors as the surrounding sequence.
A message inside a frame can introduce an actor on first use.

## Features

### Sequence diagrams are D2 objects

Nest a sequence in another diagram to show how it connects to the rest
of a system. Here `checkout.Shop` names the participant inside Checkout.

<CodeBlock className="language-d2">{Checkout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The Shop participant in Checkout connects to an external email queue. Only Buy and Receipt are numbered." style={{maxWidth: 496}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-2.svg2')}}></div>

An outside connection attaches to the original header, even if the
participant has an active span or repeated headers. It can reach another
sequence, too. Only internal messages take up rows and step numbers.

### Spans

Send a message to `API.read` to open an **activation** (also called a
span or activation bar). Reply from `API.read` to show which operation
answered. A message to `API` itself lands on the lifeline.

<CodeBlock className="language-d2" hidePlaygroundLink>{Concurrent}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Mobile starts Save while Read is still running. Two bars share the API lane and each returns to its own caller." style={{maxWidth: 452}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-3.svg2')}}></div>

Overlapping sibling spans sit side by side. Use a deeper path, such as
`API.read.lookup`, for nested work. The span ID stays hidden unless you
give it a caption. D2 moves captions around messages, events and other
bars. Set `API.read.label.near: top-left` to pin the caption inside
the bar and let the bar widen to fit it.

### Groups

Groups can nest. Mark each participant group with `shape: actor-group`
and each message frame with `shape: edge-group`. Keep each frame's
messages and events together. After leaving the frame you can still
[edit a message](#editing-a-sequence) inside it.

### Options and branched groups

Set `branched: true` on an edge group to show alternatives. Each child
map supplies one condition and its actions. D2 draws the conditions in
order with brackets and a dashed divider between paths.

<CodeBlock className="language-d2" hidePlaygroundLink>{Outcome}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="On approval the buyer sees steps 1, 2a, 3a and 4. On decline the middle steps are 2b and 3b." style={{maxWidth: 375}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-group.svg2')}}></div>

Without `numbered: true` on the **frame**, the counter runs straight
through all alternatives. With it, each path starts at the same step
and gets a letter. The next shared step follows the longest path, so a
shorter path can skip a number. Empty paths still take a letter. A nested
numbered decision adds another letter, as in `3a.b`. The **diagram**
controls the marker style and can turn all numbers off.

Plain branch labels such as `Approved` appear as `[Approved]`. Quote an
already bracketed guard to keep a single pair of brackets. Also quote a
frame title containing brackets, as in `retry: "loop [every 5s]"`.

Finish one branch before starting another. Give independent operations
different span IDs. If both paths use `Bank.check` for a complete call
and reply, D2 can warn that the bar crosses alternatives. Declare
`Bank.check` explicitly if you want one continuous bar.

### Notes

A child of an actor can mark a point in time. Give it a shape to say
what belongs there.

| Child | Meaning |
| --- | --- |
| `Shop.work` with no shape | An activation that can send or receive messages |
| `Shop.hold: Reserved {shape: page}` | A note with its own row |
| `Shop.paid: Paid {shape: diamond}` | An event on the lifeline |
| `Shop.again: {shape: actor}` | A repeat of the Shop header |

Actors with `shape: class` or `shape: sql-table` keep their usual member
or column syntax. Give a child an explicit shape to add a timeline item.

To share a note, write the caption once, then repeat the same page ID
on the next actor without a caption.

<CodeBlock className="language-d2" hidePlaygroundLink>{Expiry}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="One expiry note spans Shop and Bank between the hold and the reply to App." style={{maxWidth: 415}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-note.svg2')}}></div>

Add `App.expiry: {shape: page}` immediately after `Bank.expiry` to extend
the note to the left. Each page must be a direct child of an actor next
to either end. Another timeline item, a frame or branch boundary, a
second caption, or a separate icon, annotation, link or tooltip breaks
the run. The last explicit `vertical-gap` applies to the whole note.

For a note beside one active bar, use `Shop.work.memo: Check ID {shape: page}`.
For a comment that should follow an arrow, use a message
[annotation](./annotations.md) such as `App -> Shop: Buy {annotation: Last seat}`.
Annotations leave row spacing intact. D2 can tighten a ring around an
event or note to clear a nearby caption. To choose a side, use
`annotation: Last seat {near: center-left}` or `center-right`.

Messages can connect to actors and
spans. Use the actor as the endpoint for a note, event or repeated header.
[Ports](./ports.md) and [connections to connections](./connecting-to-connections.md)
are unavailable inside a sequence.

### Self-messages

Point an arrow back to the sender or to one of its activations.
`Shop.audit <- Shop` draws the same loop as `Shop -> Shop.audit`.
The lower leg enters the activation.

<CodeBlock className="language-d2">{Audit}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends an ID to its own audit operation. The return reaches the audit bar, which sends Authorize to Bank." style={{maxWidth: 292}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-self.svg2')}}></div>

Label either end with `source-arrowhead` or `target-arrowhead`. The loop
grows to fit. The number, icon and caption go on the upper leg by default.
Use `label.near: outside-bottom-center` to put them below the return.

### Customization

Lifelines inherit the participant's `style.stroke` and `style.stroke-dash`.
A checkpoint repeats the headers in the middle. Set `shape.mirrored: true`
to repeat them at the bottom, too.

<CodeBlock className="language-d2">{Headers}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Buyer and Shop repeat after the hold and at the bottom. Shop has a solid teal lifeline." style={{maxWidth: 254}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lifeline.svg2')}}></div>

A checkpoint occupies all lanes, including actors in groups. It skips
actors that [haven't started or have already stopped](./sequence-timing.md#actor-lifetimes).
Use `Buyer.again: {shape: actor}` to repeat just Buyer. See
[Layout and exports](./sequence-layout.md) for group titles, rich labels,
pinned tooltips and spacing.

## Editing a sequence

### Address a message

A step number is for the reader. To edit a message, use its frame,
endpoints, direction and zero-based index. In the payment decision,
`result.accepted.(Bank -> Shop)[0].style.stroke: teal` changes only
the first matching arrow in Accepted. You can also declare a new message
inside an open branch with `result.accepted.(Bank -> Shop): Charge`.

Indexes are local to their frame or branch and appear in exported IDs.
Removing `[0]` leaves `[1]` in place. A new matching arrow then gets `[2]`.
To style every reply to App across frames, use
`(** -> App)[*].style.stroke-dash: 3`. The recursive [glob](./globs.md)
`**` reaches senders such as `API.work`. A single `*` matches one path
component. Even `**.shape: oval` preserves implicit activation and lifetime
endpoints.

### Reuse a frame

Save this frame as `attempt.d2`.

```d2-incomplete
shape: edge-group
Client -> API: Upload
API.log: Save attempt {shape: page}
API -> Client: Timeout {style.stroke-dash: 3}
```

[Import](./imports.md) the frame twice. Both attempts share the Client and
API lanes. Each copy owns its messages, events and notes. Save this
second file as `main.d2` next to `attempt.d2` and run `d2 main.d2 main.svg`.

```d2-incomplete
shape: sequence-diagram
First: @attempt
Client -> API: Check status
Second: @attempt
Second.(API -> Client)[0].label: Stored
Second.API.log.label: Save retry
```

Only the second reply and page change. If you use a map variable as a
template, put indexed styles inside the template. D2 resolves those
styles before expanding the variable.

### Hide or remove a participant

In a [scenario or step](./composition.md), `API.style.opacity: 0` hides
the header and lifeline but reserves the lane. `API: suspend` removes
the lane and its messages, including those inside branches.
Use `API: unsuspend` to bring it back. Suspending a frame also hides
the messages and notes it declares, including references to outer actors.

Suspending or deleting the sole message to `API.work` removes its implicit
bar. Declare the span separately to keep it. A reply or child event also
keeps it alive. Similarly, declare `Worker` separately to keep its lane if
you remove its only creation message.

If you suspend the first actor of a shared note or remove its page with
`null`, the remaining pages keep the original text, style, icon, link and
tooltip. Override them on the first visible page, or set a property such
as `link: null` there to clear it.

## Migrating an older diagram

`shape: sequence_diagram` still selects the original rules and emits a
deprecation warning. When switching to `shape: sequence-diagram`, mark
each message frame with `shape: edge-group`, each group of participants
with `shape: actor-group` and each note with `shape: page`. Otherwise
D2 can read an old frame as an actor and its children as spans.
Remove explicit span captions if you want the bars to stay unlabeled.

## Glossary

| Term | Meaning |
| --- | --- |
| Actor or participant | A person or system with a lane in the diagram |
| Lifeline | The vertical line showing when the actor exists |
| Span or activation | A bar showing when an operation is active |
| Frame or fragment | A box around related messages and events |
| Guard | The condition in brackets at the start of a branch |
