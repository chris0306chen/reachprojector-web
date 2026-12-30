import type { MetadataRoute } from 'next'
import { locales } from '@/i18n/config'
import { getStorefrontCategories } from '@/lib/data-service'
import { buyingGuides } from '@/lib/guides'
import { guideAlternates, guideLocale } from '@/lib/distance-guide'

export const revalidate = 3600

const SITE_URL = 'https://www.reachprojector.com'
const SITE_LAST_MODIFIED = new Date('2026-11-17T00:00:00.000Z')

async function fetchProductSlugs(): Promise<{ slug: string; updatedAt: string }[]> {
  try {
    const { getProducts } = await import('@/lib/data-service')
    const result = await getProducts({ pageSize: 1000 })
    return (result.products ?? []).map((p) => ({
      slug: p.slug,
      updatedAt: new Date(p.updated_at ?? p.created_at ?? Date.now()).toISOString(),
    }))
  } catch (error) {
    console.error('[sitemap] Failed to fetch products:', error)
    return []
  }
}

function buildAlternates(path: string) {
  const languages: Record<string, string> = {}
  for (const locale of locales) { languages[locale] = `${SITE_URL}/${locale}${path}` }
  languages['x-default'] = `${SITE_URL}/en${path}`
  return { languages }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '', '/products', '/about', '/contact', '/wholesale', '/reviews',
    '/oem-modules', '/oem-modules/embedded-display', '/oem-modules/3d-printing', '/oem-modules/industrial-work-guidance', '/oem-modules/interactive-education', '/oem-modules/logo-projection',
    '/shipping-policy', '/returns-refunds', '/warranty', '/privacy', '/terms',
  ]
  const staticPages: MetadataRoute.Sitemap = staticPaths.flatMap((path) => locales.map((locale) => ({ url: `${SITE_URL}/${locale}${path}`, lastModified: SITE_LAST_MODIFIED, changeFrequency: path === '' ? ('daily' as const) : ('monthly' as const), priority: path === '' ? 1 : path === '/products' ? 0.9 : 0.7, alternates: buildAlternates(path) })))
  const categories = (await getStorefrontCategories()).map((category) => encodeURIComponent(category.slug))
  const categoryPages: MetadataRoute.Sitemap = categories.flatMap((cat) => locales.map((locale) => ({ url: `${SITE_URL}/${locale}/products?category=${cat}`, lastModified: SITE_LAST_MODIFIED, changeFrequency: 'weekly' as const, priority: 0.8, alternates: buildAlternates(`/products?category=${cat}`) })))
  const products = await fetchProductSlugs()
  const productPages: MetadataRoute.Sitemap = products.flatMap((product) => locales.map((locale) => ({ url: `${SITE_URL}/${locale}/products/${product.slug}`, lastModified: new Date(product.updatedAt), changeFrequency: 'weekly' as const, priority: 0.6, alternates: buildAlternates(`/products/${product.slug}`) })))
  const guidePages: MetadataRoute.Sitemap = locales.flatMap((locale) => [
    { url: `${SITE_URL}/${locale}/guides`, lastModified: SITE_LAST_MODIFIED, changeFrequency: 'weekly' as const, priority: 0.8, alternates: buildAlternates('/guides') },
    ...buyingGuides.filter(guide => guideLocale(guide.slug, locale) === locale).map(guide => {
      const { canonical, languages } = guideAlternates(guide.slug, locale)
      return { url: canonical, lastModified: new Date(guide.updatedAt), changeFrequency: 'monthly' as const, priority: 0.7, alternates: { languages } }
    }),
  ])
  return [...staticPages, ...categoryPages, ...guidePages, ...productPages]
}
