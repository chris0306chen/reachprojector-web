// Filter aliases only. Product records and shipping rules keep the original brand.
const brandGroups = [
  ['VIDDA', 'HISENSE VIDDA', 'Hisense / VIDDA', 'Hisense Vidda'],
  ['AWOL', 'AWOL Vision'],
];

export function brandFilterValues(brand: string) {
  return brandGroups.find(group => group.includes(brand)) ?? [brand];
}

export function brandFilterLabel(brand: string) {
  return brandFilterValues(brand)[0];
}
