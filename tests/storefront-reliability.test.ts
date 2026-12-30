import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogBrand, brandVariants } from '../src/lib/catalog-brand';
import { shippingExpiry } from '../src/lib/shipping-expiry';
import { findUnmatchedCheckouts } from '../src/lib/stripe-reconciliation';
import { generateProductSchema, generateItemListSchema } from '../src/lib/seo';

test('only real offers advertise calculated shipping; no manufactured reviews or MPN', () => {
  const product = { name: 'Fixture', image: '/img', brand: 'Test', sku: 'internal', category: 'test',
    description: 'Fixture', availability: 'in_stock' as const, currency: 'USD', price: 120, locale: 'ru',
    shippingRates: [{ country: 'US', cost: 0 }, { country: 'GB', cost: 25.5 }] };
  const schema = generateProductSchema(product);
  assert.deepEqual(schema.offers?.shippingDetails?.map(r => r.shippingRate.value), [0, 25.5]);
  assert.match(schema.offers!.hasMerchantReturnPolicy.merchantReturnLink, /ru\/returns-refunds$/);
  for (const key of ['review', 'aggregateRating', 'mpn']) assert.equal(key in schema, false);
  assert.equal('offers' in generateProductSchema({ ...product, includeOffer: false }), false);
  assert.equal('offers' in generateItemListSchema([{name:'fixture',slug:'fixture',price:0}], 'ru').itemListElement[0], false);
});

test('brand consolidation keeps VIDDA separate from Hisense and preserves old spellings', () => {
  assert.equal(catalogBrand('Hisense / VIDDA'), 'VIDDA');
  assert.equal(catalogBrand('Hisense'), 'Hisense');
  assert.equal(catalogBrand('Hisense', 'hisense-vidda-c5-master-4k-laser-projector'), 'VIDDA');
  assert.equal(catalogBrand('Hisense', 'hisense-px4-pro-4k-triple-laser-ust-projector'), 'Hisense');
  assert.ok(brandVariants('VIDDA').includes('HISENSE VIDDA'));
  assert.deepEqual(brandVariants('AWOL Vision'), ['AWOL', 'AWOL Vision']);
});

test('rate expiry warning excludes inactive rules and uninterrupted renewals', () => {
  const rate = { is_active: true, valid_from: '2026-01-01', valid_to: '2027-01-01',
    shipping_class: 'parcel', trade_terms: 'DDP', country_code: 'US' };
  const result = shippingExpiry([rate, { ...rate, country_code: 'CA' },
    { ...rate, valid_from: '2027-01-02', valid_to: '2027-03-01' },
    { ...rate, is_active: false, country_code: 'FR' },
    { ...rate, country_code: 'CA', trade_terms: 'SHIPPING_INCLUDED', valid_to: '2027-03-01' },
  ], Date.parse('2026-12-29'));
  assert.deepEqual(result, { count: 2, first: '2027-01-01', atRisk: ['CA'] });
});

test('check all Stripe pages, ignore unrelated and unpaid sessions, expose only suffixes', async () => {
  const session = { id: 'cs_test_paid_12345678', mode: 'payment', payment_status: 'paid',
    metadata: { product_id: 'a', country_code: 'US' }, client_reference_id: 'a' };
  const saved = 'cs_test_saved';
  const result = await findUnmatchedCheckouts('test', async () => [saved], async url => {
    const next = new URL(String(url)).searchParams.get('starting_after');
    return next ? Response.json({ data: [session], has_more: false }) : Response.json({
      data: [{ ...session, metadata: {} }, { ...session, payment_status: 'unpaid' }, { ...session, id: saved }],
      has_more: true,
    });
  });
  assert.deepEqual(result, ['12345678']);
  await assert.rejects(findUnmatchedCheckouts('test', async () => [], async () => new Response(null, {status: 503})));
});
