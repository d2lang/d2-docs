---
title: Terraform resources in dbt Cloud
description: Map relationships between dbt Cloud resources in Terraform. Use a single style rule to draw attention to job dependencies.
image: /img/examples/cards/terraform-resources.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/terraform-resources.d2';

<Example source={source} />

## Start at the job

Follow the green lines to see the environment, overrides and notifications connected to a job. The lines indicate relationships. This example uses a manually maintained map of the provider at version 1.0.0.

Find the two rules that set `style.stroke: green` near the end. Change `green` to `steelblue` in both and compare which connections change.

Learn more about [globs and filters](../tour/globs.md).

The diagram comes from [dbt-labs/terraform-provider-dbtcloud](https://github.com/dbt-labs/terraform-provider-dbtcloud/blob/64d953f5643d221263cb10e065439114cab8c73b/terraform_resources.d2).
