---
title: A turn in a game
description: Draw a game state sequence diagram with a user, a session and Lua. Use a self-message for a change inside the session.
image: /img/examples/cards/game-state-sequence.jpg
hide_title: true
hide_table_of_contents: true
displayed_sidebar: null
---

import Example from '@site/src/components/Examples/Example';
import source from '@site/static/examples/game-state-sequence.d2';

<Example source={source} />

## Follow the session

The user starts a fight. The session sets up the state and calls into Lua. An arrow back to the session itself shows work that happens inside it.

Change the opening message from `SetupFight()` to `Start round`. Leave the participant names in place to keep the same lifelines.

Learn more about [sequence diagrams](../tour/sequence-diagrams.md).

The diagram comes from [BigJk/end_of_eden](https://github.com/BigJk/end_of_eden/blob/bdfd8e319f654ebda836199853fbfbb2afd6558b/docs/diagrams/fight.d2).
