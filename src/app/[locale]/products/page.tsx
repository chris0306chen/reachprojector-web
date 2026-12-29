import type { Metadata } from 'next';
import { catalogBrand } from '@/lib/catalog-brand';
import { buildLocalizedAlternates, generateItemListSchema } from '@/lib/seo';
import Link from 'next/link';
import { getProducts, getStorefrontCategories, getBrands } from '@/lib/data-service';
import { notFound, permanentRedirect } from 'next/navigation';
import { ProductsClient } from './products-client';
import { getTranslations } from 'next-intl/server';
import { SlidersHorizontal } from 'lucide-react';

export const dynamic = 'force-dynamic';

const CATEGORY_META: Record<string, { title: string; description: string; keywords: string[] }> = {
  'projectors': {
    title: 'Projectors | REACH PROJECTOR',
    description: 'Compare 4K laser projectors by brightness, throw type, room fit and regional configuration. Retail purchasing and business quotations are available.',
    keywords: ['4k laser projector', 'compare 4k projectors', 'xgimi 4k projector', 'hisense 4k laser'],
  },
  'ust-laser-tv': {
    title: 'Ultra Short Throw Projectors & Laser TVs | Buying Guide',
    description: 'Compare ultra-short-throw projectors and laser TVs by screen compatibility, room light, image size and installation requirements.',
    keywords: ['ust laser tv', 'ultra short throw projector', 'hisense laser tv', 'formovie theater'],
  },
  'projector-mounts-stands': {
    title: 'Projector Mounts | Ceiling, Wall & Floor Stands',
    description: 'Choose projector mounts and stands by projector type, placement, adjustment range and installation requirements.',
    keywords: ['projector mount', 'projector bracket', 'ceiling projector mount', 'UST projector stand'],
  },
  'projection-screens': {
    title: 'Projection Screens | Motorized, ALR & Fixed Frame',
    description: 'Compare motorized, fixed-frame, portable, ALR and CLR screens by projector type, room light and installation needs.',
    keywords: ['projection screen', 'projector screen', 'ALR screen', 'motorized screen', 'fixed frame screen'],
  },
}

const PRIMARY_CATEGORY_SLUGS = [
  'projectors',
  'projector-mounts-stands',
  'projection-screens',
] as const;

export async function generateMetadata({ params: routeParams, searchParams }: ProductsPageProps): Promise<Metadata> {
  const { locale } = await routeParams
  const query = await searchParams
  const category = query?.category
  const meta = category ? CATEGORY_META[category] : null
  const t = await getTranslations({ locale })
  const categoryNames: Record<string, string> = {
    projectors: t('home.categories.projectors'),
    'ust-laser-tv': t('home.categories.ustLaser'),
    'home-smart-projectors': t('products.smartProjectors'),
  }
  const name = category && Object.hasOwn(categoryNames, category) ? categoryNames[category] : undefined
  const path = category ? `/products?category=${encodeURIComponent(category)}` : '/products'
  const filtered = query.brand || query.search || query.minPrice || query.maxPrice || query.sort
  return {
    title: name ? `${name} | REACH PROJECTOR` : meta?.title ?? `${t('products.filters.allProducts')} | REACH PROJECTOR`,
    description: locale === 'en' && meta ? meta.description : t('products.subtitle'),
    keywords: meta?.keywords,
    alternates: buildLocalizedAlternates(locale, path),
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  }
}

