import type { BuyingGuide, GuideSection } from './guides'
import { regionalGuides } from './regional-guide'
import { buildLocalizedAlternates, SITE_URL } from './seo'

const ru = {
  title: 'На каком расстоянии от экрана 100 дюймов установить проектор?',
  description: 'Рассчитайте расстояние от объектива до экрана 16:9 и проверьте, хватит ли места на полке, под потолком или на тумбе.',
  directAnswer: 'Умножьте ширину изображения (2,214 м) на проекционное отношение вашей модели. При отношении 1,2:1 от объектива до экрана нужно примерно 2,66 м. Перед монтажом сверьтесь со схемой производителя.',
  audience: 'Для дома', readTime: '5 мин', read: 'Читать руководство',
  home: 'Главная', back: 'Все руководства', reviewed: 'Дата проверки', answer: 'Короткий ответ',
  references: 'Источники и проверка расчётов', method: 'Для точной установки используйте документацию к выбранным проектору и объективу.',
  sources: ['BenQ: расчёт размера экрана и проекционного отношения', 'Epson: расстояние и размещение проектора', 'BenQ LU9750: пример схемы установки для конкретной модели'],
  next: 'Следующий шаг', prompt: 'Проверим, подходит ли проектор для вашей комнаты', contact: 'Отправить размеры помещения',
  sections: [
    { title: 'Начните с ширины изображения', paragraphs: [
      '100 дюймов — это диагональ, а не ширина. Для формата 16:9 умножьте диагональ на 16 и разделите на √337. Для высоты вместо 16 используйте 9.',
      'Получится примерно 221,4 × 124,5 см. Рамка в эти размеры не входит. Сверьте габариты экрана с доступным участком стены.',
    ] },
    { title: 'Примеры расстояний для экрана 100 дюймов', paragraphs: ['Это округлённые расчёты для условных объективов. Проверьте, поддерживает ли ваш проектор нужную диагональ.'],
      checklist: ['0,5:1 — 1,11 м', '1,0:1 — 2,21 м', '1,2:1 — 2,66 м', '1,5:1 — 3,32 м', '2,0:1 — 4,43 м'] },
    { title: 'Почему в комнате длиной 3 м дистанция обычно меньше', paragraphs: [
      'Для проектора с передним объективом измерьте расстояние от объектива до полотна по схеме в инструкции. Учтите глубину корпуса, полку, разъёмы и зазоры для вентиляции.',
      'Если до полотна действительно 3 м, нужно проекционное отношение около 1,36:1 (3 ÷ 2,214). Если оно вне диапазона объектива, измените место установки или диагональ.',
      'Этот расчёт не определяет яркость, качество изображения, совместимость источника или расстояние до зрителя.',
    ] },
    { title: 'Что проверить до покупки экрана и сверления потолка', checklist: [
      'Модель проектора, объектив, формат и допустимые диагонали.',
      'Диапазон зума и высоту установки по калькулятору и чертежу производителя.',
      'Место для рамки, кабелей и вентиляции.',
      'Положение изображения при пробном включении до окончательного монтажа.',
    ] },
    { title: 'Ультракороткий фокус (UST): проверьте тумбу', paragraphs: ['Оптическая дистанция не равна зазору между корпусом и стеной. По чертежу конкретной модели проверьте и глубину тумбы, и высоту нижнего края экрана.'] },
    { title: 'Какие размеры отправить для подбора', paragraphs: [
      'Укажите диагональ, ширину и высоту стены, положение объектива или тумбы, освещение и модели проектора и экрана, если они уже выбраны.',
      'Для школы, гостиницы или нескольких помещений добавьте количество комнат и устройств, источники сигнала, место доставки и ограничения монтажа. Приложите размеры для каждой планировки.',
    ] },
  ] satisfies GuideSection[],
}

