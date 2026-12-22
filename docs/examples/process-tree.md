---
title: Linux process tree
description: Systemd starts nginx and Postgres. Nginx starts two workers. Postgres starts a checkpointer and a WAL writer.
image: /img/examples/cards/process-tree.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/process-tree.d2';

<Example source={source} />
