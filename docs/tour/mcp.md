# MCP server & AI tools

## Claude Code plugin

The [D2 plugin](https://github.com/d2lang/d2/tree/master/skills) bundles the
[agent skill](#agent-skill) and the [MCP server](#mcp-server). Install
[uv](https://docs.astral.sh/uv/getting-started/installation/), then run these
commands in Claude Code.

```text
/plugin marketplace add d2lang/d2
/plugin install d2@d2lang
```

The plugin uses `uvx` to download its pinned version of D2 from PyPI and run
the server locally. The plugin version can differ from your installed CLI.
If a diagram uses `layout`, named ports or connections to connections,
check that the server runs D2 v0.12.0 or later. To use your own binary,
follow the CLI setup below.

## MCP server

D2’s MCP server lets your AI client look up D2 syntax, check diagrams for
errors, and render them in chat.

In VS Code 1.101 or later, install the [D2 extension](/tour/vscode/) and open
a trusted workspace. Run **MCP: List Servers** from the Command Palette and
select **D2** to use the bundled server.

To register the server directly with Codex or Claude Code, [install the D2 CLI](/tour/install/)
v0.10.0 or later and run the command for your client. Use v0.12.0 or later
for [ports](./ports.md) and [connections to connections](./connecting-to-connections.md).

| Client | Command |
| --- | --- |
| Codex | `codex mcp add d2 -- d2 mcp` |
| Claude Code | `claude mcp add --transport stdio d2 -- d2 mcp` |

If your client supports the [MCP Registry](https://registry.modelcontextprotocol.io/),
look for `io.github.d2lang/d2`. You can also start the server with
`uvx d2lang mcp` without installing the CLI separately.

Try asking your assistant to draw a diagram.

> Draw a left-to-right diagram of an API sending jobs to a queue and a worker consuming them.

![API sends jobs to a queue, and the queue delivers them to a worker.](/img/generated/mcp-job-queue.png)

## Agent skill

The [D2 skill](https://github.com/d2lang/d2/tree/master/skills/d2) teaches
agents how to choose a layout, style diagrams for light and dark backgrounds,
check the source and inspect the result. To install just the skill, run
the following command in your terminal.

```shell
npx skills add d2lang/d2
```
