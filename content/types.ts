/** Variante analítica. `organico` = visitas a `/` (versión B, indexable). */
export type VariantId = 'organico' | 'memoria' | 'oferta'

/** Alcance del servicio: A = memoria técnica, B = oferta completa. */
export type Scope = 'memoria' | 'oferta'

/**
 * Titular en dos partes: la segunda va en gris suave.
 * Los textos admiten marcado ligero que renderiza <RichText />:
 * **negrita** y ==rotulador== (subrayado amarillo de palabra clave).
 */
export type Headline = { lead: string; accent: string }

export type FaqItem = { question: string; answer: string }

/** Lo único que cambia entre las variantes A y B. */
export type VariantContent = {
  meta: { title: string; description: string }
  hero: { headline: Headline; sub: string }
  proposalItems: { title: string; text: string }[]
  howStep2Text: string
  priceIncludes: string[]
  faqWhatYouGet: FaqItem
  /** Preguntas que solo existen en esta variante, tras "¿Por qué tengo que revisarla yo?". */
  faqExtra: FaqItem[]
}

/** Contenido completo de una landing, ya compuesto (común + variante). */
export type LandingContent = {
  scope: Scope
  meta: VariantContent['meta']
  eyebrow: { audience: string }
  hero: VariantContent['hero'] & { cta: string; priceNote: string }
  hook: { figure: string; text: string; source: string }
  problem: { headline: Headline; items: string[] }
  comparison: {
    headline: Headline
    columns: string[]
    rows: { label: string; cells: string[] }[]
  }
  proposal: { headline: Headline; items: VariantContent['proposalItems'] }
  how: {
    title: string
    steps: { title: string; text: string }[]
  }
  price: {
    amount: string
    unit: string
    includes: string[]
    optional: { title: string; text: string }
    cta: string
  }
  faq: { title: string; items: FaqItem[] }
  finalCta: { headline: Headline; text: string; cta: string }
  form: {
    title: string
    text: string
    email: { label: string; placeholder: string }
    company: { label: string; placeholder: string }
    sector: {
      label: string
      options: { value: 'obras' | 'servicios' | 'otro'; label: string }[]
    }
    exclusivity: string
    privacy: { before: string; link: string }
    submit: string
    sending: string
    close: string
    invalidEmail: string
    privacyRequired: string
    success: { title: string; text: string }
    /** `{email}` se sustituye por el email de contacto. */
    error: string
  }
  footer: { tagline: string; links: { legal: string; privacy: string; contact: string } }
}
