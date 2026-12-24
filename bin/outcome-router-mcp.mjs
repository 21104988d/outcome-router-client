#!/usr/bin/env node
// OutcomeRouter MCP server (stdio, JSON-RPC). Thin client over the hosted API:
// agents install this once; supplier keys and routing stay server-side.
// Env: OUTCOME_ROUTER_API_KEY (required), OUTCOME_ROUTER_BASE_URL (default https://outcome-router-production.up.railway.app)
import { createInterface } from 'node:readline';

const baseUrl = (process.env.OUTCOME_ROUTER_BASE_URL || 'https://outcome-router-production.up.railway.app').replace(/\/$/, '');
const apiKey = process.env.OUTCOME_ROUTER_API_KEY;

const TOOLS = [
  {
    name: 'quote_outcome',
    description: 'Get a fixed price quote for a verified outcome. Free; no charge until buy_outcome succeeds.',
    inputSchema: {
      type: 'object',
      properties: {
        outcome_type: { type: 'string', enum: ["web_research", "deep_research", "company_brief", "contact_enrichment", "domain_contacts", "email_verify", "page_extract", "site_map", "news_brief", "headlines", "token_snapshot", "trending_tokens", "new_tokens", "social_profile", "wallet_snapshot", "domain_trust", "document_ocr", "fx_convert", "geocode_places", "report_pdf", "page_screenshot"] },
        input: { type: 'object', description: 'web_research: {question}; company_brief: {company}; contact_enrichment: {name, company, domain} or {email}; deep_research: {question}' },
        max_price_usd: { type: 'number' },
      },
      required: ['outcome_type', 'input'],
    },
  },
  {
    name: 'buy_outcome',
    description: 'Buy a verified outcome, pay per use (free trial calls, USDC x402, or postpaid card billing; no prepaid credits). Pass quote_id from quote_outcome, or outcome_type+input directly. Charged only on verified success; failures are free.',
    inputSchema: {
      type: 'object',
      properties: {
        quote_id: { type: 'string' },
        outcome_type: { type: 'string', enum: ["web_research", "deep_research", "company_brief", "contact_enrichment", "domain_contacts", "email_verify", "page_extract", "site_map", "news_brief", "headlines", "token_snapshot", "trending_tokens", "new_tokens", "social_profile", "wallet_snapshot", "domain_trust", "document_ocr", "fx_convert", "geocode_places", "report_pdf", "page_screenshot"] },
        input: { type: 'object' },
        max_price_usd: { type: 'number' },
      },
    },
  },
  {
    name: 'list_bundles',
    description: 'List Outcome Bundles (prototype): skill + outcome components sold as one verified outcome at one success-only price, with manifest, permissions and revenue split.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'quote_bundle',
    description: 'Get a fixed total price quote for an Outcome Bundle. Free; charged only if every component verifies on buy_bundle.',
    inputSchema: {
      type: 'object',
      properties: {
        bundle_id: { type: 'string', enum: ['company-due-diligence', 'sales-lead-pack', 'token-risk-check', 'competitor-teardown', 'executive-profile', 'market-scan', 'website-audit', 'token-launch-scan', 'deep-due-diligence', 'vendor-risk-check', 'phishing-domain-check'] },
        input: { type: 'object', description: 'company-due-diligence: {company, question?}; sales-lead-pack: {domain, email, handle}; token-risk-check: {token, address, topic?, chain?}' },
        max_price_usd: { type: 'number' },
      },
      required: ['bundle_id', 'input'],
    },
  },
  {
    name: 'buy_bundle',
    description: 'Buy an Outcome Bundle. Pass quote_id from quote_bundle, or bundle_id+input directly. Total charged only if all components verify; partial failure is free and receipt lists components used.',
    inputSchema: {
      type: 'object',
      properties: {
        quote_id: { type: 'string' },
        bundle_id: { type: 'string', enum: ['company-due-diligence', 'sales-lead-pack', 'token-risk-check', 'competitor-teardown', 'executive-profile', 'market-scan', 'website-audit', 'token-launch-scan', 'deep-due-diligence', 'vendor-risk-check', 'phishing-domain-check'] },
        input: { type: 'object' },
        max_price_usd: { type: 'number' },
      },
    },
  },
  { name: 'get_usage', description: 'Check billing rail, monthly spend, free-trial calls remaining and owner guardrails. No prepaid balance exists; pay per use.', inputSchema: { type: 'object', properties: {} } },
  {
    name: 'get_receipt',
    description: 'Fetch a receipt by ID to verify charge, supplier and verification result.',
    inputSchema: { type: 'object', properties: { receipt_id: { type: 'string' } }, required: ['receipt_id'] },
  },
];

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `OutcomeRouter API error ${res.status}`);
  return data;
}

export async function callTool(name, args = {}) {
  if (!apiKey) throw new Error('OUTCOME_ROUTER_API_KEY is required');
  if (name === 'quote_outcome') return api('/v1/quote', { method: 'POST', body: args });
  if (name === 'buy_outcome') return api('/v1/buy', { method: 'POST', body: args });
  if (name === 'list_bundles') return api('/v1/bundles');
  if (name === 'quote_bundle') return api('/v1/bundles/quote', { method: 'POST', body: args });
  if (name === 'buy_bundle') return api('/v1/bundles/buy', { method: 'POST', body: args });
  if (name === 'get_usage') return api('/v1/usage');
  if (name === 'get_receipt') return api(`/v1/receipts/${args.receipt_id}`);
  throw new Error(`unknown_tool: ${name}`);
}

export async function handleMessage(msg) {
  const reply = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
  try {
    if (msg.method === 'initialize') {
      return reply({ protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'outcome-router', version: '0.1.0' } });
    }
    if (msg.method === 'tools/list') return reply({ tools: TOOLS });
    if (msg.method === 'tools/call') {
      const result = await callTool(msg.params.name, msg.params.arguments);
      return reply({ content: [{ type: 'text', text: JSON.stringify(result) }] });
    }
    if (msg.id === undefined) return null; // notification
    return { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: `method_not_found: ${msg.method}` } };
  } catch (error) {
    return { jsonrpc: '2.0', id: msg.id, error: { code: -32000, message: error.message } };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rl = createInterface({ input: process.stdin });
  rl.on('line', async (line) => {
    if (!line.trim()) return;
    const response = await handleMessage(JSON.parse(line));
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  });
}
