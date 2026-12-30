import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

test('empty checkout returns to the local catalog; a selected product still loads checkout', async () => {
  const source = readFileSync('src/app/[locale]/checkout/page.tsx', 'utf8')
  const page: Record<string, (props: unknown) => unknown> = {}
  const imports: Record<string, unknown> = {
    'next/navigation': { redirect: (url: string) => url },
    'react/jsx-runtime': { jsx: () => 'checkout' },
    './checkout-client': {},
    'next-intl/server': { getTranslations: async () => (key: string) => key },
  }
  runInNewContext(ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
  }}).outputText, { exports: page, require: (key: string) => imports[key] })
  const params = Promise.resolve({ locale: 'ru' })
  for (const productId of [undefined, '', '  ', ['a', 'b']]) {
    assert.equal(await page.default({ params, searchParams: Promise.resolve({ productId }) }), '/ru/products')
  }
  assert.equal(await page.default({ params, searchParams: Promise.resolve({ productId: 'abc' }) }), 'checkout')
  assert.equal((await page.generateMetadata({ params }) as { robots: { index: boolean } }).robots.index, false)
})
