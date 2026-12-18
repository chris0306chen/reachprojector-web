import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CircuitBoard, Factory, GraduationCap, Printer, ScanLine } from 'lucide-react'
import { customerReferencedPlatform as englishPlatform, oemApplications } from '@/lib/oem-applications'
import { russianApplications, russianPlatform } from '@/lib/oem-applications-ru'
import OEMInquiryForm from '@/components/b2b/OEMInquiryForm'
import { buildLocalizedAlternates } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: locale === 'ru' ? 'Проекционные модули OEM для производителей оборудования | REACH PROJECTOR' : 'OEM Projection Modules for Equipment Manufacturers | REACH PROJECTOR',
    description: locale === 'ru' ? 'Подбор оптических модулей, объективов и плат управления для интеграции в оборудование. Образцы по запросу.' : 'Optical engines, embedded projection modules and driver boards for equipment manufacturers. Samples available.',
    alternates: buildLocalizedAlternates(locale, '/oem-modules'),
  }
}

const inquiryApplications = new Map([
  ['embedded-display', 'Embedded display'],
  ['3d-printing', '3D printing'],
  ['industrial-work-guidance', 'Work guidance'],
  ['interactive-education', 'Interactive education'],
  ['logo-projection', 'Logo projection'],
])

const icons = [CircuitBoard, Printer, Factory, GraduationCap, ScanLine]

export default async function OemModulesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ model?: string; application?: string }>
}) {
  const { locale } = await params
  const { model = '', application = '' } = await searchParams

  const ru = locale === 'ru'
  const customerReferencedPlatform = ru ? russianPlatform : englishPlatform
  return (
    <main className="bg-slate-50 text-slate-900">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-28">
          <div>
            <h1 className="max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">{ru ? 'Встройте проектор в своё устройство.' : 'Build projection into your product.'}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{ru ? 'Оптические блоки, встраиваемые проекционные модули и платы управления для производителей оборудования. Доступны образцы.' : 'Optical engines, embedded projection modules and driver boards for equipment manufacturers. Samples available.'}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#application-areas" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">{ru ? 'Области применения' : 'View application areas'} <ArrowRight className="h-4 w-4" /></a>
              <a href="#technical-rfq" className="inline-flex items-center rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500">{ru ? 'Запросить подбор модуля' : 'Request technical matching'}</a>
            </div>
          </div>
          <div className="self-end border-l border-orange-500/60 pl-6 text-sm leading-7 text-slate-300 lg:pl-8">
            <p className="font-semibold text-white">{ru ? 'Как выбрать модуль для вашего устройства' : 'For teams that need a confirmed fit for their product.'}</p>
            <p className="mt-3">{ru ? 'Укажите размер изображения, расстояние до экрана, доступное пространство в корпусе и интерфейс. Для подходящих проектов доступны инженерная поддержка и образцы. Характеристики, наличие и цену уточняем для каждого проекта.' : 'We start with the application, mechanical envelope, optical target, interface and sample plan. Engineering support and samples available for qualified projects. Final specifications, availability and pricing are confirmed case by case.'}</p>
          </div>
        </div>
      </section>

      <section id="application-areas" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-3xl"><h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{ru ? 'Выберите область применения' : 'Choose the application first.'}</h2><p className="mt-4 text-base leading-7 text-slate-600">{ru ? 'В каждом разделе указаны ограничения по интеграции и данные для расчёта цены или подбора образца.' : 'Each page explains the engineering questions, integration constraints and information needed for a useful sample or quotation.'}</p></div>
        <div className="mt-10 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(ru ? russianApplications : oemApplications).map((application, index) => {
            const Icon = icons[index]
            return <Link key={application.slug} href={`/${locale}/oem-modules/${application.slug}`} className="group flex h-full min-h-64 flex-col rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg hover:shadow-slate-900/5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600"><Icon className="h-5 w-5" /></div><h3 className="mt-6 text-xl font-semibold tracking-tight group-hover:text-orange-700">{application.title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{application.summary}</p>{application.typicalSpecs && <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">Typical specs: {application.typicalSpecs}</p>}<span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-orange-700">{ru ? 'Технические требования' : 'View engineering path'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span></Link>
          })}
        </div>
      </section>

      <section className="border-y border-amber-200 bg-amber-50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">{ru ? 'Платформа DLP230KP' : 'DLP230KP platform overview'}</p><h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{customerReferencedPlatform.model}</h2><p className="mt-3 text-sm leading-6 text-slate-700">{customerReferencedPlatform.status}</p></div>
            <div><p className="text-sm leading-6 text-slate-700">{customerReferencedPlatform.summary}</p><p className="mt-4 text-sm font-semibold text-slate-900">{ru ? "Технические данные" : "Technical reference"}</p><ul className="mt-2 space-y-2 text-sm leading-6 text-slate-700">{customerReferencedPlatform.confirmedPublicNotes.map((note) => <li key={note}>• {note}</li>)}</ul><Link href={`/${locale}/oem-modules?model=${encodeURIComponent(customerReferencedPlatform.model)}&application=embedded-display#technical-rfq`} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600">{ru ? "Запросить образец" : "Request sample matching"} <ArrowRight className="h-4 w-4" /></Link></div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            <div><h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{ru ? "От заявки до образца" : "From application to sample."}</h2><p className="mt-4 text-sm leading-6 text-slate-600">{ru ? "Согласуем требования к образцу и план проверки." : "We translate your application brief into a confirmed sample path."}</p></div>
            <div className="grid gap-x-8 gap-y-6 sm:col-span-2 sm:grid-cols-2">
              <div><h3 className="font-semibold">{ru ? "01 — Опишите устройство" : "01 — Share your product brief"}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{ru ? "Укажите задачу и условия эксплуатации." : "Describe the equipment, use environment and target application."}</p></div>
              <div><h3 className="font-semibold">{ru ? "02 — Уточните параметры" : "02 — Define integration requirements"}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{ru ? "Укажите размеры, дистанцию, питание, охлаждение и интерфейсы." : "Confirm image, distance, space, power, thermal and interface requirements."}</p></div>
              <div><h3 className="font-semibold">{ru ? "03 — Подготовка образца" : "03 — Prepare a working sample"}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{ru ? "Согласуем оптику, подключение и крепление для испытаний." : "Align the optical, electrical and mechanical details for evaluation."}</p></div>
              <div><h3 className="font-semibold">{ru ? "04 — Условия поставки" : "04 — Confirm supply terms"}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{ru ? "Уточним стоимость, наличие, объём первой партии и условия производства." : "Review confirmed pricing, availability, pilot quantity and production terms."}</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="technical-rfq" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-20">
        <div><h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{ru ? "Запросить подбор модуля" : "Request technical matching."}</h2><p className="mt-4 max-w-md text-base leading-7 text-slate-600">{ru ? "Опишите задачу, ограничения и план испытаний. Цену и характеристики уточним для вашего проекта." : "Tell us the application, target constraints and sample plan. Specifications and pricing are confirmed per project."}</p><div className="mt-8 rounded-xl bg-slate-950 p-6 text-sm leading-6 text-slate-300"><p className="font-semibold text-white">{ru ? "Не все параметры известны?" : "Not ready with every specification?"}</p><p className="mt-2">{ru ? "Укажите назначение устройства, рынок и количество образцов. Мы поможем уточнить остальные требования." : "Start with the product idea, target market and sample quantity. We will identify the missing questions."}</p></div></div>
        <OEMInquiryForm selectedModel={model} key={application} selectedApplication={inquiryApplications.get(application) ?? application} />
      </section>
    </main>
  )
}
