import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { NextIntlClientProvider } from 'next-intl'
import Landing from '../src/app/[locale]/oem-modules/page'
import Application, { generateMetadata } from '../src/app/[locale]/oem-modules/[slug]/page'

const paths = {
  'embedded-display': 'Embedded display',
  '3d-printing': '3D printing',
  'industrial-work-guidance': 'Work guidance',
  'interactive-education': 'Interactive education',
  'logo-projection': 'Logo projection',
}

for (const locale of ['en', 'ru']) {
  for (const [slug, value] of Object.entries(paths)) {
    test(`${locale} / ${slug} preserves the intended inquiry choice`, async () => {
      const params = Promise.resolve({ locale, slug })
      const metadata = await generateMetadata({ params })
      assert.equal(metadata.alternates?.canonical, `https://www.reachprojector.com/${locale}/oem-modules/${slug}`)
      if (locale === 'ru') assert.match(String(metadata.title), /[а-я]/i)
      const html = renderToStaticMarkup(await Application({ params }))
      assert.ok(html.includes(`/${locale}/oem-modules?application=${slug}#technical-rfq`))
      const landing = await Landing({ params, searchParams: Promise.resolve({ application: slug }) })
      const form = renderToStaticMarkup(
        <NextIntlClientProvider locale={locale} timeZone="UTC" messages={{}}>{landing}</NextIntlClientProvider>
      )
      assert.ok(form.includes(`<option value="${value}" selected=""`))
      assert.match(form, /<input[^>]*required=""[^>]*name="privacyConsent"/)
      assert.ok(form.includes(`/${locale}/privacy`))
      if (locale === 'ru') assert.ok(form.includes('Отправить заявку'))
    })
  }
}
