import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Privacidad · biddo',
  robots: { index: false, follow: true },
}

export default function Page() {
  const { legal, contactEmail, privacyVersion } = site
  return (
    <LegalPage title="Política de privacidad" updated="3 de diciembre de 2026">
      <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
        Versión {privacyVersion}
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Responsable: {legal.holder}</li>
        <li>NIF: {legal.taxId}</li>
        <li>Domicilio: {legal.address}</li>
        <li>
          Contacto: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </li>
      </ul>

      <h2>2. Qué datos tratamos</h2>
      <p>Cuando te apuntas a la lista de espera, guardamos:</p>
      <ul>
        <li>Tu email (obligatorio).</li>
        <li>
          Cuándo es tu próxima licitación, a elegir entre «este mes», «en 1–3 meses» o
          «sin fecha» (obligatorio).
        </li>
        <li>Si te interesa la opción de exclusividad.</li>
        <li>
          La página desde la que te apuntas y, si existen, los parámetros de campaña de la
          URL (utm_source, utm_medium, utm_campaign).
        </li>
        <li>La fecha en que aceptas esta política y la versión que aceptas.</li>
      </ul>
      <p>
        No usamos cookies ni almacenamiento local. Medimos las visitas con una herramienta
        de analítica que no usa cookies ni identifica a las personas.
      </p>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>Avisarte cuando abramos el servicio, antes que al resto.</li>
        <li>
          Entender el interés que despierta el servicio (por plazo de tu próxima
          licitación, página de origen y exclusividad) para decidir cómo lanzarlo.
        </li>
      </ul>
      <p>
        Apuntarte no supone contratar nada ni genera compromiso. No tomamos decisiones
        automatizadas sobre ti ni cedemos tus datos a otras empresas para sus fines.
      </p>

      <h2>4. Base jurídica</h2>
      <p>
        Tu consentimiento (artículo 6.1.a del RGPD), que das marcando la casilla del
        formulario. Puedes retirarlo en cualquier momento escribiéndonos; la retirada no
        afecta a lo hecho antes.
      </p>

      <h2>5. Con quién compartimos los datos</h2>
      <p>
        Solo con proveedores que nos prestan servicios y tratan los datos por nuestra
        cuenta:
      </p>
      <ul>
        <li>Supabase: base de datos donde se guarda la lista de espera (región UE).</li>
        <li>Vercel: alojamiento del sitio web.</li>
        <li>
          Plausible Analytics: estadísticas de visitas sin cookies ni datos personales.
        </li>
        <li>
          Proveedor de correo de contacto@biddo.es, cuando nos escribes o te escribimos.
        </li>
      </ul>
      <p>
        Si algún proveedor trata datos fuera del Espacio Económico Europeo, lo hace con
        las garantías previstas en el RGPD (por ejemplo, cláusulas contractuales tipo).
      </p>

      <h2>6. Cuánto tiempo los conservamos</h2>
      <p>
        Mientras mantengamos la lista de espera y hasta que retires tu consentimiento o
        nos pidas la supresión. Después, los bloqueamos durante los plazos legales de
        prescripción de posibles responsabilidades y los eliminamos.
      </p>

      <h2>7. Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de acceso, rectificación, supresión, oposición,
        limitación del tratamiento y portabilidad, y retirar tu consentimiento,
        escribiendo a <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Si crees que
        no hemos atendido bien tus derechos, puedes reclamar ante la Agencia Española de
        Protección de Datos (<a href="https://www.aepd.es">www.aepd.es</a>).
      </p>
    </LegalPage>
  )
}
