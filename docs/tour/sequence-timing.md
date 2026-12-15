import CodeBlock from '@theme/CodeBlock';
import Crossed from '@site/static/d2/sequence-diagrams-crossing.d2';
import Race from '@site/static/d2/sequence-diagrams-race.d2';
import Parts from '@site/static/d2/sequence-diagrams-overtake.d2';
import Wait from '@site/static/d2/sequence-diagrams-wait.d2';
import Timeout from '@site/static/d2/sequence-diagrams-timeout.d2';
import Lost from '@site/static/d2/sequence-diagrams-lost.d2';
import Worker from '@site/static/d2/sequence-diagrams-worker.d2';

# Timing and lifetimes

A customer cancels an order just as the store ships it. Did the store
see the cancellation in time? A horizontal arrow hides the time a
message spends traveling. A slanted arrow makes the race visible.

:::info[Version support]
These examples use [changes since D2 v0.11.0](./sequence-diagrams.md#changes-since-v0110).
Use a [build from master](https://github.com/d2lang/d2/tree/master) to render them.
:::

## Sending and receiving

<CodeBlock className="language-d2" hidePlaygroundLink>{Crossed}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Store sends Shipped first. Buyer sends Cancel before receiving Shipped. The two arrows cross and Store replies Too late." style={{maxWidth: 313}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-crossing.svg2')}}></div>

Read each arrow from tail to tip. Store sends **Shipped** at the tail.
Buyer receives it 120 pixels lower, at the tip. The gap of `-80` puts
**Cancel** 80 pixels above that tip. Buyer has already sent the
cancellation by the time the shipping confirmation arrives.

| Setting on a message | Effect |
| --- | --- |
| `height: 120` | The receiver gets the message 120 pixels below the send point. |
| `vertical-gap: 30` | The next item starts 30 pixels after receipt. |
| `vertical-gap: 0` | The next item starts at receipt. |
| `vertical-gap: -80` | The next item starts 80 pixels before receipt. |
| Omit `vertical-gap` | The next item waits for outstanding deliveries and uses the diagram's spacing. |

These are distances on the page. A label like **2 seconds** doesn't
set a duration. Use a nonnegative integer for `height` on a one-way
message between different actors. A positive height puts the
arrowhead lower, even on `Buyer <- Store`. Zero or omitted height gives a
horizontal arrow.
Self-calls, `--` and `<->` keep their own geometry.

Only a positive-height, one-way message between different actors can
have a negative gap. The smallest gap is the negative of its height.
For example, `height: 120; vertical-gap: -120` starts both sends together
when their routes allow it. Keep overlapping work in the same frame and
branch. For two messages crossing in opposite directions, use the same
two endpoints, positive heights, different send times and different
arrival times.

## Simultaneous sends and immediate replies

Put Origin and CDN on opposite sides of App. With `vertical-gap: 0`
after the first **Fetch**, App can send both requests on one row.

<CodeBlock className="language-d2" hidePlaygroundLink>{Race}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="App fetches from Origin and CDN at once. The cached copy arrives first. App immediately acknowledges it while the origin response is still in flight." style={{maxWidth: 394}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-race.svg2')}}></div>

Step 3 travels 160 pixels. Step 4 starts 100 pixels before step 3
arrives and travels only 40 pixels. That gives App a 60-pixel lead
to acknowledge the cached copy. Step 5 leaves from the tip of step 4.
The gap after step 5 is implicit, so the final acknowledgement waits
for the data from Origin.

- Horizontal arrows can meet at an actor if they use different segments.
  They can't cover the same wire. A reply can immediately turn back
  after a slanted request. It can be horizontal or slanted.
- Chain zero gaps to put more items on a row. A note, event, local wait
  or repeated header needs a free lane. A chain like `A -> B -> C` on
  its own still advances through the timeline.
- To frame parallel work, put it in an ordinary `edge-group`. Its title is
  free text. Opening or closing the frame starts a new row. Put the next
  shared action below the frame.

## Pipelining and out-of-order delivery

A client can send several parts of an upload before the first reaches
storage. To draw a pipeline, use the same two endpoints for each part,
including activation names. Keep send times and arrival times distinct.

<CodeBlock className="language-d2" hidePlaygroundLink>{Parts}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="Part A leaves first. Part B crosses it, arrives first, and Store replies only after both parts arrive." style={{maxWidth: 334}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-overtake.svg2')}}></div>

Count from the start of Part A. Part B leaves at `160 - 100 = 60` and
arrives at `60 + 40 = 100`. Part A arrives at 160. The numbers on the
arrows still follow send order.

Try giving Part B the same height as Part A to keep delivery in order.
Remove Part B's `height` for instant delivery. If the two arrowheads
touch, move the arrivals farther apart.

## Waits

Use `App -- Service: Next morning` for a dotted separator across two
lifelines. Use `App -- App` to pause just App. Here the service keeps
working while the app waits.

<CodeBlock className="language-d2" hidePlaygroundLink>{Wait}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A local wait on App shares a row with the Build report self-call. The wait takes no step number." style={{maxWidth: 433}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-wait.svg2')}}></div>

To pause just one concurrent operation, use `API.pay -- API.pay: Wait 2s`.
The caption is optional. Even an unlabeled or restyled wait leaves
the step counter alone. A dashed `->` is still a message.

The default wait uses a centered, bold 16-pixel caption and a 1-pixel
line with `style.stroke-dash: 2`. Add an icon, pin the caption with
`label.near` or override these defaults with a class or glob. To restore
the old solid line for waits between actors, add this rule to the sequence.

```d2-incomplete
(* -- *)[*]: {
  label.near: outside-top-center
  style: {stroke-dash: 0; stroke-width: 1.5; font-size: 18; bold: false}
}
```

## Timeouts and events

A timeout can happen while a reply is traveling. Here the client gives
up halfway through the trip. The result still arrives.

<CodeBlock className="language-d2" hidePlaygroundLink>{Timeout}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The timeout diamond on Client appears halfway down the Result arrow. Client discards the late result after delivery." style={{maxWidth: 356}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-timeout.svg2')}}></div>

The first line about `Client.limit` only styles the event. The declaration
with `shape: diamond` sets its position. You can also set the shape
first with `Client.limit.shape: diamond` and add the caption later.
Links, tooltips, dimensions and label placement can be set in advance
for events, notes and repeated headers.

A second declaration of the same event ID changes the original event,
even in a different branch. Use distinct IDs for distinct events.
To edit a caption deliberately, set `Client.limit.label: Expired`.
`d2 validate` warns about conflicting captions or shapes and repeated
labeled pages across branches.

You can run a self-call during delivery, too. Allow room for the whole
loop, including its caption and both endpoint labels.

## Lost messages

For a reply that never arrives, put a cross on the receiving end and
set `width` to the distance from the sender. Both actors stay alive.

<CodeBlock className="language-d2" hidePlaygroundLink>{Lost}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="The 201 response stops short of Client. Client times out, retries and learns that Server already saved the order." style={{maxWidth: 275}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-lost.svg2')}}></div>

- For `Server -> Client` use `target-arrowhead.shape: cross`.
  For `Client <- Server` use `source-arrowhead.shape: cross`.
- The distance is horizontal, even on a slant. Without `width` the
  cross lands on the receiver. Only a one-way message between different
  actors can stop in transit.
- D2 warns and adjusts the distance if the caption needs more room or
  the cross would land on a lifeline. A second arrow can use the free
  space beyond a cross on the same row. Render the diagram to check
  the fit. Validation alone doesn't measure wires and labels.

## Actor lifetimes

Send a message to `Worker.create` to draw the worker's header when it
receives the message. Send one to `Worker.delete` to end its lifeline
with a cross. The worker can use ordinary activations in between.

<CodeBlock className="language-d2" hidePlaygroundLink>{Worker}</CodeBlock>

<div className="embedSVG overflow" role="img" aria-label="A new source starts a worker, runs a scan and retires it. No worker exists in the Blank field branch." style={{maxWidth: 453}} dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/sequence-diagrams-worker.svg2')}}></div>

An actor has one lifetime. Outside alternatives, either boundary is
optional. An actor without a creation message starts at the top.
Without a deletion message it continues to the bottom. Checkpoints
and mirrored headers repeat only actors alive at that point.

- To use a worker on **one path**, put both boundaries in the same
  innermost branch. An ordinary frame can sit between them.
- To **share a worker**, create it before the decision and retire it
  after the decision.
- For **self-deletion**, `Worker -> Worker.delete: Idle timeout` ends the
  lifeline on the return leg. All incoming messages must arrive by
  then. D2 checks the loop height during layout. A sender can retire
  while its final outgoing message is still traveling.
- For a **lost stop request**, send to `Worker` with a cross and a width.
  If you use `Worker.delete` instead, D2 performs the deletion and
  warns that it ignored the width.

Only the lowercase, unquoted names `create` and `delete` directly under
an actor have this meaning, and only as implicit receivers of one-way
messages. `Worker.create <- Queue` works too. To keep a normal activation,
quote the name, as in `Worker."create"`. An explicitly declared span, a
span used to send a reply or one nested in another span also stays an
activation.
