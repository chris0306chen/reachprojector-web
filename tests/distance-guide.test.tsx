import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Page, { generateMetadata } from '../src/app/[locale]/guides/[slug]/page'
import Index from '../src/app/[locale]/guides/page'

const slug = 'projector-distance-for-100-inch-screen'
for (const [locale, answer] of Object.entries({ ar: '2.66 متر', ru: '2,66 м', en: '2.66 metres', zh: '2.66 米', es: '2,66 m' })) {
  test(`distance guide: ${locale}`, async () => {
    const params = Promise.resolve({ locale, slug })
    const html = renderToStaticMarkup(await Page({ params }))
    const list = renderToStaticMarkup(await Index({ params }))
    const meta = await generateMetadata({ params })
    const headline = html.match(/<h1[^>]*>([^<]+)/)?.[1]
    assert.ok(headline && list.includes(headline) && String(meta.title).startsWith(headline))
    assert.equal(meta.alternates?.canonical, `https://www.reachprojector.com/${locale}/guides/${slug}`)
    assert.ok(html.includes(answer))
    assert.ok(html.includes(`href="/${locale}/contact"`))
    assert.ok(html.includes(`"inLanguage":"${locale}"`))
    assert.equal(html.match(/<h2 /g)?.length, 9)
    assert.equal(html.match(/target="_blank"/g)?.length, 3)
    if (locale !== 'en') assert.doesNotMatch(html, /Start with the image width|The short answer|باللغة الإنجليزية/)
  })
}

test('regional checklist uses translated content, metadata and reciprocal links', async () => {
  const slug = 'international-projector-regional-version-checklist'
  for (const [locale, text] of Object.entries({ zh: '确认交付版本', es: 'Identifica la versión', ar: 'تحقق من النسخة', ru: 'Уточните версию', en: 'Identify the exact version' })) {
    const params = Promise.resolve({ locale, slug })
    const html = renderToStaticMarkup(await Page({ params }))
    const meta = await generateMetadata({ params })
    assert.ok(html.includes(text) && html.includes(`"inLanguage":"${locale}"`))
    assert.equal(meta.alternates?.canonical, `https://www.reachprojector.com/${locale}/guides/${slug}`)
    assert.equal(Object.keys(meta.alternates?.languages ?? {}).length, 6)
    assert.equal(html.match(/target="_blank"/g)?.length, 3)
    assert.ok(html.includes(`href="/${locale}/contact"`))
  }
})

test('English-only guides stay readable without advertising duplicate translations', async () => {
  const slug = 'projector-brightness-specifications'
  const params = Promise.resolve({ locale: 'ar', slug })
  const html = renderToStaticMarkup(await Page({ params }))
  const list = renderToStaticMarkup(await Index({ params }))
  const meta = await generateMetadata({ params })
  assert.deepEqual(Object.keys(meta.alternates?.languages ?? {}), ['en', 'x-default'])
  assert.equal(meta.alternates?.canonical, `https://www.reachprojector.com/en/guides/${slug}`)
  assert.ok(html.includes('lang="en" dir="ltr"') && html.includes('"inLanguage":"en"'))
  assert.ok(list.includes(`href="/en/guides/${slug}"`))
})
