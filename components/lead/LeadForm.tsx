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
import { normalizeTender, parseContact } from '@/lib/leads'
import { Button } from '../Button'

/**
 * Aviso de las páginas de outreach cuya licitación cierra en menos de 8 días hábiles (o ya
 * cerró): los botones dejan de decir «Pide…» y el formulario solo pide el contacto.
 */
export type Notice = {
  message: string
  /** Texto de los CTA. Sin él (canal «recurrentes») los CTA no cambian y la franja no lleva botón. */
  cta?: string
  /** Texto del botón de envío y de la confirmación; por defecto, los del aviso de la siguiente. */
  submit?: string
  success?: { title: string; text: string }
}

type Ctx = {
  open: () => void
  notice: Notice | null
  setNotice: (n: Notice | null) => void
}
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
 * Formulario de solicitud en un <dialog> modal (foco atrapado y Esc nativos). Dos campos: la
 * licitación (enlace o nº de expediente) y un teléfono o email. Sin pago online.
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
  const [notice, setNotice] = useState<Notice | null>(null)
  const [fieldError, setFieldError] = useState<'tender' | 'contact' | null>(null)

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
    const tender = String(data.get('tender') ?? '')
    if (!notice && !normalizeTender(tender)) return setFieldError('tender')
    if (!parseContact(data.get('contact'))) return setFieldError('contact')
    setFieldError(null)
    setStatus('sending')

    const params = new URLSearchParams(window.location.search)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: notice ? 'aviso' : 'pedido',
          tender: notice ? undefined : tender,
          contact: String(data.get('contact') ?? ''),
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
  const success = notice ? (notice.success ?? form.notice.success) : form.success

  return (
    <LeadFormContext.Provider value={{ open, notice, setNotice }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="lead-title"
        onClick={(e) => e.target === dialogRef.current && close()}
        className="border-line shadow-soft backdrop:bg-ink/40 m-auto w-[min(92vw,30rem)] rounded-2xl border bg-white p-0 backdrop:backdrop-blur-[2px]"
      >
        <div className="relative max-h-[90svh] overflow-y-auto p-5 sm:p-8">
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
                {success.title}
              </h2>
              <p className="text-muted mt-3 leading-relaxed">{success.text}</p>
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
                {notice ? notice.message : form.title}
              </h2>
              {!notice && <p className="text-muted mt-3 leading-relaxed">{form.text}</p>}

              <div className="mt-5 space-y-4">
                {!notice && (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">
                      {form.tender.label}
                      <span aria-hidden> *</span>
                    </span>
                    <input
                      name="tender"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      autoFocus
                      placeholder={form.tender.placeholder}
                      aria-invalid={fieldError === 'tender'}
                      className={input}
                    />
                    {fieldError === 'tender' && (
                      <span role="alert" className="mt-1.5 block text-sm">
                        {form.tender.invalid}
                      </span>
                    )}
                  </label>
                )}

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">
                    {form.contact.label}
                    <span aria-hidden> *</span>
                  </span>
                  <input
                    name="contact"
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    autoFocus={!!notice}
                    placeholder={form.contact.placeholder}
                    aria-invalid={fieldError === 'contact'}
                    className={input}
                  />
                  {fieldError === 'contact' && (
                    <span role="alert" className="mt-1.5 block text-sm">
                      {form.contact.invalid}
                    </span>
                  )}
                </label>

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
                className="mt-5 w-full px-6 py-4 text-base disabled:opacity-60"
              >
                {status === 'sending'
                  ? form.sending
                  : notice
                    ? (notice.submit ?? form.notice.submit)
                    : form.submit}
              </Button>
              {!notice && (
                <p className="text-muted mt-3 text-center text-sm">{form.note}</p>
              )}
              <p className="text-muted mt-2 text-center text-xs leading-snug">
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
              </p>
            </form>
          )}
        </div>
      </dialog>
    </LeadFormContext.Provider>
  )
}
