---
title: A UDP tunnel over SSH
description: Group messages in a network sequence diagram. Show how an SSH session starts and where UDP packets travel.
image: /img/examples/cards/udp-tunnel.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/udp-tunnel.d2';

<Example source={source} />

## Follow a packet

The first group, 启动阶段 (startup), opens the SSH session. The next group, 启动成功运行阶段 (running), follows a packet through the tunnel. Follow the arrows toward the backend server and back to the sender.

Replace the first `ssh_login` label with `Open SSH session`. The group and participants stay in place.

Learn more about [message groups](../tour/sequence-diagrams.md).

The diagram comes from [Crtrpt/Twinkle](https://github.com/Crtrpt/Twinkle/blob/8e1ab8a5efd3fc1afee69ab5b9ce4da8017435f0/flow_udp_tunnel.d2).
