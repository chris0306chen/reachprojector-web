// Only the disposable Postgres service created by the CI job. No credentials from .env.
const assert = require('node:assert/strict');
const { Client } = require('pg');
const db = new Client({ connectionString: 'postgres://postgres:isolated-test-only@127.0.0.1:55477/payment_sandbox' });
async function run() {
  await db.connect();
  assert.equal((await db.query('SELECT current_database() AS db')).rows[0].db, 'payment_sandbox');
  const product = '11111111-1111-4111-8111-111111111111';
  const order = { order_id: 'fixture-only', stripe_session_id: 'cs_test_fixture',
    stripe_payment_intent_id: 'pi_test_fixture', payment_method: 'stripe', payment_status: 'paid',
    product_id: product, product_name: 'CI fixture', amount: '20.00', currency: 'USD',
    quantity: 2, shipping_cost: '0.00', shipping_method: 'x'.repeat(110), status: 'preparing' };
  for (let i = 0; i < 2; i++) {
    await db.query('SELECT public.create_paid_order_and_decrement_inventory($1::jsonb)', [order]);
  }
  assert.equal((await db.query('SELECT COUNT(*)::int AS n FROM orders')).rows[0].n, 1);
  assert.equal((await db.query('SELECT inventory_quantity AS n FROM products WHERE id=$1', [product])).rows[0].n, 8);
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => db.end());
