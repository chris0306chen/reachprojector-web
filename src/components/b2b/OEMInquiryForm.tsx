'use client'

import { FormEvent, useState } from 'react'
import { useLocale } from 'next-intl'

const inputClass = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
const fieldLabel = 'text-sm font-medium text-slate-700'

type OEMInquiryFormProps = { selectedModel?: string }

export default function OEMInquiryForm({ selectedModel = '' }: OEMInquiryFormProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const locale = useLocale()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const model = String(form.get('selectedModel') || '')
    const applicationType = String(form.get('applicationType') || '')
    const interfaces = form.getAll('inputInterface').map(String).join(', ')
    const message = [
      `Selected model: ${model || 'Not specified'}`,
      `Country / region: ${String(form.get('countryRegion') || '')}`,
      `Application type: ${applicationType}`,
      `Resolution: ${String(form.get('resolution') || '')}`,
      `Brightness target (lm): ${String(form.get('brightnessTarget') || '')}`,
      `Throw distance (mm): ${String(form.get('throwDistanceMin') || '')}–${String(form.get('throwDistanceMax') || '')}`,
      `Available space (mm): ${String(form.get('spaceLength') || '')} × ${String(form.get('spaceWidth') || '')} × ${String(form.get('spaceHeight') || '')}`,
      `Input interface: ${interfaces || 'Not specified'}`,
      `Power supply: ${String(form.get('powerSupply') || '')}`,
      `Sample quantity: ${String(form.get('sampleQuantity') || '')}`,
      `Estimated annual volume: ${String(form.get('annualVolume') || '')}`,
      `Target timeline: ${String(form.get('timeline') || '')}`,
      `Additional notes: ${String(form.get('notes') || '')}`,
    ].join('\n')

    try {
      form.set('message', message)
      form.set('subject', `OEM technical inquiry: ${model || applicationType}`)
      form.set('inquiry_type', 'oem')
      const response = await fetch('/api/inquiries', { method: 'POST', body: form })
      if (!response.ok) throw new Error('Request failed')
      setStatus('success')
      formElement.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') return <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-900" role="status"><h3 className="text-lg font-semibold">Technical inquiry received</h3><p className="mt-2 text-sm">We will review the requirements and reply with suitable module options or follow-up questions.</p></div>

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data" className="grid gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <input type="hidden" name="selectedModel" value={selectedModel} />
      {selectedModel && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-950"><span className="font-semibold">Selected reference:</span> {selectedModel}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabel}>Contact name *<input required name="contactName" className={inputClass} autoComplete="name" /></label>
        <label className={fieldLabel}>Work email *<input required type="email" name="email" className={inputClass} autoComplete="email" /></label>
        <label className={fieldLabel}>Company *<input required name="company" className={inputClass} autoComplete="organization" /></label>
        <label className={fieldLabel}>Country / region<input name="countryRegion" className={inputClass} autoComplete="country-name" /></label>
        <label className={fieldLabel}>Application type *<select required name="applicationType" className={inputClass} defaultValue=""><option value="" disabled>Select one</option><option>Embedded display</option><option>3D printing</option><option>Work guidance</option><option>Interactive education</option><option>Logo projection</option><option>Other</option></select></label>
        <label className={fieldLabel}>Resolution<select name="resolution" className={inputClass} defaultValue=""><option value="" disabled>Select one</option><option>854×480</option><option>960×540</option><option>1280×720</option><option>1920×1080</option><option>Other</option></select></label>
        <label className={fieldLabel}>Brightness target (lm)<input type="number" min="0" name="brightnessTarget" className={inputClass} /></label>
        <fieldset className="text-sm font-medium text-slate-700"><legend>Throw distance (mm)</legend><div className="mt-2 grid grid-cols-2 gap-3"><input type="number" min="0" name="throwDistanceMin" aria-label="Minimum throw distance in millimeters" placeholder="Min" className={inputClass.replace('mt-2 ', '')} /><input type="number" min="0" name="throwDistanceMax" aria-label="Maximum throw distance in millimeters" placeholder="Max" className={inputClass.replace('mt-2 ', '')} /></div></fieldset>
        <fieldset className="text-sm font-medium text-slate-700 sm:col-span-2"><legend>Available space (L × W × H, mm)</legend><div className="mt-2 grid grid-cols-3 gap-3"><input type="number" min="0" name="spaceLength" aria-label="Available length in millimeters" placeholder="Length" className={inputClass.replace('mt-2 ', '')} /><input type="number" min="0" name="spaceWidth" aria-label="Available width in millimeters" placeholder="Width" className={inputClass.replace('mt-2 ', '')} /><input type="number" min="0" name="spaceHeight" aria-label="Available height in millimeters" placeholder="Height" className={inputClass.replace('mt-2 ', '')} /></div></fieldset>
        <fieldset className="text-sm font-medium text-slate-700 sm:col-span-2"><legend>Input interface</legend><div className="mt-3 flex flex-wrap gap-3">{['HDMI', 'MIPI', 'USB', 'Other'].map((item) => <label key={item} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 font-normal"><input type="checkbox" name="inputInterface" value={item} className="h-4 w-4 accent-orange-500" />{item}</label>)}</div></fieldset>
        <label className={fieldLabel}>Power supply<select name="powerSupply" className={inputClass} defaultValue=""><option value="" disabled>Select one</option><option>5V</option><option>12V</option><option>Other</option></select></label>
        <label className={fieldLabel}>Sample quantity *<input required type="number" min="1" name="sampleQuantity" className={inputClass} /></label>
        <label className={fieldLabel}>Estimated annual volume<select name="annualVolume" className={inputClass} defaultValue=""><option value="" disabled>Select one</option><option>&lt;100</option><option>100–500</option><option>500–1,000</option><option>1,000+</option></select></label>
        <label className={fieldLabel}>Target timeline<input name="timeline" className={inputClass} placeholder="Sample date or production target" /></label>
        <label className={`${fieldLabel} sm:col-span-2`}>Additional notes<textarea name="notes" rows={4} className={inputClass} /></label>
        <label className={`${fieldLabel} sm:col-span-2`}>Technical file (PDF, PNG or JPG; max 10 MB)<input type="file" name="file" accept="application/pdf,image/png,image/jpeg" className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-semibold file:text-slate-700 hover:file:bg-slate-200" /></label>
      </div>
      <p className="text-xs leading-5 text-slate-500">Specifications and pricing are confirmed per project. Samples available on request.</p>
      <label className="flex items-start gap-3 text-xs leading-5 text-slate-600"><input required type="checkbox" name="privacyConsent" className="mt-1 h-4 w-4 shrink-0 accent-orange-500" onInvalid={(event) => event.currentTarget.setCustomValidity('Please agree before submitting.')} onChange={(event) => event.currentTarget.setCustomValidity('')} /> <span>I agree to be contacted about this inquiry. <a href={`/${locale}/privacy`} className="font-medium text-slate-700 underline underline-offset-2 hover:text-orange-700">Privacy Policy</a></span></label>
      <button disabled={status === 'submitting'} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">{status === 'submitting' ? 'Sending…' : 'Request technical matching'}</button>
      {status === 'error' && <p className="text-sm text-red-600" role="alert">We could not send the request. Please try again or use WhatsApp.</p>}
    </form>
  )
}