const ar: typeof ru = {
  title: 'ما المسافة المناسبة بين البروجكتور وشاشة 100 بوصة؟',
  description: 'احسب مسافة الإسقاط لشاشة 100 بوصة بنسبة عرض إلى ارتفاع 16:9، وتحقق من موضع العدسة قبل تركيب الحامل.',
  directAnswer: 'اضرب عرض الصورة، وهو نحو 2.214 متر، في نسبة الإسقاط الخاصة بجهازك. عند نسبة 1.2:1 تكون المسافة من العدسة إلى الشاشة نحو 2.66 متر. راجع مخطط تركيب الطراز قبل تثبيت الحامل.',
  audience: 'للمنازل', readTime: '5 دقائق', read: 'اقرأ الدليل',
  home: 'الرئيسية', back: 'جميع أدلة الشراء', reviewed: 'تاريخ المراجعة', answer: 'الإجابة المختصرة',
  references: 'المصادر وطريقة التحقق', method: 'راجع دليل الشركة المصنّعة للطراز والعدسة المختارين لتحديد موضع التركيب بدقة.',
  sources: ['BenQ: حساب حجم الشاشة ونسبة الإسقاط', 'Epson: مسافة الإسقاط وموضع الجهاز', 'دليل BenQ LU9750: مثال لتركيب طراز محدد'],
  next: 'الخطوة التالية', prompt: 'دعنا نتحقق من ملاءمة الجهاز لغرفتك', contact: 'أرسل قياسات الغرفة',
  sections: [
    { title: 'ابدأ بعرض الصورة', paragraphs: [
      'قياس 100 بوصة هو طول القطر وليس العرض. لحساب عرض صورة بنسبة 16:9، اضرب القطر في 16 واقسم الناتج على الجذر التربيعي للعدد 337. ولحساب الارتفاع استخدم 9 بدلًا من 16.',
      'يبلغ عرض الصورة نحو 221.4 سم وارتفاعها 124.5 سم. لا تشمل هذه الأبعاد إطار الشاشة، لذا راجع أبعاد الإطار قبل قياس المساحة المتاحة على الحائط.',
    ] },
    { title: 'أمثلة لمسافات الإسقاط على شاشة 100 بوصة', paragraphs: ['هذه حسابات تقريبية لنسب افتراضية وليست مواضع تركيب مجرّبة. تأكد من أن طرازك يدعم هذا المقاس.'],
      checklist: ['نسبة 0.5:1 — 1.11 متر', 'نسبة 1.0:1 — 2.21 متر', 'نسبة 1.2:1 — 2.66 متر', 'نسبة 1.5:1 — 3.32 متر', 'نسبة 2.0:1 — 4.43 متر'] },
    { title: 'غرفة بطول 3 أمتار لا تعني مسافة إسقاط قدرها 3 أمتار', paragraphs: [
      'إذا كانت العدسة أمامية، فقِس المسافة من موضع العدسة إلى سطح الشاشة كما يوضح الدليل. اترك مساحة للرف وهيكل الجهاز والموصلات والتهوية.',
      'إذا كانت المسافة الفعلية 3 أمتار، فاقسم 3 على 2.214 لتحصل على نسبة تقارب 1.36:1. إذا كانت خارج نطاق العدسة فغيّر موضع الجهاز أو حجم الصورة.',
      'هذا الحساب يحدد موضع الجهاز فقط. لا يحدد السطوع أو جودة الصورة أو توافق مصدر الفيديو. قِس مسافة المشاهدة بشكل منفصل.',
    ] },
    { title: 'قبل شراء الشاشة أو تثبيت الحامل في السقف', checklist: [
      'تحقق من الطراز والعدسة ونسبة أبعاد الصورة والمقاسات المدعومة.',
      'راجع حاسبة الشركة ومخطط التركيب للتأكد من نطاق التكبير وارتفاع العدسة.',
      'اترك مساحة للإطار والكابلات وفتحات التهوية.',
      'جرّب الجهاز في الموضع المقترح قبل التثبيت النهائي.',
    ] },
    { title: 'للإسقاط فائق القصر، راجع أبعاد الطاولة', paragraphs: ['المسافة البصرية ليست الفراغ بين الجهاز والحائط. استخدم مخطط الطراز للتحقق من عمق الطاولة وارتفاع أسفل الشاشة معًا.'] },
    { title: 'ما القياسات التي نحتاجها؟', paragraphs: [
      'أرسل مقاس الصورة وعرض الحائط وارتفاعه وموضع العدسة أو الطاولة وظروف الإضاءة وطراز الجهاز والشاشة إن اخترتهما.',
      'للفصول والفنادق والمشاريع متعددة الغرف، أضف عدد الغرف والأجهزة ومصادر الإشارة ووجهة الشحن وقيود التركيب. أرفق قياسات مستقلة لكل تصميم غرفة.',
    ] },
  ],
}

