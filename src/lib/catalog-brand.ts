// Merge only known storefront labels. Fulfillment still uses the original database identity.
const aliases: Record<string, string[]> = {
  VIDDA: ['VIDDA', 'HISENSE VIDDA', 'Hisense / VIDDA', 'Hisense Vidda'],
  'AWOL Vision': ['AWOL', 'AWOL Vision'],
};

export function catalogBrand(brand: string, slug = '') {
  if (brand === 'Hisense' && /vidda/i.test(slug)) return 'VIDDA';
  return Object.keys(aliases).find(key => aliases[key].includes(brand)) ?? brand;
}

export function brandVariants(brand: string) {
  const label = catalogBrand(brand);
  return Object.hasOwn(aliases, label) ? aliases[label] : [brand];
}
