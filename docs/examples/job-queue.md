---
title: A job queue with a worker
description: Follow a background job from an API through a queue to a worker and a database. Add a retry with one D2 connection.
image: /img/examples/cards/job-queue.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/job-queue.d2';

<Example source={source} />

## Read the path

The API puts work on the queue and can return before the worker finishes. The worker takes a job and saves the result in the database.

Add `Worker -> Queue: retry` to show what happens if the job fails. Both shapes already exist, so D2 only adds the new connection.

Learn more about [connections](../tour/connections.md) or see how a [Go worker queue](./golang-queue.md) distributes tasks.
