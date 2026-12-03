import Link from 'next/link'
import { oemReferenceConfigurations } from '@/lib/oem-applications'

type ReferenceConfigurationsProps = { locale: string }

const columns = [
  ['resolution', 'Resolution'],
  ['brightnessLm', 'Brightness (lm)'],
  ['throwRatio', 'Throw ratio'],
  ['throwDistance', 'Min / optimal throw distance'],
  ['engineSizeMm', 'Engine size (mm)'],
  ['driverBoardIncluded', 'Driver board included'],
  ['inputInterface', 'Input interface'],
  ['power', 'Power (V / W)'],
  ['focusType', 'Focus type'],
  ['typicalApplications', 'Typical applications'],
] as const

export default function ReferenceConfigurations({ locale }: ReferenceConfigurationsProps) {
  const visibleColumns = columns.filter(([key]) => oemReferenceConfigurations.some((configuration) => configuration[key] !== undefined && configuration[key] !== ''))

  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">Reference Configurations</h2>
        {oemReferenceConfigurations.length === 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600">Supplier-confirmed optical-engine configurations will appear here once the source data is provided. Samples available on request.</p>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-[1100px] w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Model</th>{visibleColumns.map(([, label]) => <th key={label} className="px-4 py-3">{label}</th>)}<th className="px-4 py-3">Request</th></tr></thead>
              <tbody className="divide-y divide-slate-200">{oemReferenceConfigurations.map((configuration) => <tr key={configuration.model}><td className="px-4 py-4 font-semibold text-slate-900">{configuration.model}</td>{visibleColumns.map(([key]) => <td key={key} className="px-4 py-4">{configuration[key]}</td>)}<td className="px-4 py-4"><Link href={`/${locale}/oem-modules?model=${encodeURIComponent(configuration.model)}#technical-rfq`} className="whitespace-nowrap font-semibold text-orange-700 hover:text-orange-900">Request sample</Link></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
