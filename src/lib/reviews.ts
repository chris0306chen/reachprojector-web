import { createHash, randomBytes } from 'node:crypto'
import { getSupabaseClient } from '@/storage/database/supabase-client'

export const REVIEW_CHANNELS = ['website', 'Alibaba', 'WhatsApp', 'manual'] as const
export type ReviewChannel = typeof REVIEW_CHANNELS[number]
export type ReviewType = 'product' | 'company'

export interface PublicReview {
  id: string
  review_type: ReviewType
  product_id: string | null
  product_rating: number | null
  service_rating: number | null
  title: string
  body: string
  display_name: string
  country: string
  company_name: string | null
  locale: string
  allow_public_name: boolean
  submitted_at: string
  published_at: string | null
  media: Array<{ id: string; url: string; alt_text: string | null }>
}

export function hashReviewInvitationToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createReviewInvitationToken(): string {
  return randomBytes(32).toString('base64url')
}

export async function getPublicProductReviews(productId: string): Promise<PublicReview[]> {
  const { data, error } = await getSupabaseClient()
    .from('reviews')
    .select('id, review_type, product_id, product_rating, service_rating, title, body, display_name, country, company_name, locale, allow_public_name, submitted_at, published_at, review_media(id, storage_path, alt_text, is_public)')
    .eq('product_id', productId)
    .eq('review_type', 'product')
    .eq('moderation_status', 'approved')
    .order('published_at', { ascending: false })
  if (error) throw error
  return addSignedMediaUrls(data || [])
}

export async function getPublicCompanyReviews(): Promise<PublicReview[]> {
  const { data, error } = await getSupabaseClient()
    .from('reviews')
    .select('id, review_type, product_id, product_rating, service_rating, title, body, display_name, country, company_name, locale, allow_public_name, submitted_at, published_at, review_media(id, storage_path, alt_text, is_public)')
    .eq('review_type', 'company')
    .eq('moderation_status', 'approved')
    .order('published_at', { ascending: false })
  if (error) throw error
  return addSignedMediaUrls(data || [])
}

async function addSignedMediaUrls(rows: Array<Record<string, unknown>>): Promise<PublicReview[]> {
  const db = getSupabaseClient()
  return Promise.all(rows.map(async (row) => {
    const media = Array.isArray(row.review_media) ? row.review_media : []
    const publicMedia = await Promise.all(media.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object' && item.is_public === true)).map(async (item) => {
      const path = typeof item.storage_path === 'string' ? item.storage_path : ''
      if (!path) return null
      const { data } = await db.storage.from('review-media').createSignedUrl(path, 3600)
      return data?.signedUrl ? { id: String(item.id), url: data.signedUrl, alt_text: typeof item.alt_text === 'string' ? item.alt_text : null } : null
    }))
    return { ...row, media: publicMedia.filter((item): item is { id: string; url: string; alt_text: string | null } => item !== null) } as PublicReview
  }))
}

export function averageReviewRating(reviews: PublicReview[], field: 'product_rating' | 'service_rating'): number | null {
  const values = reviews.map((review) => review[field]).filter((value): value is number => typeof value === 'number')
  if (!values.length) return null
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2))
}
