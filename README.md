# Linear

Connect ADI agents and assistants to [Linear](https://linear.app/docs/mcp) through Linear's official remote Model Context Protocol (MCP) server, and react automatically to incoming Linear issue and comment webhooks.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `linear` | Linear's official Streamable HTTP MCP server (`https://mcp.linear.app/mcp`) |
| trigger | `linear-webhook` | Webhook trigger (`POST /api/hooks/linear-webhook`) that verifies `Linear-Signature`, emits `linear.<type>.<action>` ADI events, and optionally launches an agent |

## What it does

- **Issues & triage** — Search, create, update, assign, label, and transition issues across teams.
- **Projects & cycles** — Inspect active cycles, project progress, milestones, and roadmaps.
- **Collaboration** — Read context and post comments without leaving your agent conversation.
- **Webhook automation** — Receive Linear webhooks (`Issue`, `Comment`, `Project`, `Cycle`), verify HMAC-SHA256 signatures, emit `linear.<type>.<action>` platform events, and optionally launch an agent to triage or work on new issues.

## Install it

```sh
adi-mono marketplace install adi/linear
```

This registers:

1. The `linear` MCP server definition (`https://mcp.linear.app/mcp`, Streamable HTTP transport) in your ADI MCP store.
2. The `linear-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp linear
```

Verify both elements:

```sh
adi-mono mcp show linear
adi-mono triggers show linear-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save linear-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Create a webhook in Linear** — In Linear (**Settings → API → Webhooks → New webhook**), paste your relay URL, choose the resource types you want (`Issues`, `Comments`, etc.), and copy the **Signing secret**.

3. **Store the signing secret in ADI** so `linear-webhook` verifies `Linear-Signature` (HMAC-SHA256):

```sh
adi-mono secrets set LINEAR_WEBHOOK_SECRET "<your-linear-signing-secret>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `webhook_secret_env` | `LINEAR_WEBHOOK_SECRET` | Name of the ADI secret holding your Linear webhook signing secret. |
| `agent` | `""` | Optional ADI agent id to launch when a matching webhook arrives. |
| `events` | `issue.create,comment.create` | Comma-separated `<type>.<action>` or `<type>` names that launch `agent` (`*` matches all). |
| `emit_events` | `true` | Emit `linear.<type>.<action>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.linear.app/mcp`)
- **Auth**: OAuth 2.1 with PKCE — sign in with your Linear account when prompted. No static API key is required.

## Verify

Once connected and authenticated, try asking your agent:

> "Show me my assigned Linear issues in the current cycle."

## Links

- Official MCP documentation: https://linear.app/docs/mcp
- Linear Webhooks documentation: https://linear.app/developers/webhooks
