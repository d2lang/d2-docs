---
description: "Compare two versions of a database schema by importing the old and new D2 models into one diagram."
pagination_next: tour/imported-template
---
import CodeBlock from '@theme/CodeBlock';
import ImportsVVHistory from '@site/static/d2/imports-vv-history.d2';
import UsersCurrent from '@site/static/d2/users-current.d2';
import UsersV01 from '@site/static/d2/users-v0.1.d2';

# Version visualization

## History

To compare two versions of a schema, import each one into its own
container. Save these three files in one directory and run `d2 history.d2`.

- `history.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsVVHistory}
</CodeBlock>

- `users-current.d2`
<CodeBlock className="language-d2-incomplete">
    {UsersCurrent}
</CodeBlock>

- `users-v0.1.d2`
<CodeBlock className="language-d2-incomplete">
    {UsersV01}
</CodeBlock>

If you already track `users.d2` in Git at the root of your repository,
use the following commands to make both copies. Substitute the tag you
want to compare for `v0.1`. Your working copy of `users.d2` stays in place.

```sh
cp users.d2 users-current.d2
git show v0.1:users.d2 > users-v0.1.d2
```

<DiagramZoom name="Schema history">
<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-vv-history.svg?inline')}}></div>
</DiagramZoom>

## Compare

You can also compare proposals from two teams. Put each team’s schema
and API in separate files. The overview imports all four files.

- `compare.d2`
```d2-incomplete
Team Alpha: {
  Schema: {...@alpha-schema}
  API: {...@alpha-api}
}

Team Charlie: {
  Schema: {...@charlie-schema}
  API: {...@charlie-api}
}
```

To try the comparison, run these commands alongside `compare.d2`.

```sh
printf '%s\n' 'orders -> customers' > alpha-schema.d2
printf '%s\n' 'checkout -> billing' > alpha-api.d2
printf '%s\n' 'orders -> invoices' > charlie-schema.d2
printf '%s\n' 'checkout -> payments' > charlie-api.d2
d2 compare.d2
```
