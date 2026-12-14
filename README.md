# Linear MCP

Connect ADI agents and assistants to [Linear](https://linear.app/docs/mcp) through Linear's official remote Model Context Protocol (MCP) server. Search, create, update, and triage issues, projects, cycles, comments, and roadmaps.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `linear` | Linear's official Streamable HTTP MCP server (`https://mcp.linear.app/mcp`) |

## What it does

- **Issues & triage** — Search, create, update, assign, label, and transition issues across teams.
- **Projects & cycles** — Inspect active cycles, project progress, milestones, and roadmaps.
- **Collaboration** — Read context and post comments without leaving your agent conversation.

## Install it

```sh
adi-mono marketplace install adi/linear
```

This registers the `linear` MCP server definition (`https://mcp.linear.app/mcp`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp linear
```

Verify the server definition:

```sh
adi-mono mcp show linear
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.linear.app/mcp`)
- **Auth**: OAuth 2.1 with PKCE — sign in with your Linear account when prompted. No static API key is required.

## Verify

Once connected and authenticated, try asking your agent:

> "Show me my assigned Linear issues in the current cycle."

## Links

- Official MCP documentation: https://linear.app/docs/mcp
