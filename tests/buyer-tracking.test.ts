import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { POST as lookup } from '../src/app/api/orders/lookup/route';
import { PUT as ship } from '../src/app/api/admin/orders/[id]/ship/route';
import { sendOrderConfirmation } from '../src/lib/order-email';
import { POST as runJob } from '../src/app/api/jobs/reconcile-orders/route';

test('buyer receives tracking links and can look up a mixed-case order before and after shipment', async t => {
  const orderId = 'ORD-STRIPE-9x0aQz10_Foo';
  const email = 'buyer@example.invalid';
  const row = { id: '1', order_id: orderId, payer_email: email, product_name: 'Fixture',
    payment_status: 'paid', status: 'preparing', tracking_number: null, shipping_address: 'Private' };
  const mails: {html:string; to:string[]}[] = [];
  const env = process.env;
  process.env = { ...env, SUPABASE_URL: 'https://test.invalid', SUPABASE_KEY: 'fixture', SUPABASE_SERVICE_ROLE_KEY: 'fixture', RESEND_API_KEY: 'fixture' };
  t.after(() => { process.env = env; });
  t.mock.method(globalThis, 'fetch', async (url: string, opts: RequestInit) => {
    const u = new URL(url);
    if (u.hostname === 'api.resend.com') {
      mails.push(JSON.parse(String(opts.body)));
      return Response.json({id:'mail'});
    }
    assert.equal(u.hostname, 'test.invalid');
    const params = u.searchParams;
    if (params.has('order_id')) assert.equal(params.get('order_id'), 'eq.' + orderId);
    if (opts.method === 'PATCH') Object.assign(row, JSON.parse(String(opts.body)));
    const fields = params.get('select');
    const result = fields && fields !== '*' ? Object.fromEntries(Object.entries(row).filter(([k]) => fields.split(',').includes(k))) : row;
    return Response.json(new Headers(opts.headers).get('accept')?.includes('object') ? result : [result]);
  });
  const request = (body: object) => new NextRequest('https://test.invalid', {method:'POST', body:JSON.stringify(body)});
  await sendOrderConfirmation({orderId, productName:'Fixture', quantity:1, amount:'5', currency:'USD', customerEmail:email, paymentMethod:'stripe'});
  const wrong = await lookup(request({orderId,email:'wrong@example.invalid'}));
  assert.equal(wrong.status, 404);
  assert.deepEqual(await wrong.json(), {error:'Order not found'});
  const before = (await (await lookup(request({orderId,email}))).json()).order;
  assert.equal(before.status, 'preparing');
  assert.equal(before.tracking_number, null);
  assert.equal(before.payer_email, undefined);
  assert.equal(before.shipping_address, undefined);
  const dispatch = () => ship(request({tracking_number:'TRACK-123', shipping_method:'Air'}), {params:Promise.resolve({id:'1'})});
  assert.equal((await dispatch()).status, 200);
  assert.equal((await dispatch()).status, 409);
  const after = (await (await lookup(request({orderId,email:email.toUpperCase()}))).json()).order;
  assert.equal(after.status, 'shipped');
  assert.equal(after.tracking_number, 'TRACK-123');
  assert.equal(mails.length, 2);
  for (const mail of mails) {
    assert.deepEqual(mail.to, [email]);
    assert.ok(mail.html.includes(orderId));
    assert.ok(mail.html.includes('href="https://www.reachprojector.com/en/order-lookup"'));
    assert.ok(!mail.html.includes(email));
  }
  assert.ok(mails[1].html.includes('TRACK-123'));
});

test('scheduled reconciliation rejects anonymous or malformed credentials', async () => {
  for (const authorization of ['', 'Bearer invalid']) {
    assert.equal((await runJob(new Request('https://test.invalid', {headers:{authorization}}))).status, 401);
  }
});
