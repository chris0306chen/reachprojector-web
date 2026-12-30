import { unstable_cache } from 'next/cache';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import type { Product } from '@/storage/database/shared/schema';
import { quoteFromRates, type ParcelRate } from '@/lib/shipping';

// One shared rate lookup, not one request per product, locale or destination.
const publishedRates = unstable_cache(async (today: string) => {
  const { data, error } = await getSupabaseClient().from('shipping_templates')
    .select('id,name,method,trade_terms,currency,product_ids,country_code,min_weight_kg,max_weight_kg,base_weight_kg,base_fee,increment_weight_kg,increment_fee,minimum_fee,volumetric_divisor,estimated_days_min,estimated_days_max')
    .eq('shipping_class', 'parcel').eq('is_active', true)
    .in('trade_terms', ['DDP', 'DAP', 'SHIPPING_INCLUDED'])
    .lte('valid_from', today).gte('valid_to', today)
    .order('trade_terms', { ascending: true }).order('base_fee', { ascending: true });
  if (error) throw error;
  return data as ParcelRate[];
}, ['catalog:published-rates'], { tags: ['catalog', 'shipping'], revalidate: 3600 });

export async function productShippingRates(product: Product) {
  if (product.shipping_quote_required || product.shipping_class !== 'parcel' || product.package_count !== 1) return [];
  try {
    const rows = await publishedRates(new Date().toISOString().slice(0, 10));
    const destinations = new Map<string, ParcelRate[]>();
    for (const row of rows) {
      if (!/^[A-Z]{2}$/.test(row.country_code)) continue;
      const group = destinations.get(row.country_code) || [];
      group.push(row);
      destinations.set(row.country_code, group);
    }
    return Array.from(destinations).flatMap(([country, rates]) => {
      const quote = quoteFromRates(product, country, 1, rates);
      return quote.mode === 'automatic' && quote.currency === product.currency
        ? [{ country, cost: quote.shippingCost }] : [];
    });
  } catch {
    console.warn('Product shipping metadata unavailable');
    return [];
  }
}
