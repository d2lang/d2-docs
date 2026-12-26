---
description: "Connect an AI assistant to D2 through the MCP server. Set up the Claude Code plugin or install the D2 agent skill."
---

# MCP server & AI tools

D2's MCP server lets your AI assistant look up syntax, check your D2 and render diagrams in chat.

> Draw a D2 diagram of an API sending jobs to a queue and a worker consuming them. Make it flow left to right.

![API sends jobs to a queue, and the queue delivers them to a worker.](/img/generated/mcp-job-queue.png)

## Claude Code plugin

To get the [agent skill](#agent-skill) and MCP server together, install
[uv](https://docs.astral.sh/uv/getting-started/installation/), then run these commands in Claude Code.

```text
/plugin marketplace add d2lang/d2
/plugin install d2@d2lang
```

The [plugin](https://github.com/d2lang/d2/tree/master/skills) runs its own
version of D2 through `uvx`. To use your local version instead,
[register your CLI directly](#mcp-server).

## MCP server

[Install D2](/tour/install/) and run the command for your client.

| Client | Command |
| --- | --- |
| Codex | `codex mcp add d2 -- d2 mcp` |
| Claude Code | `claude mcp add --transport stdio d2 -- d2 mcp` |

In **VS Code**, install the [D2 extension](/tour/vscode/).
In a trusted workspace, run **MCP: List Servers** from the Command Palette and select **D2**.

**Other clients** can start the server with `d2 mcp` or `uvx d2lang mcp`.
In the [MCP Registry](https://registry.modelcontextprotocol.io/), search for `io.github.d2lang/d2`.

## Agent skill

If you just want to teach your agent how to write, style and check D2 diagrams,
install the [D2 skill](https://github.com/d2lang/d2/tree/master/skills/d2).

```shell
npx skills add d2lang/d2
```
