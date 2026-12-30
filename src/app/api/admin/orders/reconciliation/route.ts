import { reconcileOrders } from '@/lib/reconcile-orders';

// /api/admin/orders/* is restricted to the orders permission by middleware.
export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  try {
    const missing = await reconcileOrders();
    return Response.json({ missing }, { headers });
  } catch {
    return Response.json({ error: 'Reconciliation unavailable' }, { status: 503, headers });
  }
}
