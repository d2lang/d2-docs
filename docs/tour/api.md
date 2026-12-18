---
pagination_next: tour/man
---

# D2 Oracle

Use [`d2oracle`](https://github.com/d2lang/d2/tree/master/d2oracle) to edit
D2 source from Go. Start with a compiled graph, make your edits, then call
`d2format.Format(g.AST)` to get the updated source.

This program adds a [branch](./connecting-to-connections.md) to the
connection entering a [port](./ports.md) and colors just the branch.

```go
package main

import (
	"fmt"
	"log"
	"strings"

	"github.com/d2lang/d2/d2compiler"
	"github.com/d2lang/d2/d2format"
	"github.com/d2lang/d2/d2oracle"
)

func main() {
	const source = `Payments.charge.shape: port
Checkout -> Payments.charge`

	g, _, err := d2compiler.Compile("main.d2", strings.NewReader(source), nil)
	if err != nil {
		log.Fatal(err)
	}

	g, branch, err := d2oracle.Create(g, nil, "(Checkout -> Payments.charge)[0] -> Audit")
	if err != nil {
		log.Fatal(err)
	}

	color := "teal"
	g, err = d2oracle.Set(g, nil, branch+".style.stroke", nil, &color)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Print(d2format.Format(g.AST))
}
```

The resulting D2 is

```d2
Payments.charge.shape: port
Checkout -> Payments.charge
(Checkout -> Payments.charge)[0] -> Audit: {style.stroke: teal}
```

Each edit can modify the original syntax tree. If you need a snapshot for
undo, save the source before editing. Check the error and use the returned
graph for the next call. The shorter examples below assume you already
have a graph `g` and show individual calls.

## Create

```go
func Create(g *d2graph.Graph, boardPath []string, key string) (*d2graph.Graph, string, error)
```

Pass `nil` for `boardPath` to edit the root. For a
[layer](./layers.md) named `checkout`, use `[]string{"checkout"}`.
The same convention applies to the other editing functions.

`Create` returns the new graph and the actual ID it assigned. It creates
missing containers and endpoints along the way. For example, creating
`a.b.c -> x.y.z` in an empty diagram adds six shapes and one connection.

If a shape ID is taken, D2 adds a counter. Starting with an empty graph,

```go
g, first, err := d2oracle.Create(g, nil, "a")  // first is "a"
g, second, err := d2oracle.Create(g, nil, "a") // second is "a 2"
```

Parallel connections get a zero-based index after the closing parenthesis.

```go
g, first, err := d2oracle.Create(g, nil, "a -> b")  // first is "(a -> b)[0]"
g, second, err := d2oracle.Create(g, nil, "a -> b") // second is "(a -> b)[1]"
```

A connection used as an endpoint must already exist. In the first
example, `branch` is `((Checkout -> Payments.charge)[0] -> Audit)[0]`.
Using the returned ID lets you edit that exact branch.

## Set

```go
func Set(g *d2graph.Graph, boardPath []string, key string, tag, value *string) (*d2graph.Graph, error)
```

Pass a pointer to the new value. Use a shape ID to set its label or a
dotted key to set a property. To label the second of two parallel
connections, include its index.

```go
color := "blue"
g, err := d2oracle.Set(g, nil, "a.style.fill", nil, &color)
label := "Retry"
g, err = d2oracle.Set(g, nil, "(a -> b)[1].label", nil, &label)
```

Set `tag` to the language of a block string. For example, use `"md"` for
Markdown. To reorder cells in a [grid map](./grid-diagrams.md), use an
empty string as the tag so D2 keeps the map as an untagged block.

```go
// Starting with rack: {layout: grid {map: | api db |}}
tag, cells := "", "db api"
g, err := d2oracle.Set(g, nil, "rack.layout.map", &tag, &cells)
```

For a map written directly on the grid, `d2oracle.Rename` updates every
occurrence of a cell, including spans. `d2oracle.Delete` replaces each
occurrence with `_` so other cells stay in place. Deleting the last cell
clears the map. Both calls return an error if they can't safely edit the
map in place, for example when a variable supplies the map.

## Delete

```go
func Delete(g *d2graph.Graph, boardPath []string, key string) (*d2graph.Graph, error)
```

Pass a property key to remove a setting, or a shape ID to remove the
shape and its children. To delete a connection, include its index.

```go
g, err := d2oracle.Delete(g, nil, "a.style.fill")
g, err = d2oracle.Delete(g, nil, "(a -> b)[0]")
```

D2 rejects edits that would leave a branch pointing to a missing or
different connection. Delete the branch first if you also want to remove
the connection it references.

## Rename

```go
func Rename(g *d2graph.Graph, boardPath []string, key, newName string) (*d2graph.Graph, string, error)
```

Pass the full ID and the new local name. D2 returns the name it assigned
after resolving any collision. Renaming a [cycle](./cycle-diagrams.md)
hub also updates its references, including `layout.center`.

```go
// Starting with ring: {layout: cycle {center: hub}; hub -> A; hub -> B}
g, name, err := d2oracle.Rename(g, nil, "ring.hub", "router")
// name is "router" and ring.layout.center now names router.
```

Use [Set](#set) to change the displayed label while keeping the ID.

## Move

```go
func Move(g *d2graph.Graph, boardPath []string, key, newKey string, includeDescendants bool) (*d2graph.Graph, error)
```

Pass the full old and new IDs. Set `includeDescendants` to `true` to bring
a container's children with it. When moving a container to another scope,
`false` leaves its ordinary children in the original parent. Ports move
with their owner either way.

```go
// Move x and its children into y.
g, err := d2oracle.Move(g, nil, "x", "y.x", true)
```

## ID Deltas

If you keep a selection or other state keyed by ID, compute the ID changes
**before** editing. Moving a container can change the IDs of descendants
and connections.

For example, start with

```d2
x
y
x -> z
```

Call `d2oracle.MoveIDDeltas(g, "x", "y.x", true)` to get the following
map of old IDs to new IDs.

```json
{
  "(x -> z)[0]": "(y.x -> z)[0]",
  "x": "y.x"
}
```

`MoveIDDeltas` takes the graph to inspect directly. It omits the
`boardPath` argument of `Move`. The other helpers, `DeleteIDDeltas`,
`RenameIDDeltas` and `ReconnectEdgeIDDeltas`, take the same arguments
as their corresponding edits. Each returns `(map[string]string, error)`.
