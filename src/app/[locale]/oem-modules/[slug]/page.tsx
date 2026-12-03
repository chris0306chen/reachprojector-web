import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { customerReferencedPlatform, getOemApplication, oemApplications } from '@/lib/oem-applications'
import { buildLocalizedAlternates } from '@/lib/seo'
import ReferenceConfigurations from '@/components/b2b/ReferenceConfigurations'

export function generateStaticParams() { return oemApplications.map((application) => ({ slug: application.slug })) }

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  const application = getOemApplication(slug)
  if (!application) return {}
  return { title: `${application.title} | OEM Projection Modules | REACH PROJECTOR`, description: application.summary, alternates: buildLocalizedAlternates(locale, `/oem-modules/${slug}`) }
}

export default async function OemApplicationPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  const application = getOemApplication(slug)
  if (!application) notFound()
  return (
    <main className="bg-slate-50 text-slate-900">
      <section className="bg-slate-950 text-white"><div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"><Link href={`/${locale}/oem-modules`} className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> All OEM application areas</Link><h1 className="mt-8 max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl">{application.title}</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">{application.summary}</p></div></section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]"><div><h2 className="text-3xl font-semibold tracking-tight">What determines the fit?</h2><p className="mt-4 text-base leading-7 text-slate-600">{application.fit}</p><div className="mt-8 rounded-xl bg-slate-950 p-6 text-sm leading-6 text-slate-300"><p className="font-semibold text-white">Project confirmation</p><p className="mt-2">Specifications and pricing are confirmed per project. Samples available on request.</p></div></div><div><h2 className="text-3xl font-semibold tracking-tight">Recommended specification inputs</h2><ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200 bg-white">{application.requirements.map((item) => <li key={item} className="px-5 py-4 text-sm leading-6 text-slate-700">{item}</li>)}</ul></div></div></section>
      <section className="border-y border-slate-200 bg-white"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="grid gap-12 lg:grid-cols-2"><div><h2 className="text-3xl font-semibold tracking-tight">Integration checklist</h2><ul className="mt-6 space-y-3 text-sm leading-6 text-slate-600">{application.integration.map((item) => <li key={item} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />{item}</li>)}</ul></div><div><h2 className="text-3xl font-semibold tracking-tight">Questions to include in an RFQ</h2><ul className="mt-6 space-y-3 text-sm leading-6 text-slate-600">{application.questions.map((item) => <li key={item} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />{item}</li>)}</ul></div></div></div></section>
      <ReferenceConfigurations locale={locale} />
      {slug === 'embedded-display' && <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="rounded-xl border border-amber-200 bg-amber-50 p-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Customer-referenced platform</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">{customerReferencedPlatform.model}</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">{customerReferencedPlatform.summary}</p><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{customerReferencedPlatform.requiredConfirmation.map((item) => <div key={item} className="rounded-lg border border-amber-200 bg-white/70 px-4 py-3 text-sm text-slate-700">{item}</div>)}</div><Link href={`/${locale}/oem-modules?model=${encodeURIComponent(customerReferencedPlatform.model)}#technical-rfq`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">Request sample matching <ArrowRight className="h-4 w-4" /></Link></div></section>}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="grid gap-8 rounded-xl bg-slate-900 p-8 text-white lg:grid-cols-[1fr_auto] lg:items-center lg:p-12"><div><h2 className="text-3xl font-semibold tracking-tight">Have a product brief or sample requirement?</h2><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">Send your requirements and sample plan. Specifications and pricing are confirmed per project. Samples available on request.</p></div><Link href={`/${locale}/oem-modules#technical-rfq`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600">Request technical matching <ArrowRight className="h-4 w-4" /></Link></div></section>
    </main>
  )
}
