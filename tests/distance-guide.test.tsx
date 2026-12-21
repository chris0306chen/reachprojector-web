import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Page, { generateMetadata } from '../src/app/[locale]/guides/[slug]/page'
import Index from '../src/app/[locale]/guides/page'

const slug = 'projector-distance-for-100-inch-screen'
for (const [locale, answer] of Object.entries({ ar: '2.66 متر', ru: '2,66 м', en: '2.66 metres' })) {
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
