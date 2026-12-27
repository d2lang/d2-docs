---
description: "Add single-line and block comments to D2 source so you can explain a diagram without changing its output."
---

# Comments

D2 has line comments and block comments.

## Line comments

Use `#` to start a comment on its own line.

```d2
# Comments start with a hash character and continue until the next newline or EOF.
x -> y
```

You can also add a comment after an entry.

```d2
x -> y # I am at the end
```

Immediately after a colon and optional spaces, a hash attached to text
starts a value such as `#42` or a hex color. In an unquoted `link`, a
hash attached to an HTTP or HTTPS URL starts a fragment. Put a space
before a trailing comment.

```d2
ticket: #42
ticket.style.fill: #84caff # blue
ticket.link: https://example.org/guide#setup # open the Setup section
service: "C# API"
```

## Block comments

At the start of an entry, three double quotes open a block comment.
The next three double quotes close it. After a diagram entry, start a
new line or add a semicolon before the comment.

```d2
x -> y

"""
This is a
block comment
"""

y -> z
```
