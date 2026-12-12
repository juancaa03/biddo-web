import { getLanding } from '@/content'
import { site } from '@/content/site'

/**
 * Datos estructurados de `/` (Organization, Service con Offer y FAQPage).
 * Sin datos inventados: no hay logo todavía, así que no se incluye.
 */
export function landingJsonLd() {
  const { faq } = getLanding()
  const org = `${site.url}/#organization`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': org,
        name: site.name,
        url: site.url,
        email: site.contactEmail,
        founder: {
          '@type': 'Person',
          name: site.legal.holder,
          sameAs: site.linkedin,
        },
      },
      {
        '@type': 'Service',
        '@id': `${site.url}/#service`,
        name: 'biddo · Oferta de licitación con IA y revisión experta',
        serviceType: 'Preparación de ofertas de licitación pública',
        description:
          'Preparamos los tres sobres de tu oferta de licitación con IA y los revisa un experto. Tú das el toque final.',
        provider: { '@id': org },
        areaServed: { '@type': 'Country', name: 'España' },
        offers: {
          '@type': 'Offer',
          price: site.price.amount,
          priceCurrency: site.price.currency,
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: site.price.amount,
            priceCurrency: site.price.currency,
            valueAddedTaxIncluded: false,
            unitText: 'licitación',
          },
          description:
            '350 € + IVA por licitación, más un 1 % del importe de adjudicación (sin IVA) solo si el cliente gana, con un máximo de 3.000 € + IVA. Si no gana, no paga nada más.',
          availability: 'https://schema.org/InStock',
          url: site.url,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.items.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  }
}
