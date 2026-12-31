import test from 'node:test'
import assert from 'node:assert/strict'
import { getReviewClient } from '../../src/lib/review-client'
import { getPublicProductReviews, getPublicCompanyReviews } from '../../src/lib/reviews'
import { POST } from '../../src/app/api/reviews/submit/route'

test('review preview never falls back to inherited Supabase credentials', async t => {
  const original = process.env
  process.env = { ...original, VERCEL_ENV: 'preview', SUPABASE_URL: 'https://shared.invalid',
    SUPABASE_KEY: 'fixture', SUPABASE_SERVICE_ROLE_KEY: 'shared-fixture' }
  t.after(() => { process.env = original })
  delete process.env.REVIEW_PREVIEW_SERVICE_ROLE_KEY
  assert.throws(() => getReviewClient(), /preview/i)
  process.env.REVIEW_PREVIEW_SERVICE_ROLE_KEY = 'shared-fixture'
  assert.throws(() => getReviewClient(), /preview/i)
  process.env.REVIEW_PREVIEW_SERVICE_ROLE_KEY = 'preview-fixture'
  const calls: string[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push(new URL(url).origin)
    assert.equal(new Headers(init.headers).get('apikey'), 'preview-fixture')
    return Response.json([])
  })
  const { error } = await getReviewClient().from('reviews').select('id')
  assert.equal(error, null)
  assert.deepEqual(calls, ['https://ssxzidkpvkywczfcjlss.supabase.co'])
})

test('public queries require approval, verification and publication, and respect independent consents', async t => {
  const original = process.env
  process.env = { ...original, VERCEL_ENV: 'preview', REVIEW_PREVIEW_SERVICE_ROLE_KEY: 'preview-fixture' }
  t.after(() => { process.env = original })
  const queries: URL[] = []
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    queries.push(new URL(url))
    return Response.json([{
      display_name: 'private-name', company_name: 'private-company',
      allow_public_name: false, allow_public_company: false, allow_public_image: false,
      review_media: [{ storage_path: 'private-path', is_public: true }],
      review_responses: [{ body: 'private-note', is_public: false }],
    }])
  })
  const product = await getPublicProductReviews('fixture')
  const company = await getPublicCompanyReviews()
  assert.equal(queries.length, 2)
  assert.equal(queries[0].searchParams.get('product_id'), 'eq.fixture')
  assert.equal(queries[0].searchParams.get('review_type'), 'eq.product')
  assert.equal(queries[1].searchParams.get('review_type'), 'eq.company')
  for (const { searchParams } of queries) {
    assert.equal(searchParams.get('verification_status'), 'eq.verified')
    assert.equal(searchParams.get('moderation_status'), 'eq.approved')
    assert.equal(searchParams.get('published_at'), 'not.is.null')
  }
  assert.doesNotMatch(JSON.stringify([product, company]), /private-/)
})

test('missing, expired, revoked or used invitations cannot reach a write', async t => {
  const original = process.env
  process.env = { ...original, VERCEL_ENV: 'preview', REVIEW_PREVIEW_SERVICE_ROLE_KEY: 'preview-fixture' }
  t.after(() => { process.env = original })
  const requests: string[] = []
  const invitations = [{ expires_at: '2000-01-01' }, { revoked_at: '2020-01-01' }, { used_at: '2020-01-01' }]
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    requests.push(init.method + ' ' + new URL(url).pathname)
    return Response.json([{ status: 'pending', expires_at: '2099-01-01', ...invitations.shift() }])
  })
  for (const token of ['', ...Array(3).fill('test-token-not-an-invitation')]) {
    const response = await POST(new Request('https://example.invalid', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, review_type: 'company', service_rating: 1, title: 'Test',
        body: 'Invalid invite test', display_name: 'Fixture', country: 'US' }),
    }))
    assert.equal(response.status, 400)
  }
  assert.deepEqual(requests, Array(3).fill('GET /rest/v1/review_invitations'))
})
