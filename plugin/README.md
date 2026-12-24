# OutcomeRouter Outcome Bundles

This plugin gives an AI agent eleven ready-made Outcome Bundles. Each bundle
pairs a written method (a skill) with verified outcome components, sold at one
total price and charged only when every component verifies. If any component
fails, nothing is charged. Every purchase returns a receipt listing each
component used, so the account owner can audit exactly what was bought.

## Bundles and prices

| Bundle | Price (USD) | What you get |
| --- | ---: | --- |
| company-due-diligence | 0.12 | Cited company brief plus targeted recent-developments and risk research, with confidence |
| sales-lead-pack | 0.14 | Contacts at a domain, primary email verified, public social profile checked |
| token-risk-check | 0.06 | DEX token snapshot with risk verdict, wallet snapshot, and recent project news |
| competitor-teardown | 0.16 | Company brief, website structure map and extracted homepage positioning |
| executive-profile | 0.19 | Contact enrichment, public social profile and email verification |
| market-scan | 0.09 | Latest headlines, topic news and cited market research |
| website-audit | 0.12 | Site structure, extracted page content and external context |
| token-launch-scan | 0.06 | Token snapshot plus trending and newly launched tokens context |
| deep-due-diligence | 0.58 | Multi-source deep research report plus company brief |
| vendor-risk-check | 0.16 | Domain trust evidence, company brief and adverse-signal research |
| phishing-domain-check | 0.10 | Domain trust evidence, sender email verification and legitimate-domain research |

Quoting is free. The agent calls `quote_bundle` to see the total price first,
then `buy_bundle` to purchase within the owner's budget. The owner sets the
monthly budget, per-call cap and allowed outcome types in advance.

## Setup

Add this marketplace in your agent client, enable the outcome-router plugin,
then set the `OUTCOME_ROUTER_API_KEY` environment variable to the account key
issued by OutcomeRouter. The key stays in your own environment; it is never
stored in this plugin package. There are no prepaid credits: the owner pays
per use via USDC x402 or postpaid card billing, or uses free trial calls;
the plugin itself never asks for card details.

## Data and limits

Bundle inputs (such as a company name, domain, email, handle, token or wallet
address) are sent to the OutcomeRouter service to fulfil the purchase and are
recorded with the receipt for audit. The plugin never sends email, never
places trades, and never books or pays third parties. Token risk output is
data, not financial advice. Results are verified against each component's
checks before charging; unverified results are not charged.

## Support

Support is provided by the OutcomeRouter team through the listing page for
this plugin. Please include the receipt identifier from a purchase when asking
about a charge, so the components and verification result can be checked.
