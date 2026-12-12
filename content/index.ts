import { common } from './common'
import type { LandingContent } from './types'
import { oferta } from './variants/oferta'

/** Compone la landing: bloques comunes + contenido propio. `/` y `/oferta` sirven lo mismo. */
export function getLanding(): LandingContent {
  const v = oferta
  const c = common

  return {
    meta: v.meta,
    eyebrow: c.eyebrow,
    hero: { ...v.hero, priceNote: c.priceNote },
    hook: c.hook,
    problem: {
      headline: c.problem.headline,
      items: c.problem.items.map((i) => ({ ...i })),
      source: c.problem.source,
    },
    comparison: {
      headline: c.comparison.headline,
      columns: [...c.comparison.columns],
      rows: c.comparison.rows.map((r) => ({ label: r.label, cells: [...r.cells] })),
    },
    proposal: { headline: c.proposalHeadline, items: v.proposalItems },
    split: {
      ours: { title: c.split.ours.title, items: [...c.split.ours.items] },
      yours: { title: c.split.yours.title, items: [...c.split.yours.items] },
      note: c.split.note,
    },
    how: {
      title: c.how.title,
      steps: [
        c.how.step1,
        { title: c.how.step2Title, text: v.howStep2Text },
        c.how.step3,
      ],
    },
    price: {
      amount: '350 € + IVA',
      unit: 'por licitación',
      includes: v.priceIncludes,
      success: c.priceSuccess,
      cta: v.hero.cta,
    },
    faq: {
      title: c.faq.title,
      items: [
        c.faq.onTime,
        c.faq.whatToSend,
        v.faqWhatYouGet,
        c.faq.why,
        ...v.faqExtra,
        c.faq.percent,
        c.faq.oneClient,
        c.faq.confidential,
        c.faq.how,
      ],
    },
    finalCta: { ...c.finalCta, cta: v.hero.cta },
    form: {
      ...c.form,
      tender: { ...c.form.tender },
      contact: { ...c.form.contact },
      notice: { ...c.form.notice, success: { ...c.form.notice.success } },
    },
    footer: c.footer,
  }
}
