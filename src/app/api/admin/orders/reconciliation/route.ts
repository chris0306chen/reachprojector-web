import { getSupabaseClient } from '@/storage/database/supabase-client';
import { findUnmatchedCheckouts } from '@/lib/stripe-reconciliation';

// /api/admin/orders/* is restricted to the orders permission by middleware.
export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  try {
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) throw new Error('Stripe not configured');
    const missing = await findUnmatchedCheckouts(secret, async ids => {
      const { data, error } = await getSupabaseClient().from('orders')
        .select('stripe_session_id').in('stripe_session_id', ids);
      if (error) throw error;
      return data.map(row => row.stripe_session_id);
    });
    return Response.json({ missing }, { headers });
  } catch {
    return Response.json({ error: 'Reconciliation unavailable' }, { status: 503, headers });
  }
}
