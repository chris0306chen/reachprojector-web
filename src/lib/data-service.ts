import { cache } from 'react';
import { catalogBrand, brandVariants } from '@/lib/catalog-brand';
import { unstable_cache } from 'next/cache';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import type { Product, Category, Scene, Inquiry, InsertInquiry, Order } from '@/storage/database/shared/schema';

const client = getSupabaseClient();

// Public catalog reads are shared across all visitors and invalidate on admin writes
// via revalidateTag('catalog'). Caching them in Next's Data Cache avoids repeating
// Supabase round-trips and SSR work on every request (Active CPU optimization).
const CATALOG_TAGS = ['catalog'];
const CATALOG_REVALIDATE = 3600;

// ============ Categories ============

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    try {
      const { data, error } = await client
        .from('categories')
        .select('id, name, slug, description, image_url, parent_id, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (error) {
        console.warn('[DataService] Failed to fetch categories:', error.message);
        return [];
      }
      return data as Category[];
    } catch (error) {
      console.error('[DataService] getCategories error:', error);
      return [];
    }
  },
  ['catalog:categories'],
  { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
);

const getActiveProductCategoryIds = unstable_cache(
  async () => client.from('products').select('category_id').eq('is_active', true),
  ['catalog:active-product-category-ids'],
  { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
);

export const getStorefrontCategories = cache(async () => {
  const [categories, { data, error }] = await Promise.all([
    getCategories(),
    getActiveProductCategoryIds(),
  ]);
  if (error) {
    console.warn('[DataService] Failed to load active categories:', error.message);
    return [];
  }
  const active = new Set(data.map((item) => item.category_id));
  const parents = new Set(categories.filter((c) => active.has(c.id)).map((c) => c.parent_id));
  return categories.filter((c) => active.has(c.id) || parents.has(c.id));
});

export const getScenes = unstable_cache(
  async (): Promise<Scene[]> => {
    try {
      const { data, error } = await client
        .from('scenes')
        .select('id, name, slug, group_name, description, image_url, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (error) {
        console.warn('[DataService] Failed to fetch scenes:', error.message);
        return [];
      }
      return data as Scene[];
    } catch (error) {
      console.error('[DataService] getScenes error:', error);
      return [];
    }
  },
  ['catalog:scenes'],
  { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
);

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  return unstable_cache(
    async (): Promise<Category | null> => {
      try {
        const { data, error } = await client
          .from('categories')
          .select('id, name, slug, description, image_url')
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle();
        if (error) {
          console.warn('[DataService] Failed to fetch category:', error.message);
          return null;
        }
        return data as Category | null;
      } catch (error) {
        console.error('[DataService] getCategoryBySlug error:', error);
        return null;
      }
    },
    ['catalog:category-by-slug', slug],
    { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
  )();
}

// ============ Products ============

export interface ProductFilters {
  categorySlug?: string;
  sceneSlug?: string;
  categorySlugs?: string[];
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'name' | 'featured';
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function normalizePublicProduct(product: Product): Product {
  product = { ...product, brand: catalogBrand(product.brand, product.slug) };
  if (product.slug === 'vidda-m2-pro-projector' && product.name === 'VIDDA M2 PRO highlighted Projector') {
    const name = 'VIDDA M2 Pro High Brightness Edition';
    return { ...product, name, seo_title: name + ' | REACH PROJECTOR' };
  }
  if (product.slug !== 'awol-valerion-streammaster-plus-2-4k-rgb-triple-laser-projector') return product;
  const name = 'AWOL VisionMaster Plus2';
  const rename = (value: string | null) =>
    value?.replace(/(?:AWOL\s+)?Valerion StreamMaster Plus\s*2\b/gi, name) ?? null;
  return {
    ...product, name, brand: 'AWOL Vision',
    seo_title: name,
    meta_description: rename(product.meta_description),
    short_description: rename(product.short_description),
    description: rename(product.description),
  };
}

export function getProducts(filters: ProductFilters = {}): Promise<ProductListResult> {
  // Free-text search produces unbounded cache keys; query those live instead.
  if (filters.search) {
    return fetchProducts(filters);
  }
  return unstable_cache(
    () => fetchProducts(filters),
    ['catalog:products:v2', JSON.stringify(filters)],
    { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
  )();
}

async function fetchProducts(filters: ProductFilters = {}): Promise<ProductListResult> {
  const {
    categorySlug,
    sceneSlug,
    categorySlugs,
    brand,
    minPrice,
    maxPrice,
    search,
    isBestseller,
    isNewArrival,
    isFeatured,
    sortBy = 'newest',
    page = 1,
    pageSize = 12,
  } = filters;

  let query = client
    .from('products')
    .select('id, name, slug, brand, category_id, price, compare_at_price, images, short_description, stock_status, inventory_quantity, is_bestseller, is_new_arrival, is_featured, created_at, sale_mode:import_data->>sale_mode, profile_mode:import_data->commerce_profile->>sale_mode', { count: 'exact' })
    .eq('is_active', true);

  const requestedCategorySlugs = categorySlugs?.length
    ? categorySlugs
    : categorySlug ? [categorySlug] : [];

  if (requestedCategorySlugs.length) {
    const { data: matchedCategories } = await client
      .from('categories')
      .select('id')
      .in('slug', requestedCategorySlugs);

    const categoryIds = (matchedCategories || []).map((category) => category.id);
    if (categorySlug && categoryIds.length === 1) {
      const { data: children } = await client
        .from('categories')
        .select('id')
        .eq('parent_id', categoryIds[0]);
      categoryIds.push(...(children || []).map((category) => category.id));
    }
    if (categoryIds.length) {
      query = query.in('category_id', categoryIds);
    } else {
      return { products: [], total: 0, page, pageSize, totalPages: 0 };
    }
  }

  if (sceneSlug) {
    const { data: scene } = await client
      .from('scenes')
      .select('id')
      .eq('slug', sceneSlug)
      .eq('is_active', true)
      .maybeSingle();
    if (!scene) return { products: [], total: 0, page, pageSize, totalPages: 0 };

    const { data: links } = await client
      .from('product_scenes')
      .select('product_id')
      .eq('scene_id', scene.id);
    const productIds = (links || []).map((link) => link.product_id);
    if (!productIds.length) return { products: [], total: 0, page, pageSize, totalPages: 0 };
    query = query.in('id', productIds);
  }

  if (brand) {
    // Match the catalog label before counting and paging, including legacy Hisense records.
    const label = catalogBrand(brand);
    if (label === 'VIDDA') {
      const variants = brandVariants('VIDDA').map(value => `"${value}"`).join(',');
      query = query.or(`brand.in.(${variants}),and(brand.eq.Hisense,slug.ilike.*vidda*)`);
    } else if (label === 'Hisense') {
      query = query.eq('brand', 'Hisense').not('slug', 'ilike', '%vidda%');
    } else {
      query = query.in('brand', brandVariants(brand));
    }
  }
  if (minPrice !== undefined) {
    query = query.gte('price', minPrice.toString());
  }
  if (maxPrice !== undefined) {
    query = query.lte('price', maxPrice.toString());
  }
  if (search) {
    const safeSearch = search.replace(/[,%()]/g, ' ').trim();
    if (safeSearch) {
      query = query.or(`name.ilike.%${safeSearch}%,brand.ilike.%${safeSearch}%,model.ilike.%${safeSearch}%`);
    }
  }
  if (isBestseller) {
    query = query.eq('is_bestseller', true);
  }
  if (isNewArrival) {
    query = query.eq('is_new_arrival', true);
  }
  if (isFeatured) {
    query = query.eq('is_featured', true);
  }

  switch (sortBy) {
    case 'featured':
      query = query.order('is_featured', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false }).order('id');
      break;
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'name':
      query = query.order('name', { ascending: true });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) {
    console.warn('[DataService] Failed to fetch products:', error.message);
    throw new Error('Unable to load catalog');
  }

  const total = count ?? 0;
  return {
    products: data.map(publicCard),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

function publicCard(row: Partial<Product> & { sale_mode: unknown; profile_mode: unknown }) {
  const { sale_mode, profile_mode, ...product } = row;
  const mode = profile_mode || sale_mode;
  return normalizePublicProduct({
    ...product, import_data: { sale_mode: mode },
    ...(mode === 'quote_only' ? { price: '0', compare_at_price: null } : {}),
  } as Product);
}

export function getProductBySlug(slug: string): Promise<Product | null> {
  return unstable_cache(
    () => fetchProductBySlug(slug),
    ['catalog:product-by-slug:v2', slug],
    { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
  )();
}

async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    if (error) {
      console.warn('[DataService] Failed to fetch product:', error.message);
      throw error;
    }
    if (!data) return null;
    const importData = data.import_data && typeof data.import_data === "object"
      ? data.import_data as Record<string, unknown>
      : {};
    const mediaBackup = importData.admin_media_backup && typeof importData.admin_media_backup === "object"
      ? importData.admin_media_backup as Record<string, unknown>
      : {};
    return normalizePublicProduct({
      ...data,
      images: Array.isArray(data.images) && data.images.length
        ? data.images
        : Array.isArray(mediaBackup.images) ? mediaBackup.images : [],
      detail_content: data.detail_content || mediaBackup.detail_content || importData.detail_content,
    } as Product);
  } catch (error) {
    console.error('[DataService] getProductBySlug error:', error);
    throw error;
  }
}

export function getRelatedProducts(productId: string, categoryId: string, limit = 4): Promise<Product[]> {
  return unstable_cache(
    () => fetchRelatedProducts(productId, categoryId, limit),
    ['catalog:related-products:v2', productId, categoryId, String(limit)],
    { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
  )();
}

async function fetchRelatedProducts(productId: string, categoryId: string, limit = 4): Promise<Product[]> {
  try {
    const { data, error } = await client
      .from('products')
      .select('id, name, slug, brand, price, images, short_description, stock_status, inventory_quantity, sale_mode:import_data->>sale_mode, profile_mode:import_data->commerce_profile->>sale_mode')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .neq('id', productId)
      .limit(limit);
    if (error) {
      console.warn('[DataService] Failed to fetch related products:', error.message);
      return [];
    }
    return data.map(publicCard);
  } catch (error) {
    console.error('[DataService] getRelatedProducts error:', error);
    return [];
  }
}

export const getBrands = unstable_cache(
  async (): Promise<string[]> => {
    try {
      const { data, error } = await client
        .from('products')
        .select('brand,slug')
        .eq('is_active', true)
        .order('brand');
      if (error) {
        console.warn('[DataService] Failed to fetch brands:', error.message);
        return [];
      }
      const brands = [...new Set(data.map((p: { brand: string; slug: string }) => catalogBrand(p.brand, p.slug)))];
      return brands.sort();
    } catch (error) {
      console.error('[DataService] getBrands error:', error);
      return [];
    }
  },
  ['catalog:brands:v2'],
  { tags: CATALOG_TAGS, revalidate: CATALOG_REVALIDATE }
);

// ============ Inquiries ============

export async function createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
  const { data, error } = await client
    .from('inquiries')
    .insert(inquiry)
    .select()
    .single();
  if (error) throw new Error(`Failed to create inquiry: ${error.message}`);
  return data as Inquiry;
}

// ============ Orders ============

export interface CreateOrderInput {
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  amount: string;
  currency: string;
  payer_email: string | null;
  payer_name: string | null;
  paypal_order_id: string | null;
  stripe_session_id?: string | null;
  stripe_payment_intent_id?: string | null;
  airwallex_intent_id: string | null;
  payment_method: string;
  payment_status?: string;
  country?: string | null;
  shipping_method?: string | null;
  shipping_cost?: string | null;
  customer_phone?: string | null;
  shipping_address?: string | null;
  status: string;
}

export async function createOrder(order: CreateOrderInput): Promise<Order> {
  const { data, error } = await client
    .from('orders')
    .insert(order)
    .select()
    .single();
  if (error) throw new Error(`Failed to create order: ${error.message}`);
  return data as Order;
}

export async function createPaidOrder(order: CreateOrderInput): Promise<Order> {
  const { data, error } = await client.rpc('create_paid_order_and_decrement_inventory', {
    p_order: order,
  });
  if (error) throw new Error(`Failed to create paid order: ${error.message}`);
  return data as Order;
}

export async function getOrderByPayPalId(paypalOrderId: string): Promise<Order | null> {
  const { data, error } = await client
    .from('orders')
    .select('*')
    .eq('paypal_order_id', paypalOrderId)
    .maybeSingle();
  if (error) throw new Error(`Failed to fetch order: ${error.message}`);
  return data as Order | null;
}

export async function getOrderByStripeSessionId(stripeSessionId: string): Promise<Order | null> {
  const { data, error } = await client
    .from('orders')
    .select('*')
    .eq('stripe_session_id', stripeSessionId)
    .maybeSingle();
  if (error) throw new Error(`Failed to fetch Stripe order: ${error.message}`);
  return data as Order | null;
}

export async function updateOrderStatusByStripePaymentIntent(
  paymentIntentId: string,
  status: string
): Promise<Order | null> {
  const { data, error } = await client
    .from('orders')
    .update({ status, payment_status: status, updated_at: new Date().toISOString() })
    .eq('stripe_payment_intent_id', paymentIntentId)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to update Stripe order: ${error.message}`);
  return data as Order | null;
}

export async function refundStripeOrderAndRestoreInventory(paymentIntentId: string): Promise<Order | null> {
  const { data, error } = await client.rpc('refund_order_and_restore_inventory', {
    p_stripe_payment_intent_id: paymentIntentId,
  });
  if (error) throw new Error(`Failed to restore refunded inventory: ${error.message}`);
  return data as Order | null;
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const { data, error } = await client
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(`Failed to update order: ${error.message}`);
  return data as Order;
}

export async function updateOrderStatusByPayPalId(paypalOrderId: string, status: string): Promise<Order | null> {
  const { data, error } = await client
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('paypal_order_id', paypalOrderId)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to update PayPal order: ${error.message}`);
  return data as Order | null;
}

export async function refundPayPalOrderAndRestoreInventory(paypalOrderId: string): Promise<Order | null> {
  const { data, error } = await client.rpc('refund_paypal_order_and_restore_inventory', {
    p_paypal_order_id: paypalOrderId,
  });
  if (error) throw new Error(`Failed to restore refunded PayPal inventory: ${error.message}`);
  return data as Order | null;
}
