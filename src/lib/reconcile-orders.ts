import { getSupabaseClient } from '@/storage/database/supabase-client';
import { findUnmatchedCheckouts } from '@/lib/stripe-reconciliation';

export async function reconcileOrders() {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error('Stripe not configured');
  return findUnmatchedCheckouts(secret, async ids => {
    const { data, error } = await getSupabaseClient().from('orders')
      .select('stripe_session_id').in('stripe_session_id', ids);
    if (error) throw error;
    return data.map(row => row.stripe_session_id);
  });
}