interface ProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    brand?: string;
    sort?: string;
    search?: string;
    page?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function ProductsPage({ params: routeParams, searchParams }: ProductsPageProps) {
  const { locale } = await routeParams;
  const t = await getTranslations('products');
  const params = await searchParams;
  if (['category', 'brand', 'search', 'sort', 'page', 'minPrice', 'maxPrice'].some(key => Array.isArray(params[key as keyof typeof params]))) notFound();
  if (params.category === '4k-laser-projectors') {
    permanentRedirect(`/${locale}/products?${new URLSearchParams({ ...params, category: 'projectors' })}`);
  }
  const page = Number(params.page || '1');
  if (params.brand && catalogBrand(params.brand) !== params.brand) {
    permanentRedirect(`/${locale}/products?${new URLSearchParams({ ...params, brand: catalogBrand(params.brand) })}`);
  }
  if (!Number.isSafeInteger(page) || page < 1) notFound();
  const sortBy = (params.sort as 'newest' | 'price_asc' | 'price_desc' | 'name') || 'newest';

  const [result, categories, brands] = await Promise.all([
    getProducts({
      categorySlug: params.category,
      brand: params.brand,
      search: params.search,
      minPrice: params.minPrice ? parseFloat(params.minPrice) : undefined,
      maxPrice: params.maxPrice ? parseFloat(params.maxPrice) : undefined,
      sortBy,
      page,
      pageSize: 12,
    }),
    getStorefrontCategories(),
    getBrands(),
  ]);

  // An unavailable catalog lookup is not evidence that a category was retired.
  if (params.category === 'projector-mounts' && categories.some(c => c.slug === 'projector-mounts-stands')) {
    permanentRedirect(`/${locale}/products?${new URLSearchParams({ ...params, category: 'projector-mounts-stands' })}`);
  }
  if (params.category && categories.length && !categories.some(c => c.slug === params.category)) notFound();
  if (params.brand && brands.length && !brands.includes(params.brand)) notFound();
  if (result.total > 0 && page > result.totalPages) notFound();

  const primaryCategories = PRIMARY_CATEGORY_SLUGS
    .map((slug) => categories.find((category) => category.slug === slug))
    .filter((category): category is (typeof categories)[number] => Boolean(category));
  const categoryChildren = new Map(
    primaryCategories.map((category) => [
      category.id,
      categories.filter((child) => child.parent_id === category.id),
    ])
  );

  const filters = (
    <div className="space-y-8">
      <div>
        <h3 className="text-sm font-semibold text-slate-950">{t('filters.category')}</h3>
        <div className="mt-3 flex flex-wrap gap-2 lg:block lg:space-y-1">
          <Link
            href={`/${locale}/products`}
            className={`block rounded-lg px-3 py-2 text-sm transition ${
              !params.category
                ? 'bg-slate-950 font-semibold text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
            }`}
          >
            {t('filters.allProducts')}
          </Link>
          {primaryCategories.map((category) => {
            const children = categoryChildren.get(category.id) || [];
            const isActive = params.category === category.slug || children.some((child) => child.slug === params.category);
            return (
              <details key={category.slug} open={isActive} className="group rounded-lg">
                <summary className={`flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-sm transition marker:content-none ${
                  isActive ? 'bg-slate-100 font-semibold text-slate-950' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}>
                  <Link href={`/${locale}/products?category=${category.slug}`} className="min-w-0 flex-1">
                    {category.name}
                  </Link>
                  {children.length > 0 && <span aria-hidden="true" className="ms-3 text-slate-400 transition group-open:rotate-180">⌄</span>}
                </summary>
                {children.length > 0 && (
                  <div className="ms-3 border-s border-slate-200 ps-3 pt-1">
                    {children.map((child) => (
                      <Link
                        key={child.slug}
                        href={`/${locale}/products?category=${child.slug}`}
                        className={`block rounded-lg px-3 py-2 text-sm transition ${
                          params.category === child.slug
                            ? 'bg-slate-950 font-semibold text-white'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-950'
                        }`}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </details>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-7">
        <h3 className="text-sm font-semibold text-slate-950">{t('filters.brand')}</h3>
        <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pe-2">
          {brands.map((brand) => (
            <Link
              key={brand}
              rel="nofollow"
              prefetch={false}
              href={`/${locale}/products?brand=${encodeURIComponent(brand)}${params.category ? `&category=${params.category}` : ''}`}
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                params.brand === brand
                  ? 'bg-orange-50 font-semibold text-orange-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-7">
        <h3 className="text-sm font-semibold text-slate-950">{t('filters.priceRange')}</h3>
        <div className="mt-3 space-y-1">
          {[
            { label: t('filters.priceRanges.under500'), min: '0', max: '500' },
            { label: t('filters.priceRanges.500to1000'), min: '500', max: '1000' },
            { label: t('filters.priceRanges.1000to2000'), min: '1000', max: '2000' },
            { label: t('filters.priceRanges.2000to5000'), min: '2000', max: '5000' },
            { label: t('filters.priceRanges.over5000'), min: '5000', max: '' },
          ].map((range) => (
            <Link
              key={range.label}
              rel="nofollow"
              prefetch={false}
              href={`/${locale}/products?minPrice=${range.min}${range.max ? `&maxPrice=${range.max}` : ''}${params.category ? `&category=${params.category}` : ''}`}
              className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            >
              {range.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm">
            <Link href={`/${locale}`} className="text-slate-500 hover:text-slate-900 transition-colors">{t('breadcrumb.home')}</Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-medium">{t('title')}</span>
            {params.category && (
              <>
                <span className="text-slate-300">/</span>
                <span className="text-orange-500 capitalize">{params.category}</span>
              </>
            )}
          </nav>
        </div>
      </div>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <h1 className="text-balance text-4xl font-bold tracking-[-0.03em] sm:text-5xl">{t('title')}</h1>
          <p className="mt-4 max-w-[65ch] text-base leading-7 text-slate-600">{t('subtitle')}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <details className="mb-6 rounded-xl border border-slate-200 bg-white lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold marker:content-none">
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-orange-500" aria-hidden="true" />
              {t('filters.title')}
            </span>
            <span className="text-sm font-normal text-slate-500">{t('showingProducts', { count: result.total })}</span>
          </summary>
          <div className="border-t border-slate-200 p-5">{filters}</div>
        </details>

        <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <h2 className="mb-5 text-base font-semibold text-slate-950">{t('filters.title')}</h2>
              {filters}
            </div>
          </aside>

          <div className="min-w-0">
            <ProductsClient
              products={result.products}
              total={result.total}
              page={page}
              totalPages={result.totalPages}
              currentSort={sortBy}
              currentCategory={params.category}
              currentBrand={params.brand}
              minPrice={params.minPrice}
              maxPrice={params.maxPrice}
              currentSearch={params.search}
            />
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateItemListSchema(
        result.products.map(p => ({ name: p.name, slug: p.slug, price: Number(p.price) || 0 })), locale
      )) }} />
    </main>
  );
}
