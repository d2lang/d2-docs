---
description: "Edit D2 source from Go with d2oracle. Create, rename, move and delete shapes and track changes to their IDs."
pagination_next: tour/man
---

# D2 Oracle

[`d2oracle`](https://github.com/d2lang/d2/tree/master/d2oracle) lets you edit D2 source from Go.

Say you want to [branch off a connection](./connecting-to-connections.md)
going into a [port](./ports.md). Compile the source, make your edits and
call `d2format.Format(g.AST)` to get the D2 back.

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

```d2
Payments.charge.shape: port
Checkout -> Payments.charge
(Checkout -> Payments.charge)[0] -> Audit: {style.stroke: teal}
```

Use the graph returned by each call for your next edit. If you need undo,
save the source first. Edits can change the original syntax tree.

Pass `nil` for `boardPath` to edit the root. For a [layer](./layers.md)
named `checkout`, pass `[]string{"checkout"}`.

## Create

```go
func Create(g *d2graph.Graph, boardPath []string, key string) (*d2graph.Graph, string, error)
```

`Create` returns the ID it assigned. Use that ID for subsequent edits,
especially when you have [repeated connections](./connections.md#repeated-connections).

```go
g, id, err := d2oracle.Create(g, nil, "Audit")
fmt.Println(id) // Audit 2
g, retry, err := d2oracle.Create(g, nil, "Checkout -> Payments.charge")
fmt.Println(retry) // (Checkout -> Payments.charge)[1]
```

D2 creates missing shapes and containers for you. If you connect to
another connection, that connection must already exist.

## Set

```go
func Set(g *d2graph.Graph, boardPath []string, key string, tag, value *string) (*d2graph.Graph, error)
```

Pass the ID to set a label. Append a property to change just that property.

```go
label := "Retry"
g, err = d2oracle.Set(g, nil, retry, nil, &label)
blue := "blue"
g, err = d2oracle.Set(g, nil, retry+".style.stroke", nil, &blue)
```

For block strings, set `tag` to the language, e.g. `"md"` for Markdown.
Use an empty tag for an untagged block like a [grid map](./grid-diagrams.md#connections).

```go
// Given rack: {layout: grid {map: | api db |}}
tag, cells := "", "db api"
g, err = d2oracle.Set(g, nil, "rack.layout.map", &tag, &cells)
```

## Delete

```go
func Delete(g *d2graph.Graph, boardPath []string, key string) (*d2graph.Graph, error)
```

You can remove a single property or the whole connection.

```go
g, err = d2oracle.Delete(g, nil, retry+".style.stroke")
g, err = d2oracle.Delete(g, nil, retry)
```

If another connection branches off the one you're deleting, delete the
branch first.

Deleting a container moves its ordinary children up one level. Ports
are deleted with their owner.

## Rename

```go
func Rename(g *d2graph.Graph, boardPath []string, key, newName string) (*d2graph.Graph, string, error)
```

Pass the full ID and the new local name. D2 updates references to the ID
and returns the name it assigned. To change just the label, use [Set](#set).

```go
g, name, err := d2oracle.Rename(g, nil, "Payments.charge", "capture")
fmt.Println(name) // capture
```

Renaming a [cycle](./cycle-diagrams.md) hub updates `layout.center`.
In a [grid map](./grid-diagrams.md#connections), `Rename` updates every occurrence
of a cell. `Delete` replaces them with `_` and clears the map when it's empty.
Both require an editable map written directly on the grid.

## Move

```go
func Move(g *d2graph.Graph, boardPath []string, key, newKey string, includeDescendants bool) (*d2graph.Graph, error)
```

To move `Audit` into `Payments`, give its full ID before and after the move.
The destination container must already exist.

```go
g, err = d2oracle.Move(g, nil, "Audit", "Payments.Audit", true)
```

Set `includeDescendants` to `true` to bring a container's children along.
With `false` they stay in the original parent. Ports always move with their owner.

## ID Deltas

To keep a shape selected in your editor, call `MoveIDDeltas` **before** the
move. It maps old IDs to new IDs, including connections.

```go
deltas, err := d2oracle.MoveIDDeltas(g, "Audit", "Payments.Audit", true)
fmt.Println(deltas["Audit"]) // Payments.Audit
```

For the original diagram, `deltas` contains two entries.

```json
{
  "Audit": "Payments.Audit",
  "((Checkout -> Payments.charge)[0] -> Audit)[0]": "((Checkout -> Payments.charge)[0] -> Payments.Audit)[0]"
}
```

Pass the board's graph directly to `MoveIDDeltas`. `DeleteIDDeltas`,
`RenameIDDeltas` and `ReconnectEdgeIDDeltas` take the same arguments as the
corresponding edits. Each returns `(map[string]string, error)`.
