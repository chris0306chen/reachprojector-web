import { locales } from '@/i18n/config'
/**
 * SEO Utility Functions for REACH PROJECTOR
 * 
 * Provides structured data generators and metadata helpers for
 * product pages, breadcrumbs, and FAQ content.
 * 
 * Usage:
 *   import { generateProductMetadata, generateProductSchema, ... } from '@/lib/seo'
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const SITE_URL = 'https://www.reachprojector.com'
export const SITE_NAME = 'REACH PROJECTOR'

export function buildLocalizedAlternates(locale: string, path = '') {
  const normalizedPath = path ? (path.startsWith('/') ? path : `/${path}`) : ''
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((item) => [item, `${SITE_URL}/${item}${normalizedPath}`]),
  )
  languages['x-default'] = `${SITE_URL}/en${normalizedPath}`

  return {
    canonical: `${SITE_URL}/${locale}${normalizedPath}`,
    languages,
  }
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ProductSEOData {
  name: string
  brand: string
  description: string
  image: string
  price: number
  originalPrice?: number
  currency: string
  sku: string
  slug?: string
  category: string
  availability: 'in_stock' | 'out_of_stock' | 'preorder'
  rating?: number
  reviewCount?: number
  reviews?: Array<{ author: string; datePublished: string; reviewBody: string; rating: number }>
  locale?: string
  additionalProperties?: Array<{ name: string; value: string }>
  includeOffer?: boolean
  shippingRates?: Array<{ country: string; cost: number }>
}

export interface BreadcrumbItem {
  name: string
  url: string
}

export interface FAQItem {
  question: string
  answer: string
}

// ---------------------------------------------------------------------------
// Product Page Metadata (for Next.js generateMetadata)
// ---------------------------------------------------------------------------

export function generateProductMetadata(product: ProductSEOData) {
  const title = `${product.name} | Specifications & Buying Advice | ${SITE_NAME}`
  const truncatedDesc =
    product.description.length > 155
      ? `${product.description.slice(0, 155)}...`
      : product.description
  const description = `${truncatedDesc} Review specifications, regional configuration and destination-specific purchase requirements.`

  return {
    title,
    description,
    keywords: [
      product.name.toLowerCase(),
      product.brand.toLowerCase(),
      `${product.brand.toLowerCase()} ${product.category.toLowerCase()}`,
      `${product.category.toLowerCase()} buying guide`,
      `${product.name.toLowerCase()} specifications`,
      'international projector shipping',
    ],
    openGraph: {
      title,
      description,
      type: 'website' as const,
      images: [
        {
          url: product.image,
          width: 1200,
          height: 630,
          alt: `${product.name} ${product.brand}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [product.image],
    },
    alternates: {
      canonical: `${SITE_URL}/products/${product.sku}`,
    },
  }
}

// ---------------------------------------------------------------------------
// Product Schema (JSON-LD)
// ---------------------------------------------------------------------------

export function generateProductSchema(product: ProductSEOData) {
  const availabilityMap: Record<ProductSEOData['availability'], string> = {
    in_stock: 'https://schema.org/InStock',
    out_of_stock: 'https://schema.org/OutOfStock',
    preorder: 'https://schema.org/PreOrder',
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    description: product.description,
    image: product.image,
    sku: product.sku,
    category: product.category,
    ...(product.additionalProperties?.length
      ? {
          additionalProperty: product.additionalProperties.map((property) => ({
            '@type': 'PropertyValue',
            name: property.name,
            value: property.value,
          })),
        }
      : {}),
    ...(product.includeOffer !== false
      ? {
          offers: {
            '@type': 'Offer',
            price: product.price,
            priceCurrency: product.currency,
            ...(product.shippingRates?.length ? {
              shippingDetails: product.shippingRates.map(({ country, cost }) => ({
                '@type': 'OfferShippingDetails',
                shippingDestination: { '@type': 'DefinedRegion', addressCountry: country },
                shippingRate: { '@type': 'MonetaryAmount', currency: product.currency, value: cost },
              })),
            } : {}),
            availability: availabilityMap[product.availability],
            url: `${SITE_URL}/${product.locale || 'en'}/products/${product.slug || product.sku}`,
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              merchantReturnLink: `${SITE_URL}/${product.locale || 'en'}/returns-refunds`,
            },
            seller: {
              '@type': 'Organization',
              name: SITE_NAME,
            },
            ...(product.originalPrice
              ? {
                  priceSpecification: {
                    '@type': 'PriceSpecification',
                    price: product.price,
                    priceCurrency: product.currency,
                  },
                }
              : {}),
          },
        }
      : {}),
    ...(product.rating && product.reviewCount
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: '5',
            worstRating: '1',
          },
        }
      : {}),
    ...(product.reviews?.length
      ? {
          review: product.reviews.map((review) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: review.author },
            datePublished: review.datePublished,
            reviewBody: review.reviewBody,
            reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: '5', worstRating: '1' },
          })),
        }
      : {}),
  }
}

// ---------------------------------------------------------------------------
// Breadcrumb Schema (JSON-LD)
// ---------------------------------------------------------------------------

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  }
}

// ---------------------------------------------------------------------------
// FAQ Schema (JSON-LD)
// ---------------------------------------------------------------------------

export function generateFAQSchema(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

// ---------------------------------------------------------------------------
// ItemList Schema (JSON-LD) 鈥?for product listing pages
// ---------------------------------------------------------------------------

export function generateItemListSchema(
  items: { name: string; slug: string; price: number }[], locale: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: `${SITE_URL}/${locale}/products/${item.slug}`,
      ...(item.price > 0 ? { offers: {
        '@type': 'Offer',
        price: item.price,
        priceCurrency: 'USD',
      } } : {}),
    })),
  }
}

// ---------------------------------------------------------------------------
// Organization Schema (JSON-LD) 鈥?for layout.tsx
// ---------------------------------------------------------------------------

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    legalName: 'Quanzhou Reach Technology Co., Ltd.',
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      merchantReturnLink: `${SITE_URL}/en/returns-refunds`,
    },
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    description:
      'Projectors, accessories and OEM projection modules for equipment manufacturers.',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+86-13655920080',
      contactType: 'sales',
      email: 'sales@reachtronics.com',
      availableLanguage: ['English', 'Chinese'],
    },
    sameAs: [] as string[],
  }
}

// ---------------------------------------------------------------------------
// WebSite Schema (JSON-LD) 鈥?for homepage
// ---------------------------------------------------------------------------

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description:
      'Browse projectors and accessories or request optical engines and driver boards for OEM integration.',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/logo.png`,
      },
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/en/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}
