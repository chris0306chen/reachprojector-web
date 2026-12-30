import assert from 'node:assert/strict'
import test from 'node:test'
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server'
import nextConfig from '../next.config'
import { generateItemListSchema, SITE_URL } from '../src/lib/seo'

test('legacy links retain locale and point to the exact edition', async () => {
  for (const [path, destination] of [
    ['/home', '/en'],
    ['/shop', '/en/products'],
    ['/products/hisense-vidda-c5-master-4k', '/en/products/hisense-vidda-c5-master-4k-laser-projector'],
    ['/ru/products/hisense-vidda-c5-master-4k', '/ru/products/hisense-vidda-c5-master-4k-laser-projector'],
    ['/products/1', '/en/products/xgimi-x50-ultra-max-4k-laser-projector'],
    ['/es/products/VIDDA-C5-ULTRA', '/es/products/vidda-c5-ultra-4k-rgb-laser-projector'],
    ['/ru/products/VIDDA-M2-PRO', '/ru/products/vidda-m2-pro-projector'],
    ['/zh/products/DRAFT-MWLKHKHQ', '/zh/products/vidda-big-eye-m2-pro-flagship-edition-4k-triple-laser-projector-1800-cvia-lumens-1-3-optical-zoom-360-gimbal'],
  ]) {
    const res = await unstable_getResponseFromNextConfig({ url: SITE_URL + path, nextConfig })
    assert.equal(res.status, 308, path)
    assert.equal(res.headers.get('location'), SITE_URL + destination)
  }
})

test('unrelated and active paths are not redirected by SKU rules', async () => {
  for (const path of ['/product/bicycle-helmet-green', '/admin/products/1', '/ar/products/vidda-m2-pro-projector']) {
    const res = await unstable_getResponseFromNextConfig({ url: SITE_URL + path, nextConfig })
    assert.equal(res.headers.get('location'), null, path)
  }
})

test('catalog schema URLs point directly at localized products', () => {
  const list = generateItemListSchema([{ name: 'M2 Pro', slug: 'vidda-m2-pro-projector', price: 0 }], 'ar')
  assert.equal(list.itemListElement[0].url, SITE_URL + '/ar/products/vidda-m2-pro-projector')
})
