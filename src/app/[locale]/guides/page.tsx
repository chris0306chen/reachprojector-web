import { guideLocale, localizeGuide } from '@/lib/distance-guide'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Building2, Home } from 'lucide-react'
import { buyingGuides } from '@/lib/guides'
import { buildLocalizedAlternates } from '@/lib/seo'

const indexCopy: Record<string, { name: string; title: string; intro: string; home: string; homeText: string; business: string; businessText: string; read: string }> = {
  en: { name: 'Buying Guides', title: 'Projector Buying Guides', intro: 'Room-first advice for home buyers and procurement-ready checklists for business customers. Each guide shows its sources and review date.', home: 'For home buyers', homeText: 'Room fit, screen choices and trade-offs explained in plain language.', business: 'For business buyers', businessText: 'RFQ, logistics and purchasing checks for projects and resale.', read: 'Read guide' },
  ru: { name: 'Руководства для покупателей', title: 'Как выбрать проектор', intro: 'Рекомендации для домашнего кинотеатра и памятки для закупщиков. В статьях указаны источники и дата проверки.', home: 'Для дома', homeText: 'Размер комнаты, выбор экрана и размещение проектора.', business: 'Для бизнеса', businessText: 'Запрос цен, логистика и проверка оборудования перед закупкой.', read: 'Читать на английском' },
  es: { name: 'Guías de compra', title: 'Cómo elegir un proyector', intro: 'Calcula la distancia de proyección, elige una pantalla y comprueba la versión regional antes de comprar. Cada guía incluye fuentes y fecha de revisión.', home: 'Para el hogar', homeText: 'Dimensiones de la sala, pantalla y ubicación del proyector.', business: 'Para empresas', businessText: 'Cotizaciones, logística y revisión de muestras antes de hacer un pedido.', read: 'Leer en inglés' },
  zh: { name: '选购指南', title: '如何选择投影仪', intro: '按房间尺寸计算投影距离，选择幕布并核对地区版本。企业采购还可查阅样机验收、询价与国际运输清单。', home: '家庭用户', homeText: '测量房间、选择幕布并确定投影仪的位置。', business: '企业采购', businessText: '准备询价资料，核实交付条件，验收样机。', read: '阅读英文原文' },
  ar: { name: 'أدلة الشراء', title: 'كيف تختار جهاز العرض المناسب؟', intro: 'احسب مسافة الإسقاط واختر الشاشة وتحقق من النسخة الإقليمية قبل الشراء. يتضمن كل دليل مصادره وتاريخ مراجعته.', home: 'للمنزل', homeText: 'قياس الغرفة واختيار الشاشة وتحديد موضع الجهاز.', business: 'للشركات', businessText: 'طلبات عروض الأسعار والشحن وفحص العينات قبل الطلب.', read: 'اقرأ بالإنجليزية' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: `${(indexCopy[locale] ?? indexCopy.en).title} | REACH PROJECTOR`,
    description: (indexCopy[locale] ?? indexCopy.en).intro,
    alternates: buildLocalizedAlternates(locale, '/guides'),
  }
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params

  const copy = indexCopy[locale] ?? indexCopy.en
  return (
    <>
      <section className="bg-slate-950 pb-20 pt-28 lg:pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">{copy.name}</p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">{locale === 'en' ? 'Choose with evidence, not guesswork.' : copy.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{copy.intro}</p>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f7f5] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 grid gap-4 border-b border-slate-300 pb-8 md:grid-cols-2">
            <div className="flex gap-4"><Home className="mt-1 h-5 w-5 shrink-0 text-orange-600" /><div><h2 className="font-semibold text-slate-950">{copy.home}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{copy.homeText}</p></div></div>
            <div className="flex gap-4"><Building2 className="mt-1 h-5 w-5 shrink-0 text-orange-600" /><div><h2 className="font-semibold text-slate-950">{copy.business}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{copy.businessText}</p></div></div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {buyingGuides.map((item) => localizeGuide(item, locale)).map((guide) => (
              <article lang={guideLocale(guide.slug, locale)} dir={guide.labels && locale === 'ar' ? 'rtl' : 'ltr'} key={guide.slug} className="group flex min-h-80 flex-col rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
                <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-wider"><span className="text-orange-700">{guide.audience}</span><span className="text-slate-400">{guide.readTime}</span></div>
                <BookOpen className="mt-8 h-8 w-8 text-slate-300" />
                <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">{guide.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{guide.description}</p>
                <Link href={`/${guideLocale(guide.slug, locale)}/guides/${guide.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 transition group-hover:text-orange-600">{guide.labels?.read ?? copy.read} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
