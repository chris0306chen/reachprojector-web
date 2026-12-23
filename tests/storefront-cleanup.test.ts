import assert from 'node:assert/strict'
import test from 'node:test'
import { buyingGuides } from '../src/lib/guides'
import { brandFilterLabel, brandFilterValues } from '../src/lib/catalog-brands'
import { distinctProductDescription } from '../src/lib/public-product-copy'
import { getShippingVisualCopy } from '../src/lib/shipping-visual-copy'

test('brand filters group catalog spellings without conflating Hisense and VIDDA', () => {
  const brands = ['AWOL', 'AWOL Vision', 'HISENSE VIDDA', 'Hisense', 'Hisense / VIDDA', 'Hisense Vidda', 'VIDDA', 'XGIMI']
  assert.deepEqual([...new Set(brands.map(brandFilterLabel))].sort(), ['AWOL', 'Hisense', 'VIDDA', 'XGIMI'])
  for (const brand of brands) {
    const values = brandFilterValues(brandFilterLabel(brand))
    assert.ok(values.includes(brand))
    assert.equal(values.includes('Hisense'), brand === 'Hisense')
  }
  assert.deepEqual(brandFilterValues('Unknown'), ['Unknown'])
})

test('remove only descriptions that repeat the summary in full', () => {
  const summary = 'Optical zoom. Full HD.'
  assert.equal(distinctProductDescription('Optical zoom.\nFull HD.', summary), '')
  assert.equal(distinctProductDescription('Optical zoom. Full HD. HDMI input.', summary), 'Optical zoom. Full HD. HDMI input.')
  assert.equal(distinctProductDescription('Only description', ''), 'Only description')
})

test('guides no longer send buyers into the retired scene selector', () => {
  assert.ok(buyingGuides.every(guide => !guide.cta.href.startsWith('/solutions')))
})

test('all shipping galleries describe only the two actual photographs', () => {
  for (const locale of ['en', 'zh', 'es', 'ru', 'ar']) {
    const copy = getShippingVisualCopy(locale)
    assert.equal(copy.cards.length, 2)
    assert.ok(copy.cards.every(card => card.title && card.subtitle))
    assert.ok(!('comingSoon' in copy))
  }
})
