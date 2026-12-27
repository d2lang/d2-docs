---
description: "Write labels and keys with spaces, quotes and special characters. See how D2 handles quoted strings and indentation."
pagination_next: tour/vars
---
import CodeBlock from '@theme/CodeBlock';
import Strings2 from '@site/static/d2/strings-2.d2';

# Strings

## Unquoted strings

Most keys and labels can be written without quotes. D2 trims leading and
trailing whitespace and keeps spaces inside a name.

```d2
   Office Bulb   :     Philips
            Switch   ->   Office Bulb
```

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/strings-1.svg?inline')}}></div>

A character can mean different things in a key and a value. For example,
`api.east` names a shape inside `api`. Both `"api.east"` and `api\.east`
name one shape with a literal dot. After the colon in `name: api.east`,
the dot is already literal.

Quote a key that contains an arrow or a comparison. In a label, those
characters are ordinary text.

```d2
"request -> response": latency < 100ms
```

## Quoted strings

Single and double quotes both protect punctuation and preserve spaces.

<CodeBlock className="language-d2">
    {Strings2}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/strings-2.svg?inline')}}></div>

Double quotes allow escapes such as `\n` and `\"`, and
[variable substitutions](./vars.md). Single quotes keep dollar signs
and backslashes literal, except for a backslash followed by a line break.
Double an apostrophe inside single quotes.

```d2
vars: {name: Ada}
greeting: "Hello, ${name}"
example: 'Ada''s variable is ${name}'
```

## Autoformat

If your block string's indent is not sufficient, the autoformatter will correct it.

```d2
parent: {
example_code: |go
  package fs

  type FS interface {
    Open(name string) (File, error)
  }

  type File interface {
    Stat() (FileInfo, error)
    Read([]byte) (int, error)
    Close() error
  }

  var (
    ErrInvalid    = errInvalid()    // "invalid argument"
    ErrPermission = errPermission() // "permission denied"
    ErrExist      = errExist()      // "file already exists"
    ErrNotExist   = errNotExist()   // "file does not exist"
    ErrClosed     = errClosed()     // "file already closed"
  )
|
}
```

Will become:

```d2
parent: {
  example_code: |go
    package fs

    type FS interface {
      Open(name string) (File, error)
    }

    type File interface {
      Stat() (FileInfo, error)
      Read([]byte) (int, error)
      Close() error
    }

    var (
      ErrInvalid    = errInvalid()    // "invalid argument"
      ErrPermission = errPermission() // "permission denied"
      ErrExist      = errExist()      // "file already exists"
      ErrNotExist   = errNotExist()   // "file does not exist"
      ErrClosed     = errClosed()     // "file already closed"
    )
  |
}
```

Autoformat will check if there are any nonempty lines with insufficient indent. If so, all
lines will be prepended with the correct amount of indent (while respecting existing
common indent). This way you don't have to fuss with your editor to get the indent right.
Just paste any code on the first column after starting a block string and autoformat will
correct it for you.

You can use tabs to indent block strings after indenting to the base block string indent
with two spaces. Any tabs in the base block string indent will be automatically converted
to two spaces.

