/** Variante analítica. `organico` = visitas a `/` (indexable); `oferta` = `/oferta` (campañas). */
export type VariantId = 'organico' | 'oferta'

/**
 * Titular en dos partes: la segunda va en gris suave (en el hero, al revés:
 * la primera en gris y la segunda en tinta con rotulador).
 * Los textos admiten marcado ligero que renderiza <RichText />:
 * **negrita** y ==rotulador== (subrayado amarillo de palabra clave).
 */
export type Headline = { lead: string; accent: string }

export type FaqItem = { question: string; answer: string }

/** Contenido propio de la landing (lo que no es común). */
export type VariantContent = {
  meta: { title: string; description: string }
  hero: { headline: Headline; sub: string; cta: string }
  proposalItems: { title: string; text: string }[]
  howStep2Text: string
  priceIncludes: string[]
  faqWhatYouGet: FaqItem
  /** Preguntas que solo existen en esta variante, tras "¿Por qué tengo que revisarla yo?". */
  faqExtra: FaqItem[]
}

/** Contenido completo de una landing, ya compuesto (común + variante). */
export type LandingContent = {
  meta: VariantContent['meta']
  eyebrow: { audience: string }
  hero: VariantContent['hero'] & { priceNote: string }
  hook: { figure: string; text: string }
  problem: {
    headline: Headline
    items: { title: string; text: string }[]
    source: string
  }
  comparison: {
    headline: Headline
    columns: string[]
    rows: { label: string; cells: string[] }[]
  }
  proposal: { headline: Headline; items: VariantContent['proposalItems'] }
  split: {
    ours: { title: string; items: string[] }
    yours: { title: string; items: string[] }
    note: string
  }
  how: {
    title: string
    steps: { title: string; text: string }[]
  }
  price: {
    amount: string
    unit: string
    includes: string[]
    success: { text: string; note: string }
    cta: string
  }
  faq: { title: string; items: FaqItem[] }
  finalCta: { headline: Headline; text: string; note: string; cta: string }
  form: {
    title: string
    text: string
    tender: { label: string; placeholder: string; invalid: string }
    contact: { label: string; placeholder: string; invalid: string }
    privacy: { before: string; link: string; after: string }
    submit: string
    note: string
    sending: string
    close: string
    success: { title: string; text: string }
    notice: { submit: string; success: { title: string; text: string } }
    /** `{email}` se sustituye por el email de contacto. */
    error: string
  }
  footer: { tagline: string; links: { legal: string; privacy: string; contact: string } }
}
