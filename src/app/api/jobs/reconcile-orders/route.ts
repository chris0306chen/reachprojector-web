import { createRemoteJWKSet, jwtVerify } from 'jose';
import { reconcileOrders } from '@/lib/reconcile-orders';
import { sendEmail } from '@/lib/email';
import { orderRecipients } from '@/lib/order-email';

const issuer = 'https://token.actions.githubusercontent.com';
const keys = createRemoteJWKSet(new URL(issuer + '/.well-known/jwks'));
const workflow = 'chris0306chen/reachprojector-web/.github/workflows/reconcile-orders.yml@refs/heads/main';

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return new Response(null, { status: 401 });
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer, audience: 'https://www.reachprojector.com/api/jobs/reconcile-orders',
      algorithms: ['RS256'], maxTokenAge: '5m', requiredClaims: ['exp'],
    });
    if (payload.repository_id !== '1301129747' || payload.repository_owner_id !== '305312626'
      || payload.workflow_ref !== workflow || payload.ref !== 'refs/heads/main'
      || !['schedule', 'workflow_dispatch'].includes(String(payload.event_name))) {
      return new Response(null, { status: 403 });
    }
  } catch {
    return new Response(null, { status: 401 });
  }

  let missing: string[] | undefined;
  try {
    missing = await reconcileOrders();
    if (!missing.length) return new Response(null, { status: 204 });
  } catch {
    // Incomplete checks must not be reported as a clean reconciliation.
  }
  try {
    const reason = missing ? 'Paid Stripe checkout missing from orders' : 'Stripe reconciliation unavailable';
    await sendEmail({
      ...orderRecipients(),
      subject: '[REACH] ' + reason,
      idempotencyKey: 'reconciliation/' + new Date().toISOString().slice(0, 10) + '/' + (missing?.length ?? 'offline'),
      html: `<p>${reason}. Check the last seven days in Stripe and <a href="https://www.reachprojector.com/admin/orders">website orders</a>. Verify before shipping. Do not charge again.</p>`,
    });
  } catch {
    return new Response(null, { status: 502 });
  }
  return new Response(null, { status: missing ? 409 : 503 });
}
