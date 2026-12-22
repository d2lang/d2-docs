---
title: A release flowchart
description: Use a decision and two labeled paths to show when a build can ship. Add a retry loop to handle a failed test.
image: /img/examples/cards/release-flowchart.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/release-flowchart.d2';

<Example source={source} />

## Follow both outcomes

The diamond poses a question. A passing build goes to Release. A failing build goes to Fix. Using a short ID, `check`, lets both branches share the same question.

Add `Fix -> Build: Retry`. The failed branch now returns to the start.

Learn more about [shapes](../tour/shapes.md) or follow a [deployment to AWS Lambda](./lambda-infra.md).
