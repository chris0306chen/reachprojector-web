type Session = {
  id: string;
  payment_status: string;
  mode: string;
  metadata?: { product_id?: string; country_code?: string };
  client_reference_id?: string;
};

// Read-only: a missing row is a signal for review, never permission to ship or capture.
export async function findUnmatchedCheckouts(
  secret: string,
  lookup: (ids: string[]) => Promise<string[]>,
  request = fetch,
) {
  const params = new URLSearchParams({
    status: 'complete', limit: '100',
    'created[gte]': String(Math.floor(Date.now() / 1000) - 7 * 86400),
  });
  const missing: string[] = [];
  const signal = AbortSignal.timeout(10000);
  for (let page = 0; page < 10; page++) {
    const res = await request(`https://api.stripe.com/v1/checkout/sessions?${params}`, {
      headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store', redirect: 'error', signal,
    });
    if (!res.ok) throw new Error('Stripe reconciliation unavailable');
    const body: { data: Session[]; has_more: boolean } = await res.json();
    const ids = body.data.filter(s => s.mode === 'payment' && s.payment_status === 'paid'
      && s.metadata?.product_id && s.client_reference_id === s.metadata.product_id
      && s.metadata.country_code).map(s => s.id);
    if (ids.length) {
      const saved = new Set(await lookup(ids));
      for (const id of ids) if (!saved.has(id)) missing.push(id.slice(-8));
    }
    if (body.has_more === false) return missing;
    params.set('starting_after', body.data[body.data.length - 1].id);
  }
  throw new Error('Reconciliation incomplete');
}
