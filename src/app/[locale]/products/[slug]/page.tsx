import { cleanPublicProductText } from '@/lib/public-product-copy';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductBySlug, getRelatedProducts, getCategories } from '@/lib/data-service';
import { ProductDetailClient } from './product-detail-client';
import PricingRFQWrapper from '@/components/b2b/PricingRFQWrapper';
import { buildLocalizedAlternates, generateProductSchema, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo';
import { getPublicProductReviews } from '@/lib/reviews';
import { normalizeProductDetail } from '@/lib/product-detail';
import { getProductCommerceProfile } from '@/lib/product-commerce';
import { productShippingRates } from '@/lib/product-shipping-schema';
import { getTranslations } from 'next-intl/server';

export const dynamic = 'force-dynamic';

interface ProductDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function localizedProduct(locale: string, slug: string) {
  const raw = await getProductBySlug(slug);
  if (!raw) return null;
  const product = {
    ...raw,
    ...(getProductCommerceProfile(raw.import_data).saleMode === 'quote_only' ? { price: '0', compare_at_price: null } : {}),
    description: cleanPublicProductText(raw.description),
    short_description: cleanPublicProductText(raw.short_description),
    meta_description: cleanPublicProductText(raw.meta_description),
  };
  if (locale !== 'ru') return product;
  const t = await getTranslations({ locale, namespace: 'products.items' });
  if (!t.has(`${slug}.name`) || !t.has(`${slug}.shortDescription`)) return product;
  const name = t(`${slug}.name`);
  const summary = t(`${slug}.shortDescription`);
  return {
    ...product, name, seo_title: `${name} | REACH PROJECTOR`,
    meta_description: summary, short_description: summary,
    description: t.has(`${slug}.description`) ? t(`${slug}.description`) : product.description,
  };
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await localizedProduct(locale, slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.seo_title || `${product.name} - ${product.brand}`,
    description: product.meta_description || product.short_description || `${product.name} by ${product.brand}.`,
    alternates: buildLocalizedAlternates(locale, `/products/${product.slug}`),
    openGraph: {
      title: `${product.name} - ${product.brand} | REACH PROJECTOR`,
      description: product.short_description || '',
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { locale, slug } = await params;
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const product = await localizedProduct(locale, slug);
  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(product.id, product.category_id);
  const categories = await getCategories();
  const category = categories.find((c) => c.id === product.category_id);
  let publicReviews = [];
  try {
    publicReviews = await getPublicProductReviews(product.id);
  } catch {
    publicReviews = [];
  }
  const structuredDetail = normalizeProductDetail(product.detail_content);
  const geoContent = product.import_data && typeof product.import_data === "object"
    ? (product.import_data as { geo_content?: { faq?: Array<{ question: string; answer: string }> } }).geo_content
    : undefined;
  const verifiedFaq = Array.isArray(geoContent?.faq) ? geoContent.faq : [];
  const commerceProfile = getProductCommerceProfile(product.import_data);
  const hasRetailOffer = commerceProfile.saleMode !== 'quote_only' && Number(product.price) > 0;
  const reviewRatings = publicReviews.filter((review) => typeof review.product_rating === 'number');
  const averageRating = reviewRatings.length > 0
    ? reviewRatings.reduce((sum, review) => sum + (review.product_rating || 0), 0) / reviewRatings.length
    : undefined;
  const shippingRates = hasRetailOffer ? await productShippingRates(product) : [];

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm">
            <Link href={`/${locale}`} className="text-slate-500 hover:text-slate-900 transition-colors">{nav('home')}</Link>
            <span className="text-slate-300">/</span>
            <Link href={`/${locale}/products`} className="text-slate-500 hover:text-slate-900 transition-colors">{nav('products')}</Link>
            <span className="text-slate-300">/</span>
            {category && (
              <>
                <Link href={`/${locale}/products?category=${category.slug}`} className="text-slate-500 hover:text-slate-900 transition-colors">
                  {category.name}
                </Link>
                <span className="text-slate-300">/</span>
              </>
            )}
            <span className="text-slate-900 font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>
      </div>

      <ProductDetailClient
        publicReviews={publicReviews}
        product={{ ...product, import_data: { commerce_profile: {
          sale_mode: commerceProfile.saleMode,
          market_version: commerceProfile.marketVersion,
          system_language: commerceProfile.systemLanguage,
          streaming_setup: commerceProfile.streamingSetup,
          plug_and_voltage: commerceProfile.plugAndVoltage,
          warranty: commerceProfile.warranty,
          duties: commerceProfile.duties,
        } } }}
        relatedProducts={relatedProducts}
      />

      <PricingRFQWrapper
        basePrice={Number(product.price)}
        productName={product.name}
        productSlug={product.slug}
        productBrand={product.brand}
        productImage={product.images?.[0] || ''}
      />

      {/* Product Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateProductSchema({
            name: product.name,
            brand: product.brand || 'REACH PROJECTOR',
            description: (product.description || '').slice(0, 200),
            image: product.images?.[0] || '/og/default-og.jpg',
            price: Number(product.price),
            currency: product.currency || 'USD',
            sku: product.sku || product.slug,
            slug: product.slug,
            category: category?.name || 'Electronics',
            availability: product.stock_status === 'in_stock' && product.inventory_quantity > 0
              ? 'in_stock'
              : 'out_of_stock',
            locale,
            includeOffer: hasRetailOffer,
            rating: averageRating ? Number(averageRating.toFixed(2)) : undefined,
            reviewCount: reviewRatings.length || undefined,
            reviews: reviewRatings.map((review) => ({
              author: review.allow_public_name && review.display_name ? review.display_name : 'Verified customer',
              datePublished: review.published_at || review.submitted_at,
              reviewBody: review.body,
              rating: review.product_rating || 0,
            })),
            shippingRates,
            additionalProperties: structuredDetail.specifications.map((item) => ({
              name: item.name,
              value: item.value,
            })),
          })).replace(/</g, '\\u003c'),
        }}
      />
      {/* Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbSchema([
            { name: nav('home'), url: `/${locale}` },
            { name: nav('products'), url: `/${locale}/products` },
            { name: product.name, url: `/${locale}/products/${product.slug}` },
          ])),
        }}
      />
      {verifiedFaq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQSchema(verifiedFaq)) }}
        />
      )}
    </div>
  );
}
