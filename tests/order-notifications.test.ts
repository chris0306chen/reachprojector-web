import test from 'node:test';
import assert from 'node:assert/strict';
import { POST as testDelivery } from '../src/app/api/admin/email-test/route';
import { orderRecipients, alertPaymentIssue, sendOrderConfirmation, sendShippingNotification } from '../src/lib/order-email';

test('orders and alerts copy both internal inboxes privately, once per recipient', async t => {
  const primary = 'info@reachtronics.com';
  const backup = 'internal@example.org';
  const buyer = 'buyer@example.org';
  const original = process.env;
  process.env = { ...original, ORDER_NOTIFICATION_BCC: backup, RESEND_API_KEY: 'fixture' };
  t.after(() => { process.env = original; });
  const messages: Record<string, unknown>[] = [];
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    messages.push(JSON.parse(String(init.body)));
    return Response.json({ id: 'fixture' });
  });
  const order = { orderId: 'fixture', productName: 'test', customerEmail: buyer };
  await sendOrderConfirmation({ ...order, paymentMethod: 'stripe', amount: '1', currency: 'USD', quantity: 1 });
  await sendShippingNotification({ ...order, shippingMethod: 'test', trackingNumber: 'fixture' });
  await alertPaymentIssue('stripe', 'fixture', 'test');
  const response = await testDelivery();
  assert.equal(response.status, 200);
  assert.ok(!(await response.text()).includes(backup));
  assert.equal(messages.length, 4);
  for (const [index, { to, bcc, ...visible }] of messages.entries()) {
    assert.deepEqual(to, [index >= 2 ? primary : buyer]);
    assert.deepEqual(bcc, index >= 2 ? [backup] : [primary, backup]);
    assert.ok(!JSON.stringify(visible).includes(backup));
  }
  assert.deepEqual(orderRecipients(null), { to: primary, bcc: [backup] });
  assert.deepEqual(orderRecipients(backup.toUpperCase()).bcc, [primary]);
  assert.deepEqual(orderRecipients(primary).bcc, [backup]);
  for (const value of ['', primary, 'invalid', 'x@y.com,z@a.com']) {
    process.env.ORDER_NOTIFICATION_BCC = value;
    assert.deepEqual(orderRecipients(buyer).bcc, [primary]);
    assert.equal(orderRecipients().bcc, undefined);
  }
});
