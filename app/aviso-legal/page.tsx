import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Aviso legal · biddo',
  robots: { index: false, follow: true },
}

export default function Page() {
  const { legal, contactEmail, domain, linkedin } = site
  return (
    <LegalPage title="Aviso legal" updated="12 de diciembre de 2026">
      <h2>1. Titular del sitio web</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de
        la Información y de Comercio Electrónico (LSSI-CE), se informa de que el titular
        de {domain} es:
      </p>
      <ul>
        <li>Titular: {legal.holder} (persona física)</li>
        <li>Nombre comercial: biddo</li>
        {legal.taxId && <li>DNI/NIE: {legal.taxId}</li>}
        {legal.address && <li>Domicilio: {legal.address}</li>}
        <li>
          Email de contacto: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </li>
        <li>
          Contacto adicional:{' '}
          <a href={linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </li>
      </ul>

      <h2>2. Objeto</h2>
      <p>
        biddo es un servicio de preparación de ofertas de licitación pública con
        inteligencia artificial y revisión experta. Este sitio web informa sobre el
        servicio y permite solicitar una oferta. Enviar la solicitud no supone contratar
        el servicio ni genera ningún compromiso: el plazo y el precio se confirman contigo
        antes de empezar. Este sitio no admite pagos online.
      </p>

      <h2>3. Condiciones de uso</h2>
      <p>
        El acceso y uso de este sitio web atribuye la condición de usuario e implica la
        aceptación de este aviso legal. El usuario se compromete a hacer un uso adecuado
        del sitio y a no emplearlo para fines ilícitos o lesivos de derechos de terceros.
      </p>

      <h2>4. Propiedad intelectual e industrial</h2>
      <p>
        Los textos, diseños, imágenes, el nombre «biddo» y demás contenidos del sitio son
        titularidad de su titular o se utilizan con la debida autorización. Queda
        prohibida su reproducción, distribución o transformación sin autorización expresa.
      </p>

      <h2>5. Precio y condiciones del servicio</h2>
      <p>
        El precio es de 350 € + IVA por licitación. Además, un 1 % del importe de
        adjudicación (sin IVA) solo si el cliente resulta adjudicatario, con un máximo de
        3.000 € + IVA. Si no resulta adjudicatario, no paga nada más. El 1 % se factura al
        formalizar el contrato; si la licitación queda desierta o se anula, no hay 1 %.
      </p>
      <p>
        Solo se aceptan licitaciones con al menos 8 días hábiles hasta el cierre. Cada
        licitación se prepara para un solo cliente: nunca se prepara la oferta de un
        competidor para la misma licitación.
      </p>

      <h2>6. Responsabilidad</h2>
      <p>
        El titular procura que la información publicada sea correcta, pero no garantiza su
        exactitud ni su disponibilidad continuada. El plazo y las condiciones de cada
        encargo se confirman con la solicitud. El titular no será responsable de los daños
        derivados de interrupciones del sitio o de enlaces a sitios de terceros.
      </p>

      <h2>7. Protección de datos y cookies</h2>
      <p>
        El tratamiento de datos personales se describe en la{' '}
        <a href="/privacidad">política de privacidad</a>. Este sitio no utiliza cookies.
      </p>

      <h2>8. Legislación aplicable</h2>
      <p>
        Este aviso se rige por la legislación española. Para cualquier controversia, las
        partes se someten a los juzgados y tribunales que resulten competentes conforme a
        la normativa aplicable.
      </p>
    </LegalPage>
  )
}
