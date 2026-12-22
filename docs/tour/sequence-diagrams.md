---
description: "Create a D2 sequence diagram with actors, messages, branches and notes. Control timing, parallel messages and spacing."
---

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

`layout: sequence` defines a sequence diagram. Here's a big complex example demonstrating all the features.

<a href="/img/sequence-diagrams/orion-tickets.svg" aria-label="Open the full-size ticket checkout diagram">
  <img src="/img/sequence-diagrams/orion-tickets.svg" width="824" height="1596" style={{display: "block", width: "100%", maxWidth: 824, height: "auto", margin: "0 auto", cursor: "zoom-in"}} alt="Maya’s app reserves a seat. After a lost reply, the box office checks the payment status and either issues the ticket or frees the seat." />
</a>

<details>
<summary>View D2 source</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{OrionTickets}</CodeBlock>

</details>

## Basics

In a sequence diagram, shapes are called **actors** and connections are **messages**.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payment}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends step 1, Authorize $40. After two seconds Bank replies with step 2, Approved." style={{maxWidth: 249}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-1.svg?inline')}}></div>

Actors appear from left to right in the order you first use them.
To put `Bank` on the left, declare it before the first message.

Messages appear from top to bottom in the order you write them.
Use `--` for a wait and `style.stroke-dash` for a dashed reply.

## Spans

To show when an actor is busy, connect to a child of the actor,
e.g. `API.read`. This creates a **span**, also called an activation.

<CodeBlock className="language-d2" hidePlaygroundLink>{Concurrent}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Mobile starts Save while Read is still running. Two bars share the API lane and each returns to its own caller." style={{maxWidth: 452}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-3.svg?inline')}}></div>

Give concurrent calls different keys. You can also nest spans, e.g. `API.read.lookup`.

### Self-messages

