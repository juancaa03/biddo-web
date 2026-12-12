import type { Metadata } from 'next'
import { LegalPage } from '@/components/LegalPage'
import { site } from '@/content/site'

export const metadata: Metadata = {
  title: 'Privacidad · biddo',
  robots: { index: false, follow: true },
}

export default function Page() {
  const { legal, contactEmail, privacyVersion, linkedin } = site
  return (
    <LegalPage title="Política de privacidad" updated="12 de diciembre de 2026">
      <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
        Versión {privacyVersion}
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Responsable: {legal.holder} (nombre comercial: biddo)</li>
        {legal.taxId && <li>DNI/NIE: {legal.taxId}</li>}
        {legal.address && <li>Domicilio: {legal.address}</li>}
        <li>
          Contacto: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </li>
        <li>
          Contacto adicional:{' '}
          <a href={linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </li>
      </ul>

      <h2>2. Qué datos tratamos</h2>
      <p>Cuando nos pides una oferta, guardamos:</p>
      <ul>
        <li>
          La licitación que nos indicas: enlace o número de expediente (obligatorio).
        </li>
        <li>Un teléfono o un email, el que prefieras (obligatorio uno de los dos).</li>
        <li>
          Si llegas desde un enlace de una licitación que cierra pronto o ya ha cerrado y
          nos pides que te avisemos de la siguiente, solo guardamos tu teléfono o email
          (sin licitación).
        </li>
        <li>
          La página desde la que nos escribes y, si existen, los parámetros de campaña de
          la URL (utm_source, utm_medium, utm_campaign).
        </li>
        <li>
          Si llegas desde un enlace personalizado que te hemos enviado, el identificador
          de ese enlace (para saber desde cuál nos escribes).
        </li>
        <li>
          La fecha en que envías la solicitud y la versión de esta política que se te
          muestra al enviarla.
        </li>
      </ul>
      <p>
        Cada solicitud nos llega además por email al buzón del responsable,
        contacto@biddo.es, con los datos que has rellenado, para poder contactarte en el
        plazo indicado. Ese email se conserva solo mientras atendemos tu solicitud y, en
        todo caso, dentro del plazo de conservación indicado más abajo. Si un fallo
        técnico impide guardar tu solicitud en la base de datos, ese aviso es la copia que
        nos permite atenderte igualmente.
      </p>
      <p>
        Si nos dejas tu email al pedir una oferta, te enviamos un correo de confirmación
        de que hemos recibido tu solicitud. Si solo nos dejas un teléfono, no te enviamos
        ese correo.
      </p>
      <p>
        Al servir la web, el proveedor de alojamiento puede registrar tu dirección IP y
        datos técnicos del navegador por motivos de seguridad y funcionamiento.
      </p>
      <p>
        No usamos cookies ni almacenamiento local. Medimos las visitas con una herramienta
        de analítica que no usa cookies ni guarda tu dirección IP. Los enlaces de nuestros
        correos llevan un identificador de campaña por empresa, para medir qué empresas
        visitan la web: ese identificador llega a la herramienta de analítica junto con la
        visita y, si envías una solicitud, se guarda con ella.
      </p>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>
          Contactarte para atender tu solicitud: revisar el pliego y confirmarte plazo y
          precio. Solo te contactaremos para eso.
        </li>
        <li>Avisarte de la siguiente licitación, si nos lo has pedido.</li>
        <li>
          Entender el interés que despierta el servicio (por página de origen y campaña)
          para decidir cómo mejorarlo.
        </li>
      </ul>
      <p>
        Enviar la solicitud no supone contratar nada ni genera compromiso: el plazo y el
        precio se confirman contigo antes de empezar. No hay pago online. No tomamos
        decisiones automatizadas sobre ti ni cedemos tus datos a otras empresas para sus
        fines.
      </p>

      <h2>4. Base jurídica</h2>
      <p>
        La aplicación de medidas precontractuales a petición del interesado (artículo
        6.1.b del RGPD): tratamos tus datos para responder a la solicitud que nos envías
        (o para avisarte de la siguiente licitación, si nos lo pides).
      </p>

      <h2>5. Con quién compartimos los datos</h2>
      <p>
        Solo con proveedores que nos prestan servicios y tratan los datos por nuestra
        cuenta:
      </p>
      <ul>
        <li>
          Supabase (Supabase, Inc.): base de datos donde se guardan las solicitudes. Los
          datos se alojan en el Reino Unido (Londres), país con decisión de adecuación de
          la Comisión Europea.
        </li>
        <li>
          Vercel (Vercel Inc., EE. UU.): alojamiento del sitio web y funcionamiento del
          formulario.
        </li>
        <li>
          Plausible Analytics (Plausible Insights OÜ, Estonia): estadísticas de visitas
          sin cookies ni datos personales.
        </li>
        <li>
          Proveedor de correo de contacto@biddo.es, cuando nos escribes o te escribimos y
          para recibir el aviso de cada solicitud (ver el apartado 2).
        </li>
      </ul>
      <p>
        Los datos de las solicitudes se guardan en el Reino Unido, que cuenta con una
        decisión de adecuación de la Comisión Europea: no necesitan garantías adicionales.
        Vercel y Supabase son empresas estadounidenses, por lo que puede haber
        transferencias internacionales de datos a EE. UU. (por ejemplo, al servir la web o
        por el soporte del proveedor). Se realizan con las garantías del RGPD: cláusulas
        contractuales tipo de la Comisión Europea y, cuando el proveedor esté adherido, el
        Marco de Privacidad de Datos UE-EE. UU. Tienes derecho a pedirnos más información
        sobre estas garantías.
      </p>

      <h2>6. Cuánto tiempo los conservamos</h2>
      <p>
        Un máximo de 24 meses desde que nos escribes, o hasta que nos pidas la supresión,
        lo que ocurra antes. Después los eliminamos; solo los mantendremos bloqueados si
        una obligación legal lo exige.
      </p>

      <h2>7. Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de acceso, rectificación, supresión, oposición,
        limitación del tratamiento y portabilidad, escribiendo a{' '}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Si crees que no hemos
        atendido bien tus derechos, puedes reclamar ante la Agencia Española de Protección
        de Datos (<a href="https://www.aepd.es">www.aepd.es</a>).
      </p>
    </LegalPage>
  )
}
