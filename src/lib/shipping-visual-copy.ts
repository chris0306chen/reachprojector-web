type ShippingVisualCopy = {
  title: string;
  description: string;
  cards: Array<{ title: string; subtitle: string }>;
  footer: string;
};

const en: ShippingVisualCopy = {
  title: 'Shipping & Delivery',
  description: 'A look at packing and shipment preparation for international orders.',
  cards: [
    { title: 'Container loading', subtitle: 'Shipment preparation' },
    { title: 'Warehouse packing', subtitle: 'Order protection and packing' },
  ],
  footer: 'Shipping method and responsibility are confirmed for each destination and order.',
};

const copies: Record<string, ShippingVisualCopy> = {
  en,
  zh: { ...en, title: '包装与交付', description: '了解国际订单的包装和发运准备过程。', cards: [{ title: '集装箱装载', subtitle: '发运准备' }, { title: '仓库包装', subtitle: '订单防护与包装' }], footer: '每个目的地和订单的运输方式与责任均会单独确认。' },
  es: { ...en, title: 'Embalaje y entrega', description: 'Preparación del embalaje y envío de pedidos internacionales.', cards: [{ title: 'Carga de contenedores', subtitle: 'Preparación del envío' }, { title: 'Embalaje en almacén', subtitle: 'Protección y embalaje del pedido' }], footer: 'El método y la responsabilidad del envío se confirman para cada destino y pedido.' },
  ru: { ...en, title: 'Упаковка и доставка', description: 'Подготовка упаковки и отправки международных заказов.', cards: [{ title: 'Загрузка контейнера', subtitle: 'Подготовка отправления' }, { title: 'Упаковка на складе', subtitle: 'Защита и упаковка заказа' }], footer: 'Способ доставки и ответственность подтверждаются для каждой страны и заказа.' },
  ar: { ...en, title: 'التغليف والتسليم', description: 'نظرة على تجهيز التغليف والشحن للطلبات الدولية.', cards: [{ title: 'تحميل الحاويات', subtitle: 'تجهيز الشحنة' }, { title: 'التغليف في المستودع', subtitle: 'حماية الطلب وتغليفه' }], footer: 'يتم تأكيد طريقة الشحن والمسؤوليات لكل وجهة وطلب.' },
};

export function getShippingVisualCopy(locale: string) { return copies[locale] || en; }
