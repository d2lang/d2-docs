---
title: A task queue in Go
description: Trace a task from a producer through storage to a worker pool. Use D2 classes and containers to show a Go queue in one file.
image: /img/examples/cards/golang-queue.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/golang-queue.d2';

<Example source={source} />

## Follow a single task

A producer puts the task into storage. A consumer retrieves it and dispatches it to a worker. The diagram shares one set of styles across the workers.

Change the font size in the `task` class from 32 to 24. Look for workers and tasks that change together. For a smaller version, see the [job queue](./job-queue.md).

Learn more about [containers](../tour/containers.md).

The diagram comes from [golang-queue/queue](https://github.com/golang-queue/queue/blob/14d8b998f26a728feed7bdd8acdf73d5cbc34ac4/images/flow-01.d2) and its [shared styles](https://github.com/golang-queue/queue/blob/14d8b998f26a728feed7bdd8acdf73d5cbc34ac4/images/_base.d2).