An actor can call itself or one of its spans. You can even label the
input and output separately with [arrowheads](./connections.md#arrowheads).

<CodeBlock className="language-d2">{Audit}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop sends an ID to its own audit operation. The return reaches the audit bar, which sends Authorize to Bank." style={{maxWidth: 292}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-self.svg?inline')}}></div>

## Groups

- `shape: actor-group` groups related actors. Reference them by their full path, e.g. `Shop.Orders`.
- `shape: edge-group` draws a frame around a series of messages. You can reference the same actors inside and outside the frame.

<CodeBlock className="language-d2">{Seats}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Orders and Stock belong to Shop. The Reserve seats frame contains their two messages. App sits outside both groups." style={{maxWidth: 436}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-scope.svg?inline')}}></div>

### Branches {#options-and-branched-groups}

What if the payment gets declined? Set `branched: true` on the frame
and put each outcome in its own container.

<CodeBlock className="language-d2" hidePlaygroundLink>{Outcome}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Shop asks Bank to pay at step 1. Buyer gets a receipt at 3a or a request to try another card at 3b. Both paths resume at step 4." style={{maxWidth: 375}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-group.svg?inline')}}></div>

Use `numbered: true` on the frame to number the alternatives `2a`, `2b`, etc.
D2 resumes numbering after the longest branch.

### Actor lifetimes

By default, actors exist for the entire sequence. To start a worker
partway through, send a message to `Worker.create`. Send one to
`Worker.delete` to end its lifeline.

<CodeBlock className="language-d2" hidePlaygroundLink>{Worker}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A new source starts a worker, runs a scan and retires it. No worker exists in the Blank field branch." style={{maxWidth: 453}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-worker.svg?inline')}}></div>

If the worker only exists in one branch, create and delete it in that branch.

## Notes

Add a child with `shape: page` to an actor or span. To extend the note
across adjacent actors, repeat its key on each one, leaving the label blank
after the first.

<CodeBlock className="language-d2" hidePlaygroundLink>{Expiry}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="One expiry note spans Shop and Bank between the hold and the reply to App." style={{maxWidth: 415}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-note.svg?inline')}}></div>

To attach a note to a message, use an [annotation](./annotations.md).

## Message timing

### Waits

`Shop -- Bank` puts a wait between two actors. To show just one actor
waiting, connect it to itself, e.g. `App -- App: Retry in 5s`.

<CodeBlock className="language-d2" hidePlaygroundLink>{Wait}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A local wait on App shares a row with the Build report self-call. The wait takes no step number." style={{maxWidth: 433}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-wait.svg?inline')}}></div>

### Slanted messages

What if a customer cancels an order while it's being shipped?

Give a one-way message a `height` to show how long it's in transit, in pixels.
To send another message before it arrives, set a negative `vertical-gap`.

<CodeBlock className="language-d2" hidePlaygroundLink>{Crossed}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Store sends Shipped first. Buyer sends Cancel before receiving Shipped. The two arrows cross and Store replies Too late." style={{maxWidth: 313}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-crossing.svg?inline')}}></div>

`vertical-gap` is measured from when the message **arrives**.

| `vertical-gap` | When the next action starts |
| --- | --- |
| Omitted | Once all messages have arrived |
| Positive | That many pixels after arrival |
| `0` | On arrival |
| Negative | Before arrival, up to the height of the message |

### Parallel messages

Set `vertical-gap: 0` on a horizontal message to send the next one
at the same time. For a slanted message, use the negative of its height,
e.g. `height: 80` and `vertical-gap: -80`.

<CodeBlock className="language-d2" hidePlaygroundLink>{Race}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App fetches from Origin and CDN at once. The cached copy arrives first. App immediately acknowledges it while the origin response is still in flight." style={{maxWidth: 394}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-race.svg?inline')}}></div>

### Out-of-order delivery

To have the second message arrive first, make its `height` smaller
than the time left on the first message. Keep both messages in the
same frame and branch. D2 numbers them in send order.

<CodeBlock className="language-d2" hidePlaygroundLink>{Parts}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Part A leaves first. Part B crosses it, arrives first, and Store replies only after both parts arrive." style={{maxWidth: 334}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-overtake.svg?inline')}}></div>

### Events

To mark an event like a timeout, add a shape to the actor's
[lifeline](#lifelines). Declare it at the point in the sequence where it happens.

<CodeBlock className="language-d2" hidePlaygroundLink>{Timeout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The timeout diamond on Client appears halfway down the Result arrow. Client discards the late result after delivery." style={{maxWidth: 356}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-timeout.svg?inline')}}></div>

### Lost messages

Use `target-arrowhead.shape: cross` to mark a message as lost. Set
`width` to the distance it travels before it disappears.

<CodeBlock className="language-d2" hidePlaygroundLink>{Lost}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The 201 response stops short of Client. Client times out, retries and learns that Server already saved the order." style={{maxWidth: 275}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lost.svg?inline')}}></div>

For a reverse arrow (`Client <- Server`), use `source-arrowhead.shape: cross`.

## Customization

### Numbering

D2 numbers messages by default and skips waits. To turn numbering off,
use `layout: sequence {numbered: false}`.

<div className="embedSVG overflow" role="img" aria-label="In paired mode the reply has an outline. Filled uses two solid markers, tinted uses lighter markers, and inline puts the number in the text." style={{maxWidth: 508}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-numbers.svg?inline')}}></div>

<details>
<summary>View D2 source</summary>

<CodeBlock className="language-d2" hidePlaygroundLink>{Numbering}</CodeBlock>

</details>

| `layout.numbered` | Style |
| --- | --- |
| `paired` (default) or `true` | Filled for calls, outlined for dashed replies |
| `filled` | Solid |
| `tinted` | Tinted background |
| `inline` | Part of the message label |
| `false` | No numbers |

### Lifelines

The vertical line under an actor is its **lifeline**. It inherits the
actor's `style.stroke` and `style.stroke-dash`.

For long sequences, you can repeat the actors so you don't have to scroll
back up to see who's who.

<CodeBlock className="language-d2">{Headers}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Buyer and Shop repeat after the hold and at the bottom. Shop has a solid teal lifeline." style={{maxWidth: 254}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lifeline.svg?inline')}}></div>

| To repeat | Use |
| --- | --- |
| All active actors at the bottom | `layout.mirrored: true` |
| All active actors partway through | `shape: sequence-diagram-checkpoint` |
| Just one actor | `Buyer.again: {shape: actor}` |

### Message labels

You can use Markdown, code, LaTeX and icons in messages.
For example, you can include the actual request and response bodies.

<CodeBlock className="language-d2" hidePlaygroundLink>{Payload}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App posts an order for two units of TEA-42 to /orders. API replies with a JSON status of created." style={{maxWidth: 462}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-4.svg?inline')}}></div>

### Spacing

Use `layout: sequence {gap: 48}` to set the spacing in pixels.
To adjust just one axis, use `layout.horizontal-gap` between actors
or `layout.vertical-gap` between messages.

### Fit a column

To fit a sequence into a document, give D2 a target width in pixels.

```sh
d2 --sequence-width 640 orders.d2 orders.svg
```

D2 wraps message labels and notes to fit, including the diagram's padding.
If it needs more room, it warns you and keeps the wider diagram.

For a diagram with [multiple boards](./composition.md), select one
with `--target`. In [D2.js](./d2js.md), use `sequenceWidth`.

## Composition

### Inside a container

You can use `layout: sequence` on a [container](./containers.md) and
connect to its actors from outside.

<CodeBlock className="language-d2">{Checkout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The Shop participant in Checkout connects to an external email queue. Only Buy and Receipt are numbered." style={{maxWidth: 496}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-2.svg?inline')}}></div>

### Editing messages

To [reference a message](./connections.md#referencing-connections), include
the frame and branch in the path. For example, to color the first reply in
the [Accepted branch](#options-and-branched-groups), use
`result.accepted.(Bank -> Shop)[0].style.stroke: teal`.

### Reusing a frame

If the same exchange happens several times, put it in a file and
[import](./imports.md) it as many times as you like. The copies share
actors. You can customize each copy independently.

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

## Exports

To [include a sequence in a code comment](./exports.md#ascii), run
`d2 in.d2 out.txt`. Add `--ascii-mode standard` for plain ASCII.

<details>
<summary>Lost message in ASCII</summary>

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

</details>
