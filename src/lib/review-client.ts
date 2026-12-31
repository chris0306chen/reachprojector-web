import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/storage/database/supabase-client'

export function getReviewClient(): SupabaseClient {
  if (process.env.VERCEL_ENV === 'production') return getSupabaseClient()

  // Pin non-production review reads, writes and media to the dedicated preview project.
  const key = process.env.REVIEW_PREVIEW_SERVICE_ROLE_KEY?.trim()
  if (!key || key === process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    throw new Error('Isolated review preview is not configured')
  }
  return createClient('https://ssxzidkpvkywczfcjlss.supabase.co', key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
