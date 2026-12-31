export const ruleNotes = {
  File: {
    description: "A D2 file is a map. Write its entries directly at the top level.",
    example: "api.v1: API\ndb\napi.v1 -> db: reads",
  },
  Map: {
    description:
      "Braces enclose a map of child objects, properties, connections, and comments.",
    example: "service: {\n  api\n  db\n  api -> db\n}",
  },
  MapBody: {
    description:
      "Separate entries with a newline or semicolon. A line comment also ends an entry and consumes the rest of that line.",
    example: "api; db; api -> db",
  },
  Array: {
    description:
      "Square brackets hold values in order. A semicolon or newline separates adjacent items.",
    example: "classes: {badge: {shape: oval}; hot: {style.fill: gold}}\napi.class: [badge; hot]",
  },
  Padding: {
    description:
      "Whitespace, comments and extra semicolons can appear before an entry. A block comment can sit directly before a key.",
    example: null,
  },
  Boundary: {
    description: "A newline, semicolon, or line comment separates adjacent entries.",
    example: "api; db # Two entries",
  },
  spaces: {
    description: "Zero or more whitespace characters on the same line.",
    example: null,
  },
  MapEntry: {
    description:
      "A map entry can declare shapes, set a property, describe a connection or spread an import or substitution.",
    example: "api -> db: reads",
  },
  ArrayEntry: {
    description:
      "An array item holds a value. Spread an array with three dots to insert its items here.",
    example: "vars: {keys: [foreign-key; NOT NULL]}\norders: {\n  shape: sql-table\n  invoice_id: int {constraint: [...${keys}; unique]}\n}",
  },
  Filter: {
    description: "An ampersand adds a condition to a glob. Use !& to negate it.",
    example: "api1: preview\napi2: stable\napi*: { &label: pre*; style.fill: blue }",
  },
  ShapeArray: {
    description:
      "Give each shape its own copy of a declaration. An array of shape keys comes first. A path after the array sets a property on each shape.",
    example: "[Apple; Pear]: Fruit\n[Apple; Pear].style.fill: honeydew",
  },
  EntryKey: {
    description:
      "An entry can use a key path, a chain of connections or a grouped connection.",
    example: "api.style.fill: lightblue\nclient -> api -> db\n(api -> db)[0].style.stroke: blue",
  },
  keyPath: {
    description:
      "Dots separate key segments. Quote or escape a dot to keep it in the name.",
    example: 'api.v1."read.me"',
  },
  Assignment: {
    description:
      "A key can take a map directly. A colon introduces a value, and a scalar can have a map of properties on the same line.",
    example: "api: Public API { shape: cloud }",
  },
  Value: {
    description: "A value can be a scalar, a map, an array, or an import.",
    example: "api: Public API",
  },
  Scalar: {
    description:
      "An unquoted scalar can be text, a number, a boolean, null, suspend, or unsuspend. Quotes keep it a string.",
    example: 'enabled: "true"',
  },
  EdgeChain: {
    description:
      "An arrow connects each pair of successive endpoints. Here, both connections share the endpoint api.",
    example: "client -> api -> db",
  },
  EdgeGroup: {
    description:
      "Parentheses group a connection. Add an index to edit a match. Without an index, the group declares new connections.",
    example: "api -> db\n(api -> db)[0].style.stroke: blue",
  },
  EdgeTargets: {
    description:
      "A chain has a destination and can continue with more arrows and destinations.",
    example: "a -> b -> c -> d",
  },
  Endpoint: {
    description:
      "Either side of an arrow can name a single endpoint or an array of endpoints.",
    example: "Fruit -> [Apple; Pear]",
  },
  EndpointArray: {
    description:
      "Connect each source to each destination in order. A semicolon or line break distinguishes an array from a bracketed name.",
    example: "[A; B] -> [X; Y]",
  },
  EndpointList: {
    description:
      "Separate endpoint keys with semicolons or line breaks. A repeated key creates another connection.",
    example: "Fruit -> [\n  Apple\n  Pear\n]",
  },
  SingleEndpoint: {
    description:
      "A connection can start or end at a shape, a port or another connection.",
    example: "api -> db\n(api -> db)[0] -> audit",
  },
  EdgeReference: {
    description:
      "Use a numeric index to name one connection between shapes or ports. To reach it from outside its container, put the container’s key before the parentheses.",
    example: "service: { api -> db }\naudit -> service.(api -> db)[0]",
  },
  EdgeIndex: {
    description:
      "Count matching connections from zero. An asterisk selects all matches for an edit.",
    example: "api -> db: reads\napi -> db: writes\n(api -> db)[*].style.stroke: blue",
  },
  NumericIndex: {
    description: "Count matching connections in declaration order, starting at zero.",
    example: "api -> db: reads\napi -> db: writes\n(api -> db)[1] -> audit",
  },
  Arrow: {
    description:
      "Use -- for a line, -> or <- for a one-way arrow, and <-> for a two-way arrow.",
    example: "client -> api <-> db",
  },
  ArrowTail: {
    description:
      "Extra hyphens extend the shaft. In 1.0 an asterisk touching the arrow starts a destination pattern. Leave a space before the star to match the same names in 0.12.2.",
    example: "eastdb; westdb; app -- *db",
  },
  EdgeContinuation: {
    description:
      "Use a backslash to continue an arrow on the next line. For a right arrow after a bare key, write at least two hyphens before the break.",
    example: "api --\\\n  > db",
  },
  Spread: {
    description:
      "Three dots before an import or substitution insert entries into a map or items into an array.",
    example: "vars: {accent: {style.fill: gold}}\nbadge: {...${accent}}",
  },
  Import: {
    description:
      "An at sign introduces a file path. Further key segments select a value in that file. Save these two files in the same directory.",
    companion: { name: "palette.d2", source: "accent: teal" },
    example: "api.style.fill: @palette.accent",
  },
  substitution: {
    description:
      "A dollar sign and braces insert a variable by key path into an unquoted or double-quoted value.",
    example: "vars: {user.name: Ada}\napi: \"Hello ${user.name}\"",
  },
  sourceChar: {
    description: "One Unicode scalar value from the decoded source file.",
    example: null,
  },
  nonLF: {
    description: "Any Unicode scalar value except a line feed.",
    example: null,
  },
  newline: {
    description:
      "A line feed (U+000A) separates lines. A CRLF pair contains one line feed.",
    example: null,
  },
  horizontalSpace: {
    description:
      "Any Unicode whitespace character except line feed, including a space, tab, or carriage return.",
    example: null,
  },
  decimalDigit: {
    description: "One ASCII digit from 0 to 9.",
    example: "api -> db: read\napi -> db: write\napi -> db: retry\n(api -> db)[2].style.stroke: red",
  },
  linkURL: {
    description:
      "In an unquoted link, a hash attached to a literal HTTP or HTTPS URL starts the page fragment. Add a space before a comment.",
    example: "api.link: https://example.org/guide#setup",
  },
  httpScheme: {
    description: "The HTTP or HTTPS prefix of a web link is case-insensitive.",
    example: null,
  },
  hashValue: {
    description:
      "After a colon, a hash attached to text can start a value such as a hex color.",
    example: "api.style.fill: #84caff",
  },
  lineComment: {
    description:
      "A hash at the start of an entry or after a value starts a comment that runs to the end of the line.",
    example: "api -> db # reads",
  },
  blockComment: {
    description:
      "At the start of an entry, three double quotes open a comment. The next triple closes it.",
    example: '""" Notes about this diagram """\napi',
  },
  nonQuote: {
    description: "Any Unicode scalar value except a double quote.",
    example: null,
  },
  keyString: {
    description:
      "One key segment can be bare text, a single-quoted or double-quoted string, or a block string.",
    example: '"api.v1": Service',
  },
  valueString: {
    description:
      "A scalar can be written as bare text, a single-quoted or double-quoted string, or a block string.",
    example: "api: serves v1.0",
  },
  unquotedKey: {
    description:
      "Spaces inside a bare key stay in the name. A dot separates segments and a star marks a wildcard. Escape either character to keep it literal. Quote comparisons such as \"latency < 100ms\".",
    example: "edge service.v1",
  },
  keyStart: {
    description: "The first character, escape, or line continuation of a bare key.",
    example: null,
  },
  keyUnit: {
    description:
      "A character, escape, or line continuation inside a bare key. An interior quote can be literal.",
    example: null,
  },
  bareKeyPunctuation: {
    description:
      "A hyphen can be part of a name. In this pattern the star matches the rest of each name.",
    example: "svc-1; svc-2; svc*.style.fill: red",
  },
  unquotedValue: {
    description:
      "Dots, colons and arrows are literal in a bare value. A dollar sign opens a substitution only when followed by a left brace, with optional spaces in between.",
    example: "price: $5\nlatency: < 100ms",
  },
  valueStart: {
    description:
      "The first part of a bare value can be a character, substitution, escape, or line continuation.",
    example: null,
  },
  valueUnit: {
    description:
      "One more part of a bare value. A star can act as a wildcard in a filter.",
    example: null,
  },
  commonBareChar: {
    description:
      "Characters shared by the interiors of bare keys and values, including spaces and quotes.",
    example: null,
  },
  commonBareStart: {
    description: "Characters that can start both a bare key and a bare value.",
    example: null,
  },
  nonASCIINonSpace: {
    description: "Any non-ASCII Unicode scalar value except whitespace.",
    example: null,
  },
  escape: {
    description:
      "A backslash escapes the next character. An escaped dot stays in the same key segment.",
    example: "api\\.v1: Service",
  },
  continuedLine: {
    description:
      "In bare text, a backslash immediately followed by a line feed removes the break and the next line’s indentation.",
    example: "api: first \\\n  second",
  },
  singleQuotedString: {
    description:
      "Single quotes keep dollar signs and backslashes literal, except for a backslash before a line feed. Double an apostrophe to write one.",
    example: "owner: 'Ada''s ${service}'",
  },
  singleChar: {
    description: "Any Unicode scalar value except an apostrophe or a line feed.",
    example: null,
  },
  doubleQuotedKey: {
    description:
      "Double quotes keep punctuation in one key segment. Dollar signs and braces stay literal.",
    example: '"api.v1": Service',
  },
  doubleQuotedValue: {
    description: "Double quotes preserve spaces and allow escapes and substitutions.",
    example: "vars: {name: Ada}\napi: \"Hello ${name}\"",
  },
  doubleChar: {
    description:
      "An ordinary character inside double quotes. Quotes, backslashes, dollar signs, and line feeds have separate rules.",
    example: null,
  },
  blockString: {
    description:
      "A pipe opens a block of text. An optional fence sets its closing delimiter. Repeat the same fence before the closing pipe. A tag identifies the content.",
    example: "code: |||ts\n  const value = a || b\n|||",
  },
  fenceChar: {
    description:
      "A fence character can follow the opening pipe. Whitespace, letters, decimal digits, and underscores end the fence.",
    example: null,
  },
  nonASCIIFenceChar: {
    description:
      "Any non-ASCII Unicode scalar value except whitespace, letters, and decimal digits.",
    example: null,
  },
  blockTag: {
    description:
      "A tag identifies the contents of a block and ends at the first whitespace character.",
    example: "label: |md\n  **Public API**\n|",
  },
  tagStart: {
    description:
      "A block tag starts with a Unicode letter, a decimal digit, or an underscore.",
    example: null,
  },
  nonASCIITagStart: {
    description: "Any non-ASCII Unicode letter or decimal digit.",
    example: null,
  },
  tagChar: {
    description:
      "After the first character, a block tag accepts any non-whitespace character.",
    example: null,
  },
};
