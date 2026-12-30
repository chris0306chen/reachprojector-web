import { createHash, randomBytes } from 'node:crypto'
import { getSupabaseClient } from '@/storage/database/supabase-client'

export const REVIEW_CHANNELS = ['website', 'Alibaba', 'WhatsApp', 'manual'] as const
export type ReviewChannel = typeof REVIEW_CHANNELS[number]
export type ReviewType = 'product' | 'company'

export interface PublicReview {
  replies: string[]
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
    .select('id, review_type, product_id, product_rating, service_rating, title, body, display_name, country, company_name, locale, allow_public_name, allow_public_company, allow_public_image, submitted_at, published_at, review_media(id, storage_path, alt_text, is_public), review_responses(body, is_public)')
    .eq('verification_status', 'verified')
    .not('published_at', 'is', null)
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
    .select('id, review_type, product_id, product_rating, service_rating, title, body, display_name, country, company_name, locale, allow_public_name, allow_public_company, allow_public_image, submitted_at, published_at, review_media(id, storage_path, alt_text, is_public), review_responses(body, is_public)')
    .eq('verification_status', 'verified')
    .not('published_at', 'is', null)
    .eq('review_type', 'company')
    .eq('moderation_status', 'approved')
    .order('published_at', { ascending: false })
  if (error) throw error
  return addSignedMediaUrls(data || [])
}

async function addSignedMediaUrls(rows: Array<Record<string, unknown>>): Promise<PublicReview[]> {
  const db = getSupabaseClient()
  return Promise.all(rows.map(async (row) => {
    const { review_media, review_responses, allow_public_image, allow_public_company, ...fields } = row
    const media = allow_public_image === true && Array.isArray(review_media) ? review_media : []
    const replies = Array.isArray(review_responses) ? review_responses
      .filter(reply => reply?.is_public === true && typeof reply.body === 'string')
      .map(reply => reply.body) : []
    const publicMedia = await Promise.all(media.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object' && item.is_public === true)).map(async (item) => {
      const path = typeof item.storage_path === 'string' ? item.storage_path : ''
      if (!path) return null
      const { data, error } = await db.storage.from('review-media').createSignedUrl(path, 3600)
      if (error) return null
      return data?.signedUrl ? { id: String(item.id), url: data.signedUrl, alt_text: typeof item.alt_text === 'string' ? item.alt_text : null } : null
    }))
    return {
      ...fields, replies,
      display_name: row.allow_public_name === true ? row.display_name : 'Verified customer',
      company_name: allow_public_company === true ? row.company_name : null,
      media: publicMedia.filter((item): item is { id: string; url: string; alt_text: string | null } => item !== null),
    } as PublicReview
  }))
}

export function averageReviewRating(reviews: PublicReview[], field: 'product_rating' | 'service_rating'): number | null {
  const values = reviews.map((review) => review[field]).filter((value): value is number => typeof value === 'number')
  if (!values.length) return null
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2))
}
