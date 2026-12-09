'use client'

import { FormEvent, useState } from 'react'
import { useLocale } from 'next-intl'

const inputClass = 'mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20'
const fieldLabel = 'text-sm font-medium text-slate-700'

type OEMInquiryFormProps = { selectedModel?: string; selectedApplication?: string }

export default function OEMInquiryForm({ selectedModel = '', selectedApplication = '' }: OEMInquiryFormProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [privacyError, setPrivacyError] = useState(false)
  const locale = useLocale()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const privacyInput = formElement.elements.namedItem('privacyConsent') as HTMLInputElement | null
    if (!privacyInput?.checked) {
      setPrivacyError(true)
      privacyInput?.focus()
      privacyInput?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    setStatus('submitting')
    setErrorMessage('')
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
      form.set('name', String(form.get('contactName') || ''))
      form.set('subject', `OEM technical inquiry: ${model || applicationType}`)
      form.set('inquiry_type', 'oem')
      const file = form.get('file')
      if (file instanceof File && file.size > 0) {
        if (!['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)) throw new Error('Only PDF, PNG or JPG files are accepted.')
        if (file.size > 10 * 1024 * 1024) throw new Error('The file must be 10 MB or smaller.')
      }
      const response = await fetch('/api/inquiries', { method: 'POST', body: form })
      const result = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(result.error || 'We could not send the request.')
      setStatus('success')
      formElement.reset()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not send the request. Please try again.')
      setStatus('error')
    }
  }

  if (status === 'success') return <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-900" role="status"><h3 className="text-lg font-semibold">Thank you. We have received your request and will reply by email.</h3></div>

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data" className="grid gap-5 rounded-xl border border-slate-200 bg-white p-6 pb-24 shadow-sm sm:p-8 sm:pb-24 lg:pe-24">
      {status === 'error' && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{errorMessage}</p>}
      <input type="hidden" name="selectedModel" value={selectedModel} />
      {selectedModel && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-950"><span className="font-semibold">Selected reference:</span> {selectedModel}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabel}>Contact name *<input required name="contactName" className={inputClass} autoComplete="name" /></label>
        <label className={fieldLabel}>Work email *<input required type="email" name="email" className={inputClass} autoComplete="email" /></label>
        <label className={fieldLabel}>Company *<input required name="company" className={inputClass} autoComplete="organization" /></label>
        <label className={fieldLabel}>Country / region<input name="countryRegion" className={inputClass} autoComplete="country-name" /></label>
        <label className={fieldLabel}>Application type *<select required name="applicationType" className={inputClass} defaultValue={selectedApplication}><option value="" disabled>Select one</option><option value="Embedded display">Embedded display</option><option value="3D printing">3D printing</option><option value="Work guidance">Work guidance</option><option value="Interactive education">Interactive education</option><option value="Logo projection">Logo projection</option><option value="Other">Other</option></select></label>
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
      <label className="flex items-start gap-3 text-xs leading-5 text-slate-600"><input required aria-describedby="privacy-consent-error" type="checkbox" name="privacyConsent" className="mt-1 h-4 w-4 shrink-0 accent-orange-500" onInvalid={(event) => { event.preventDefault(); setPrivacyError(true); event.currentTarget.focus(); event.currentTarget.scrollIntoView({ block: 'center', behavior: 'smooth' }) }} onChange={(event) => { setPrivacyError(!event.currentTarget.checked); event.currentTarget.setCustomValidity('') }} /> <span>I agree to be contacted about this inquiry. <span aria-hidden="true">*</span> <a href={`/${locale}/privacy`} className="font-medium text-slate-700 underline underline-offset-2 hover:text-orange-700">Privacy Policy</a>{privacyError && <span id="privacy-consent-error" className="mt-1 block text-red-600">Please confirm to continue.</span>}</span></label>
      <button disabled={status === 'submitting'} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">{status === 'submitting' ? 'Sending...' : 'Request technical matching'}</button>
    </form>
  )
}
