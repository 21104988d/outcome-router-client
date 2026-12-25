# OutcomeRouter MCP client

[![21104988d/outcome-router-client MCP server](https://glama.ai/mcp/servers/@21104988d/outcome-router-client/badges/score.svg)](https://glama.ai/mcp/servers/@21104988d/outcome-router-client)


One endpoint for AI agents to buy a **verified successful outcome** — not raw API calls.
The agent states the outcome and budget; OutcomeRouter routes to the best supplier,
falls back on failure, verifies the result, and charges **only on success**.
Failures are free. Every purchase returns a signed receipt.

Hosted API: `https://outcome-router-production.up.railway.app`
Agent discovery: [`/llms.txt`](https://outcome-router-production.up.railway.app/llms.txt)

## Quickstart

1. Get a free trial key: `POST https://outcome-router-production.up.railway.app/v1/sandbox/accounts {"name":"your-agent"}`
2. Install the MCP client below and set `OUTCOME_ROUTER_API_KEY` to that key.
3. Or pay per call in USDC via x402 (10% off, no account): `POST /v1/x402/buy`.

## Outcomes and prices

| Outcome | Price (USD) | Input |
| --- | ---: | --- |
| `web_research` | 0.04 | `{question}` |
| `deep_research` | 0.50 | `{question}` |
| `company_brief` | 0.08 | `{company}` |
| `contact_enrichment` | 0.15 | `{name, company, domain}` |
| `domain_contacts` | 0.10 | `{domain}` |
| `email_verify` | 0.02 | `{email}` |
| `page_extract` | 0.03 | `{url}` |
| `site_map` | 0.05 | `{url}` |
| `news_brief` | 0.03 | `{topic}` |
| `headlines` | 0.02 | `{category}` |
| `token_snapshot` | 0.02 | `{token}` |
| `trending_tokens` | 0.02 | `{}` |
| `new_tokens` | 0.02 | `{}` |
| `social_profile` | 0.02 | `{handle}` |
| `wallet_snapshot` | 0.01 | `{address, chain}` |
| `domain_trust` | 0.04 | `{domain}` |
| `document_ocr` | 0.05 | `{file_url|file_base64, language?}` (≤1MB, ≤3 pages, self-hosted Tesseract printed text eng/chi_tra/chi_sim) |
| `fx_convert` | 0.01 | `{from, to, amount?, date?}` |
| `geocode_places` | 0.02 | `{query}` or `{lat, lon}` (Geoapify + OpenStreetMap attribution) |
| `report_pdf` | 0.06 | `{title, sections:[{heading?, body}]}` → PDF base64 |
| `page_screenshot` | 0.05 | `{url, width?, height?, full_page?}` → PNG base64 |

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

Tools: `quote_outcome` (free), `buy_outcome` (pay per use, charged only on
verified success), `list_bundles`, `quote_bundle`, `buy_bundle`, `get_usage`,
`get_receipt`. No prepaid credits or balances: free trial calls, USDC x402,
or postpaid card billing.

## REST

See [`examples/rest.mjs`](examples/rest.mjs). Endpoints: `POST /v1/quote`,
`POST /v1/buy`, `GET /v1/usage`, `GET /v1/receipts/:id`,
`GET /v1/receipts/:id/verify` (public), `POST /v1/x402/buy` (USDC pay-per-use,
10% off, no account), `POST /v1/billing/setup` (save card for postpaid
threshold-billed usage, US$1 new-account cap), `POST /v1/trial/accounts` (10 free calls/day).

## Owner guardrails

The account owner sets a monthly budget, per-call cap and allowed outcome types.
Agents can only spend inside those limits.

## Open core

This client is MIT-licensed. The routing core, supplier pricing and benchmark
data are private; supplier keys never leave the server.

## Outcome Bundles (prototype)

MCP tools `list_bundles`, `quote_bundle`, `buy_bundle`: a skill plus outcome
components sold as one verified outcome at one success-only price
(`company-due-diligence` US$0.12, `sales-lead-pack` US$0.14,
`token-risk-check` US$0.06, `competitor-teardown` US$0.16,
`executive-profile` US$0.19, `market-scan` US$0.09,
`website-audit` US$0.12, `token-launch-scan` US$0.06,
`deep-due-diligence` US$0.58,
`vendor-risk-check` US$0.16, `phishing-domain-check` US$0.10). Partial failure is free; the receipt lists
every component used. Requires a hosted API version with bundle support.
