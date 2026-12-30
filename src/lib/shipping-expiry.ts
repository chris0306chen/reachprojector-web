interface RateDates {
  country_code: string;
  is_active: boolean;
  trade_terms: string;
  shipping_class: string;
  valid_from?: string | null;
  valid_to?: string | null;
}

export function shippingExpiry(rates: RateDates[], now = Date.now()) {
  const day = (offset: number) => new Date(now + offset * 86400000).toISOString().slice(0, 10);
  const today = day(0);
  const through = day(14);
  const eligible = rates.filter(r => r.is_active && r.shipping_class === 'parcel'
    && (r.trade_terms === 'DDP' || (r.trade_terms === 'DAP' && r.country_code !== 'MX'))
    && r.valid_from && r.valid_to);
  const expiring = eligible.filter(r => r.valid_from! <= today && r.valid_to! >= today && r.valid_to! <= through);
  const countries = new Set(expiring.map(r => r.country_code));
  const atRisk = [...countries].filter(code => {
    const routes = eligible.filter(r => r.country_code === code);
    return routes.some(r => {
      if (r.valid_to! < today || r.valid_to! > through) return false;
      const tomorrow = new Date(Date.parse(r.valid_to!) + 86400000).toISOString().slice(0, 10);
      return !routes.some(next => next.valid_from! <= tomorrow && next.valid_to! >= tomorrow);
    });
  });
  return { count: expiring.length, first: expiring.map(r => r.valid_to!).sort()[0], atRisk: atRisk.sort() };
}
