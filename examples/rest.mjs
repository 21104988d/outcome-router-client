// REST example: quote, then buy only if the price fits your budget.
const base = process.env.OUTCOME_ROUTER_BASE_URL || 'https://outcome-router-production.up.railway.app';
const headers = { authorization: `Bearer ${process.env.OUTCOME_ROUTER_API_KEY}`, 'content-type': 'application/json' };

const quote = await (await fetch(`${base}/v1/quote`, {
  method: 'POST', headers,
  body: JSON.stringify({ outcome_type: 'web_research', input: { question: 'What is the Model Context Protocol?' }, max_price_usd: 0.10 }),
})).json();
console.log('quote', quote);

const bought = await (await fetch(`${base}/v1/buy`, {
  method: 'POST', headers, body: JSON.stringify({ quote_id: quote.quote_id }),
})).json();
console.log('verified', bought.receipt.verified, 'charged', bought.receipt.charged_usd);
console.log(bought.result);
