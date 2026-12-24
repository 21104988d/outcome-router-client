export class OutcomeRouter {
  constructor({ apiKey, baseUrl = 'https://api.outcomerouter.example' } = {}) {
    if (!apiKey) throw new Error('apiKey is required');
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async #post(path, body) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `OutcomeRouter request failed: ${res.status}`);
    return data;
  }

  quoteOutcome(request) {
    return this.#post('/v1/quote', request);
  }

  buyOutcome(request) {
    return this.#post('/v1/buy', request);
  }

  async #get(path) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: { authorization: `Bearer ${this.apiKey}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `OutcomeRouter request failed: ${res.status}`);
    return data;
  }

  getUsage() { return this.#get('/v1/usage'); }
  listBundles() { return this.#get('/v1/bundles'); }
  quoteBundle(request) { return this.#post('/v1/bundles/quote', request); }
  buyBundle(request) { return this.#post('/v1/bundles/buy', request); }
  listReceipts() { return this.#get('/v1/receipts'); }
  getReceipt(receiptId) { return this.#get(`/v1/receipts/${receiptId}`); }
}
