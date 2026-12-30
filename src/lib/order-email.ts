import { sendEmail } from '@/lib/email';

const businessEmail = 'info@reachtronics.com';

export function orderRecipients(customerEmail?: string | null) {
  const to = customerEmail && validEmail(customerEmail) ? customerEmail : businessEmail;
  const backup = process.env.ORDER_NOTIFICATION_BCC?.trim().toLowerCase();
  const copies = [businessEmail];
  if (backup && validEmail(backup) && !/[<>,;]/.test(backup) && backup !== businessEmail) {
    copies.push(backup);
  }
  const bcc = copies.filter(address => address !== to.toLowerCase());
  return { to, bcc: bcc.length ? bcc : undefined };
}

const trackingLink = `
  <p><a href="https://www.reachprojector.com/en/order-lookup" style="display:inline-block;background:#0f172a;color:white;padding:12px 20px;border-radius:6px;text-decoration:none">Track Order</a></p>
  <p>Copy the order number above exactly as shown and enter the email used for payment. No account is needed.</p>`;

// Only call after provider authentication. No address, customer or checkout token in alerts.
export async function alertPaymentIssue(provider: 'stripe' | 'paypal', reference: string, reason: string) {
  const ref = reference.replace(/[^a-zA-Z0-9_-]/g, '').slice(-48);
  console.error('Payment requires review:', provider, ref, reason);
  try {
    await sendEmail({
      ...orderRecipients(),
      idempotencyKey: `payment-review/${provider}/${ref}/${reason}`,
      subject: `[REACH] ${provider} payment needs review: ${ref}`,
      html: `<p>${escapeHtml(reason)} — ${provider} reference: ${ref}</p><p>Compare the payment dashboard with the website orders before fulfillment. Do not charge the buyer again.</p>`,
    });
  } catch {
    console.error('Payment review email failed:', provider, ref);
  }
}

interface OrderConfirmationInput {
  orderId: string;
  productName: string;
  quantity: number;
  amount: string;
  currency: string;
  customerEmail: string | null;
  paymentMethod: 'paypal' | 'stripe';
  shippingMethod?: string;
  shippingAddress?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function validEmail(value: string | null): value is string {
  return Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
}

export async function sendOrderConfirmation(input: OrderConfirmationInput): Promise<void> {
  const method = input.paymentMethod === 'stripe' ? 'Card (Stripe)' : 'PayPal';
  const paymentEntityDisclosure = input.paymentMethod === 'stripe'
    ? 'Card payments are processed by HK REACH SOURCING LIMITED through Stripe.'
    : '';
  const seller = input.paymentMethod === 'paypal' ? 'Quanzhou Reach Technology Co., Ltd.' : '';

  await sendEmail({
    ...orderRecipients(input.customerEmail),
    idempotencyKey: `order-confirmation/${input.orderId}`,
    replyTo: businessEmail,
    subject: `REACH PROJECTOR order confirmation ${input.orderId}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#0f172a">
        <h1 style="font-size:22px">Payment received</h1>
        <p>Thank you for your order. We have received your payment and will contact you with fulfillment details.</p>
        <table style="width:100%;border-collapse:collapse;margin:24px 0">
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Order</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.orderId)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Product</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.productName)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Quantity</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${input.quantity}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Paid</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.currency)} ${escapeHtml(input.amount)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Payment method</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${method}</td></tr>
          ${input.shippingMethod ? `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Shipping</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.shippingMethod)}</td></tr>` : ''}
          ${input.shippingAddress ? `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Delivery address</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:pre-line">${escapeHtml(input.shippingAddress)}</td></tr>` : ''}
          ${paymentEntityDisclosure ? `<tr><td style="padding:8px">Payment processing</td><td style="padding:8px">${paymentEntityDisclosure}</td></tr>` : `<tr><td style="padding:8px">Seller</td><td style="padding:8px">${seller}</td></tr>`}
        </table>
        ${trackingLink}
        <p>Questions? Reply to this email or contact ${businessEmail}.</p>
      </div>
    `,
  });
}

interface ShippingNotificationInput {
  orderId: string;
  productName: string;
  customerEmail: string | null;
  shippingMethod: string;
  trackingNumber: string;
}

export async function sendShippingNotification(input: ShippingNotificationInput): Promise<void> {
  await sendEmail({
    ...orderRecipients(input.customerEmail),
    replyTo: businessEmail,
    subject: `REACH PROJECTOR order shipped ${input.orderId}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#0f172a">
        <h1 style="font-size:22px">Your order has shipped</h1>
        <p>Your ${escapeHtml(input.productName)} order is on its way.</p>
        <table style="width:100%;border-collapse:collapse;margin:24px 0">
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Order</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.orderId)}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #e2e8f0">Shipping method</td><td style="padding:8px;border-bottom:1px solid #e2e8f0">${escapeHtml(input.shippingMethod)}</td></tr>
          <tr><td style="padding:8px">Tracking number</td><td style="padding:8px">${escapeHtml(input.trackingNumber)}</td></tr>
        </table>
        ${trackingLink}
        <p>Use the carrier's official tracking website or reply to this email if you need assistance.</p>
      </div>
    `,
  });
}
