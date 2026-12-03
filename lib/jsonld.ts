import { getLanding } from '@/content'
import { site } from '@/content/site'

/**
 * Datos estructurados de `/` (Organization, Service con Offer y FAQPage).
 * Sin datos inventados: no hay logo todavía, así que no se incluye.
 */
export function landingJsonLd() {
  const { faq } = getLanding('organico')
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
        name: 'biddo · Oferta de licitación con IA y revisión humana',
        serviceType: 'Preparación de ofertas de licitación pública',
        description:
          'Preparamos los tres sobres de tu oferta de licitación con IA y los revisa una persona. Tú das el toque final.',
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
          // Honestidad: el servicio aún no está abierto (lista de espera).
          availability: 'https://schema.org/PreOrder',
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
