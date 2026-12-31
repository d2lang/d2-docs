---
description: Explore D2 syntax one rule at a time, with diagrams, examples, and the complete EBNF.
hide_table_of_contents: true
---

import RuleAtlas from '@site/src/components/Grammar/RuleAtlas';
import FullGrammar from '@site/src/components/Grammar/FullGrammar';

# Grammar

This grammar describes D2 1.0. If you use v0.12.2, check the
[differences in arrows and wildcards](./migrating-to-1-0.md#arrows-and-wildcards).

Pick a rule to see its syntax. Click a rule inside a diagram to follow it.
The [full grammar](#full-grammar) includes the matching rules for characters
that have more than one meaning.

<span id="railroad-diagrams" />

<RuleAtlas />

## Full grammar

In Extended Backus–Naur Form (EBNF), `|` means *or*, `[ ]` means *optional*
and `{ }` means *zero or more*. Start at `File`.

Read the comments with the rules. They explain how D2 chooses between
overlapping forms. For example, `[canary]` names one shape, while `[canary;]`
is an array. In `a -> b`, the arrow ends the first key. In `a: x -> y`, the
arrow is part of the label.

The productions alone can match text that D2 rejects. For example,
`a ->` can match a bare key in the EBNF. D2 reads `->` as an arrow and
reports a missing destination. D2 also checks that a block string closes
with the same fence it opened with.

Use `d2 validate diagram.d2` to check a file, including references and values.

<FullGrammar />
