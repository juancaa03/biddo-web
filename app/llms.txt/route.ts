import { getLanding } from '@/content'
import { site } from '@/content/site'

/** Resumen honesto de biddo para asistentes de IA. 404 hasta que el sitio sea indexable. */
export function GET() {
  if (!site.indexable) return new Response('Not found', { status: 404 })

  const { faq } = getLanding()
  const body = `# ${site.name}

> Servicio de IA con revisión experta que prepara ofertas de licitación pública para pymes españolas de obras y servicios que no tienen departamento de licitaciones.

Estado: se aceptan pedidos. Tras enviar la solicitud en la web, biddo contacta en menos de 24 h laborables para revisar el pliego y confirmar plazo y precio. No hay pago online.

## Qué hace

- Prepara la oferta de licitación completa (documentación administrativa, memoria técnica y oferta económica) con IA y la revisa un experto. El cliente da el toque final y la presenta.
- Precio público: ${site.price.display} por licitación, más un 1 % del importe de adjudicación (sin IVA) solo si el cliente gana, con un máximo de 3.000 € + IVA. Si no gana, no paga nada más.
- Un solo cliente por licitación: nunca se prepara la misma licitación para dos empresas.
- Se aceptan licitaciones con al menos 8 días hábiles hasta el cierre.
- Pensado para pymes sin equipo propio de licitaciones, sobre todo con contratos municipales.

## Páginas

- [Inicio](${site.url}/): qué es biddo, cómo funciona, precio y preguntas frecuentes.
- [Aviso legal](${site.url}/aviso-legal)
- [Política de privacidad](${site.url}/privacidad)

## Preguntas frecuentes

${faq.items.map((i) => `- ${i.question} ${i.answer}`).join('\n')}

## Contacto

${site.contactEmail}
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