const es: typeof ru = {
  ...regionalGuides.es,
  title: '¿A qué distancia se coloca el proyector para una pantalla de 100 pulgadas?',
  description: 'Calcula la distancia entre la lente y una pantalla 16:9 de 100 pulgadas y comprueba si cabe el proyector antes de instalarlo.',
  directAnswer: 'Multiplica el ancho de la imagen (2,214 m) por la relación de tiro. Para una relación de 1,2:1, la lente debe quedar a unos 2,66 m de la pantalla.',
  method: 'Comprueba el plano de instalación del modelo y la lente antes de fijar el soporte.',
  sources: ['BenQ: tamaño de pantalla y relación de tiro', 'Epson: distancia de proyección', 'Manual del BenQ LU9750: ejemplo de instalación'],
  prompt: '¿Cabe el proyector en tu sala?', contact: 'Enviar las medidas de la sala',
  sections: [
    { title: 'Mide el ancho de la imagen', paragraphs: ['Las 100 pulgadas corresponden a la diagonal. Para 16:9, multiplica la diagonal por 16 y divide por √337. Para la altura, usa 9 en lugar de 16. La imagen mide unos 221,4 × 124,5 cm sin el marco.'] },
    { title: 'Ejemplos de relación de tiro y distancia', paragraphs: ['Son cálculos aproximados. Verifica el rango real de la lente.'], checklist: ['0,5:1 — 1,11 m', '1,0:1 — 2,21 m', '1,2:1 — 2,66 m', '1,5:1 — 3,32 m', '2,0:1 — 4,43 m'] },
    { title: 'Una sala de 3 m no siempre ofrece 3 m de tiro', paragraphs: ['Mide desde la lente, no desde la pared trasera. Descuenta el espacio necesario para el equipo, los cables y la ventilación. Si dispones de 3 m útiles, necesitas una relación de 3 ÷ 2,214 ≈ 1,36:1. Si queda fuera del rango, cambia la ubicación o la diagonal. El cálculo no determina el brillo ni la distancia de visionado.'] },
    { title: 'Antes de taladrar', checklist: ['Comprueba el formato y las diagonales admitidas.', 'Verifica el zoom y la altura de montaje en el plano del fabricante.', 'Deja espacio para el marco, los cables y el flujo de aire.', 'Prueba la imagen desde la posición prevista.'] },
    { title: 'Tiro ultracorto: mide también el mueble', paragraphs: ['La distancia óptica no es la separación entre el proyector y la pared. Consulta el plano del modelo para calcular la profundidad del mueble y la altura del borde inferior de la pantalla.'] },
    { title: 'Qué medidas enviar', paragraphs: ['Indica la diagonal, el ancho y alto de la pared, la ubicación de la lente o del mueble, la luz ambiental y los modelos previstos. Para proyectos, incluye cantidades, fuentes de vídeo, destino y un plano por tipo de sala.'] },
  ],
}

const zh: typeof ru = {
  ...regionalGuides.zh,
  title: '投 100 英寸画面，投影仪离幕布多远？',
  description: '按 16:9 画面和镜头投射比计算百寸投影距离，安装前核对吊架、搁板和电视柜的位置。',
  directAnswer: '用画面宽度 2.214 米乘以投射比。例如投射比为 1.2:1，镜头到幕面的距离约为 2.66 米。',
  method: '固定支架前，请以对应机型和镜头的安装图为准。',
  sources: ['明基：屏幕尺寸与投射比计算', '爱普生：投影距离和位置', '明基 LU9750 手册：特定机型的安装示例'],
  prompt: '想确认房间能否放下这台投影仪？', contact: '发送房间尺寸',
  sections: [
    { title: '先算画面宽度', paragraphs: ['100 英寸指对角线。16:9 画面的宽度是对角线乘以 16 再除以 √337，高度则将 16 换成 9。换算后约为 221.4 × 124.5 厘米，不含边框。'] },
    { title: '常见投射比的距离示例', paragraphs: ['以下为取整后的估算值，须确认实际镜头支持目标尺寸。'], checklist: ['0.5:1 — 1.11 米', '1.0:1 — 2.21 米', '1.2:1 — 2.66 米', '1.5:1 — 3.32 米', '2.0:1 — 4.43 米'] },
    { title: '房间进深 3 米，不代表投射距离有 3 米', paragraphs: ['从镜头量到幕面，给机身、搁板、接线和散热留出空间。如果净投射距离确有 3 米，需要的投射比约为 3 ÷ 2.214 ≈ 1.36:1。超出镜头范围时，要移动机器或调整画面尺寸。这个计算无法判断亮度和观看距离。'] },
    { title: '钻孔前核对', checklist: ['型号、镜头、画面比例和尺寸范围。', '按厂商安装图确认变焦范围和安装高度。', '预留边框、走线和通风空间。', '在计划位置试投，再固定支架。'] },
    { title: '超短焦机型还要量电视柜', paragraphs: ['光学投射距离不是机身到墙面的间隙。根据具体型号的安装图，同时核对柜体深度和幕布下沿高度。'] },
    { title: '需要提供哪些尺寸？', paragraphs: ['请提供目标尺寸、墙面宽高、镜头或柜体位置、环境光和意向型号。多房间项目请补充数量、信号源、目的地和各类房间的独立尺寸图。'] },
  ],
}

const translations: Record<string, Record<string, typeof ru>> = {
  'projector-distance-for-100-inch-screen': { ru, ar, es, zh },
  'international-projector-regional-version-checklist': regionalGuides,
}

export function guideLocale(slug: string, locale: string) {
  return translations[slug]?.[locale] ? locale : 'en'
}

export function guideAlternates(slug: string, locale: string) {
  const path = `/guides/${slug}`
  const { languages } = buildLocalizedAlternates(locale, path)
  return {
    canonical: `${SITE_URL}/${guideLocale(slug, locale)}${path}`,
    languages: Object.fromEntries(Object.entries(languages).filter(([lang]) =>
      lang === 'x-default' || guideLocale(slug, lang) === lang
    )),
  }
}

export function localizeGuide(guide: BuyingGuide, locale: string) {
  const copy = translations[guide.slug]?.[locale]
  if (!copy) return { ...guide, labels: undefined }
  return {
    ...guide, ...copy, labels: copy,
    sources: guide.sources.map((source, index) => ({ ...source, label: copy.sources[index] ?? source.label })),
    cta: { ...guide.cta, label: copy.contact },
  }
}
