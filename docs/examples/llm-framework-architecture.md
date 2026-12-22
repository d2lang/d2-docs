---
title: An LLM framework for comparing prompts
description: Draw a prompt evaluation in D2. Use a shared variable to keep the model the same in two branches of a sketch diagram.
image: /img/examples/cards/llm-framework-architecture.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/llm-framework-architecture.d2';

<Example source={source} />

## Change one thing at a time

Both runs use the same test cases and model. Only the prompt changes. Follow the two paths from the test set to the point where you compare the answers.

Change `model: Model A` to `model: Model B` at the top. Each branch uses `${model}`, so one edit updates both labels. The prompt versions stay the same.

Learn more about [variables](../tour/vars.md), [containers](../tour/containers.md) and [sketch mode](../tour/sketch.md).

The previous gallery featured [the gen-atomic architecture diagram](https://github.com/gokhanercan/gen-atomic/blob/78b4199febfabc88e1aa826d75140b23200eb185/docs/arch.d2).
