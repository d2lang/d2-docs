---
title: Application dependencies at a bank
description: Map a bank’s applications by business unit. Use nested containers and labeled connections to show data crossing departmental boundaries.
image: /img/examples/cards/bank-securities.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/bank-securities.d2';

<Example source={source} />

## Look across the departments

The outer boxes group applications by business unit. Each labeled connection names the data exchanged by two applications. Enlarge the diagram to read individual system labels.

Find `client master` in the source and change that connection label to `customer data`. Leave both endpoints unchanged.

Learn more about [containers](../tour/containers.md).

The diagram comes from [judepayne/dictim.cookbook](https://github.com/judepayne/dictim.cookbook/blob/1ed5477a1674c66ea8fed221e83379bdc23cd8ec/samples/in.d2).
