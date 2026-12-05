'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { LandingContent, VariantId } from '@/content/types'
import { track } from '@/lib/analytics'
import { isEmail, normalizePhone, normalizeTenderUrl } from '@/lib/leads'
import { Button } from '../Button'

type Ctx = { open: () => void }
const LeadFormContext = createContext<Ctx | null>(null)

export function useLeadForm() {
  const ctx = useContext(LeadFormContext)
  if (!ctx) throw new Error('useLeadForm debe usarse dentro de <LeadFormProvider>')
  return ctx
}

type Status = 'idle' | 'sending' | 'done' | 'error'

const input =
  'border-line focus:border-ink w-full rounded-lg border bg-white px-3.5 py-3 text-base outline-none transition-colors placeholder:text-muted/60'

/**
 * Formulario de solicitud de oferta en un <dialog> modal (foco atrapado y Esc nativos).
 * Sin pago online: solo pide los datos para que biddo llame y confirme plazo y precio.
 */
export function LeadFormProvider({
  form,
  variant,
  contactEmail,
  children,
}: {
  form: LandingContent['form']
  variant: VariantId
  contactEmail: string
  children: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [fieldError, setFieldError] = useState<
    'email' | 'tender' | 'phone' | 'url' | 'privacy' | null
  >(null)

  const open = useCallback(() => {
    setStatus((s) => (s === 'done' ? 'done' : 'idle'))
    setFieldError(null)
    dialogRef.current?.showModal()
    document.body.style.overflow = 'hidden'
    track('form_open')
  }, [])

  const close = useCallback(() => dialogRef.current?.close(), [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onClose = () => {
      document.body.style.overflow = ''
    }
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    if (!isEmail(email)) return setFieldError('email')
    const phone = String(data.get('phone') ?? '').trim()
    if (phone && !normalizePhone(phone)) return setFieldError('phone')
    const nextTender = String(data.get('next_tender') ?? '')
    if (!nextTender) return setFieldError('tender')
    const tenderUrl = String(data.get('tender_url') ?? '').trim()
    if (tenderUrl && !normalizeTenderUrl(tenderUrl)) return setFieldError('url')
    if (data.get('privacy') !== 'on') return setFieldError('privacy')
    setFieldError(null)
    setStatus('sending')

    const params = new URLSearchParams(window.location.search)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          phone: phone || undefined,
          next_tender: nextTender,
          tender_url: tenderUrl || undefined,
          exclusivity: data.get('exclusivity') === 'on',
          privacy: true,
          variant,
          utm_source: params.get('utm_source'),
          utm_medium: params.get('utm_medium'),
          utm_campaign: params.get('utm_campaign'),
          outreach: params.get('c'),
          website: data.get('website'),
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      track('lead_submit')
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const errorText = form.error.replace('{email}', contactEmail)

  return (
    <LeadFormContext.Provider value={{ open }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="lead-title"
        onClick={(e) => e.target === dialogRef.current && close()}
        className="border-line shadow-soft backdrop:bg-ink/40 m-auto w-[min(92vw,30rem)] rounded-2xl border bg-white p-0 backdrop:backdrop-blur-[2px]"
      >
        <div className="relative max-h-[90svh] overflow-y-auto p-6 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label={form.close}
            className="text-muted hover:text-ink absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full"
          >
            <svg
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>

          {status === 'done' ? (
            <div className="py-6">
              <h2 id="lead-title" className="text-3xl font-medium tracking-[-0.03em]">
                {form.success.title}
              </h2>
              <p className="text-muted mt-3 leading-relaxed">{form.success.text}</p>
              <Button className="mt-8 px-6 py-3 text-sm" onClick={close}>
                {form.close}
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <h2
                id="lead-title"
                className="pr-8 text-2xl leading-tight font-medium tracking-[-0.03em] sm:text-3xl"
              >
                {form.title}
              </h2>
              <p className="text-muted mt-3 leading-relaxed">{form.text}</p>

              <div className="mt-6 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">
                    {form.email.label}
                    <span aria-hidden> *</span>
                  </span>
                  <input
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    autoFocus
                    placeholder={form.email.placeholder}
                    aria-invalid={fieldError === 'email'}
                    className={input}
                  />
                  {fieldError === 'email' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.invalidEmail}
                    </span>
                  )}
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">
                    {form.phone.label}
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={form.phone.placeholder}
                    aria-invalid={fieldError === 'phone'}
                    className={input}
                  />
                  {fieldError === 'phone' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.phone.invalid}
                    </span>
                  )}
                </label>

                <fieldset>
                  <legend className="mb-1.5 text-sm font-medium">
                    {form.nextTender.label}
                    <span aria-hidden> *</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {form.nextTender.options.map((o) => (
                      <label key={o.value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="next_tender"
                          value={o.value}
                          className="peer sr-only"
                        />
                        <span className="border-line peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-ink inline-block rounded-full border px-4 py-2 text-sm transition-colors peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                          {o.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {fieldError === 'tender' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.nextTenderRequired}
                    </span>
                  )}
                </fieldset>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">
                    {form.tenderUrl.label}
                  </span>
                  <input
                    name="tender_url"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={form.tenderUrl.placeholder}
                    aria-invalid={fieldError === 'url'}
                    className={input}
                  />
                  {fieldError === 'url' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.tenderUrl.invalid}
                    </span>
                  )}
                </label>

                <label className="flex cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    name="exclusivity"
                    className="accent-ink mt-0.5 size-4 shrink-0"
                  />
                  <span>{form.exclusivity}</span>
                </label>

                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      name="privacy"
                      required
                      aria-invalid={fieldError === 'privacy'}
                      className="accent-ink mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      {form.privacy.before}
                      <a
                        href="/privacidad"
                        target="_blank"
                        rel="noopener"
                        className="underline underline-offset-2"
                      >
                        {form.privacy.link}
                      </a>
                      {form.privacy.after}
                      <span aria-hidden> *</span>
                    </span>
                  </label>
                  {fieldError === 'privacy' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.privacyRequired}
                    </span>
                  )}
                </div>

                {/* Honeypot: invisible para personas; los bots suelen rellenarlo. */}
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
              </div>

              {status === 'error' && (
                <p
                  role="alert"
                  className="border-line mt-5 rounded-lg border p-3 text-sm"
                >
                  {errorText}
                </p>
              )}

              <Button
                type="submit"
                disabled={status === 'sending'}
                className="mt-6 w-full px-6 py-4 text-base disabled:opacity-60"
              >
                {status === 'sending' ? form.sending : form.submit}
              </Button>
              <p className="text-muted mt-3 text-center text-sm">{form.note}</p>
            </form>
          )}
        </div>
      </dialog>
    </LeadFormContext.Provider>
  )
}
