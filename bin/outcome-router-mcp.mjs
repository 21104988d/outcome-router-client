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
        outcome_type: { type: 'string', enum: ["web_research", "deep_research", "company_brief", "contact_enrichment", "domain_contacts", "email_verify", "page_extract", "site_map", "news_brief", "headlines", "token_snapshot", "trending_tokens", "new_tokens", "social_profile", "wallet_snapshot"] },
        input: { type: 'object', description: 'web_research: {question}; company_brief: {company}; contact_enrichment: {name, company, domain} or {email}; deep_research: {question}' },
        max_price_usd: { type: 'number' },
      },
      required: ['outcome_type', 'input'],
    },
  },
  {
    name: 'buy_outcome',
    description: 'Buy a verified outcome. Pass quote_id from quote_outcome, or outcome_type+input directly. Charged only on verified success; failures are free.',
    inputSchema: {
      type: 'object',
      properties: {
        quote_id: { type: 'string' },
        outcome_type: { type: 'string', enum: ["web_research", "deep_research", "company_brief", "contact_enrichment", "domain_contacts", "email_verify", "page_extract", "site_map", "news_brief", "headlines", "token_snapshot", "trending_tokens", "new_tokens", "social_profile", "wallet_snapshot"] },
        input: { type: 'object' },
        max_price_usd: { type: 'number' },
      },
    },
  },
  { name: 'get_balance', description: 'Check credit balance, monthly spend and owner guardrails.', inputSchema: { type: 'object', properties: {} } },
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
  if (name === 'get_balance') return api('/v1/balance');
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
