import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as crypto from 'node:crypto';
import ts from 'typescript';
import * as labels from '../src/lib/shipping-label';
import * as address from '../src/lib/order-address';

// Exercise the real route with synthetic signed events and no external transports.
function harness(failure: 'db' | 'mail' | 'none') {
  const secret = 'fixture-only';
  let saved = false;
  const notices: string[] = [];
  const api: { POST?: (req: unknown) => Promise<Response> } = {};
  const modules: Record<string, unknown> = {
    'node:crypto': crypto, 'next/server': { NextResponse: { json: Response.json } },
    '@/lib/shipping-label': labels, '@/lib/order-address': address,
    '@/lib/checkout': { getCheckoutItem: async () => ({ id: 'a', name: 'test', total: '5', currency: 'USD', quantity: 1 }) },
    '@/lib/shipping': { getShippingQuote: async () => ({ mode: 'automatic', shippingCost: 0, currency: 'USD' }) },
    '@/lib/data-service': {
      getOrderByStripeSessionId: async () => saved,
      createPaidOrder: async () => {
        if (failure === 'db') throw new Error('db unavailable');
        saved = true;
        return { order_id: 'fixture' };
      },
    },
    '@/lib/order-email': {
      sendOrderConfirmation: async () => {
        await new Promise(resolve => setImmediate(resolve));
        if (failure === 'mail') throw new Error('offline');
        notices.push('confirmed');
      },
      alertPaymentIssue: async (_: string, ref: string, reason: string) => {
        assert.equal(ref, 'evt_fixture');
        notices.push(reason);
      },
    },
  };
  const source = readFileSync('src/app/api/stripe/webhook/route.ts', 'utf8');
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, {
    exports: api, require: (key: string) => modules[key], console, Buffer, process: { env: { STRIPE_WEBHOOK_SECRET: secret } },
  });
  function send(sig?: string, type = 'checkout.session.async_payment_succeeded', payment_status = 'paid') {
    const payload = JSON.stringify({ id: 'evt_fixture', type, data: { object: {
      id: 'cs_test_fixture', payment_status, amount_total: 500, currency: 'usd',
      metadata: { product_id: 'a', country_code: 'US', quantity: '1' },
      shipping_details: { name: 'Fixture', address: { country: 'US', line1: 'Fixture', city: 'Fixture' } },
    } } });
    const t = Math.floor(Date.now() / 1000);
    const signature = crypto.createHmac('sha256', secret).update(t + '.' + payload).digest('hex');
    return api.POST!({
      headers: new Headers({ 'stripe-signature': 't=' + t + ',v1=' + (sig ?? signature) }), text: async () => payload,
    });
  }
  return { notices, send, saved: () => saved };
}

test('unpaid checkout waits for settlement, failed payments never fulfill, repeated success confirms once', async () => {
  for (const delayed of [true, false]) {
    const app = harness('none');
    const complete = 'checkout.session.completed';
    if (delayed) {
      await app.send(undefined, complete, 'unpaid');
      assert.equal(app.saved(), false);
      assert.deepEqual(app.notices, []);
    }
    await app.send(undefined, delayed ? 'checkout.session.async_payment_succeeded' : complete);
    await app.send();
    assert.equal(app.saved(), true);
    assert.deepEqual(app.notices, ['confirmed']);
  }
  const failed = harness('none');
  await failed.send(undefined, 'checkout.session.async_payment_failed', 'unpaid');
  assert.equal(failed.saved(), false);
  assert.deepEqual(failed.notices, []);
});

test('unverified callbacks cannot trigger mail; paid database failures alert and permit retry', async () => {
  const app = harness('db');
  assert.equal((await app.send('invalid')).status, 401);
  assert.deepEqual(app.notices, []);
  assert.equal((await app.send()).status, 503);
  assert.deepEqual(app.notices, ['Paid checkout not confirmed in orders']);
});

test('delivery finishes before success and retries do not send twice, including after a mail failure', async () => {
  for (const failure of ['none', 'mail'] as const) {
    const app = harness(failure);
    assert.equal((await app.send()).status, 200);
    assert.deepEqual(app.notices, [failure === 'mail' ? 'Order saved but confirmation failed' : 'confirmed']);
    assert.equal((await app.send()).status, 200);
    assert.equal(app.notices.length, 1);
  }
});
