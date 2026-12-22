---
title: Deploying to AWS Lambda with GitHub Actions
description: Illustrate a GitHub Actions workflow that deploys to three AWS Lambda functions. Use icons and a container to show the cloud boundary.
image: /img/examples/cards/lambda-infra.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/lambda-infra.d2';

<Example source={source} />

## Follow the deployment

A push to GitHub starts one action. Its three outgoing arrows show the functions that receive the update. The AWS container distinguishes the deployment targets from the workflow that starts it.

In the source, change the label `Lambda01` to `Billing`. Leave the ID `lambda01` in place so the existing connections still work. The workflow excerpt below the diagram is a caption from the original project.

Learn more about [icons and images](../tour/icons.md).

The diagram comes from [appleboy/lambda-action](https://github.com/appleboy/lambda-action/blob/d4434f34826940fafd5f24545385f3b458fff7ac/images/infra.d2).
