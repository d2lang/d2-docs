---
title: SQL query plan
description: A filter keeps paid orders. A hash join combines them with customers from an index scan, then an aggregate sums orders by city.
image: /img/examples/cards/query-plan.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/query-plan.d2';

<Example source={source} />
