---
description: "Define a system in one D2 file and import it into separate views that show access rules and SSH connections."
pagination_next: tour/modular-classes
---
import CodeBlock from '@theme/CodeBlock';
import Models from '@site/static/d2/models.d2';
import ImportsMVAccessView from '@site/static/d2/imports-mv-access-view.d2';
import ImportsMVSSHView from '@site/static/d2/imports-mv-ssh-view.d2';

# Model-view

Define a model once and import it into different views.
Save the three files in the same directory, then render `access-view.d2`
and `ssh-view.d2` separately.

## `models.d2`
<CodeBlock className="language-d2-incomplete">
    {Models}
</CodeBlock>

## `access-view.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsMVAccessView}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-mv-access-view.svg?inline')}}></div>

## `ssh-view.d2`
<CodeBlock className="language-d2-incomplete">
    {ImportsMVSSHView}
</CodeBlock>

<div className="embedSVG" dangerouslySetInnerHTML={{__html: require('@site/static/img/generated/imports-mv-ssh-view.svg?inline')}}></div>
