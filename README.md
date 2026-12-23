# OutcomeRouter MCP client

[![21104988d/outcome-router-client MCP server](https://glama.ai/mcp/servers/@21104988d/outcome-router-client/badges/score.svg)](https://glama.ai/mcp/servers/@21104988d/outcome-router-client)


One endpoint for AI agents to buy a **verified successful outcome** — not raw API calls.
The agent states the outcome and budget; OutcomeRouter routes to the best supplier,
falls back on failure, verifies the result, and charges **only on success**.
Failures are free. Every purchase returns a signed receipt.

Hosted API: `https://outcome-router-production.up.railway.app`
Agent discovery: [`/llms.txt`](https://outcome-router-production.up.railway.app/llms.txt)

## Outcomes and prices

| Outcome | Price (USD) | Input |
| --- | ---: | --- |
| `web_research` | 0.04 | `{question}` |
| `company_brief` | 0.08 | `{company}` |
| `contact_enrichment` | 0.15 | `{name, company, domain}` or `{email}` |
| `deep_research` | 0.50 | `{question}` |

## Install (MCP)

```json
{
  "mcpServers": {
    "outcome-router": {
      "command": "npx",
      "args": ["-y", "outcome-router-mcp"],
      "env": { "OUTCOME_ROUTER_API_KEY": "or_..." }
    }
  }
}
```

Tools: `quote_outcome` (free), `buy_outcome` (charged only on verified success),
`get_balance`, `get_receipt`.

## REST

See [`examples/rest.mjs`](examples/rest.mjs). Endpoints: `POST /v1/quote`,
`POST /v1/buy`, `GET /v1/balance`, `GET /v1/receipts/:id`,
`GET /v1/receipts/:id/verify` (public), `POST /v1/credits/checkout`
(prepaid credits US$10/25/100 by card).

## Owner guardrails

The account owner sets a monthly budget, per-call cap and allowed outcome types.
Agents can only spend inside those limits.

## Open core

This client is MIT-licensed. The routing core, supplier pricing and benchmark
data are private; supplier keys never leave the server.
