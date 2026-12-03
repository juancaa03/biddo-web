# biddo-web

Web pública de [biddo](https://biddo.es): servicio de IA con revisión humana que prepara ofertas de licitación pública para pymes españolas. Ahora mismo es un test "fake door" A/B con lista de espera (el servicio aún no está abierto).

- Rutas: `/` y `/oferta` (versión B, oferta completa), `/memoria` (versión A, solo memoria técnica), `/aviso-legal`, `/privacidad`.
- Stack: Next.js 16 (App Router) · TypeScript · Tailwind 4 · GSAP. Hospedaje en Vercel.
- Contexto técnico y decisiones: [`CLAUDE.md`](./CLAUDE.md). Textos: carpeta `content/`.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y rellena lo que necesites
npm run dev                  # http://localhost:3000
```

Antes de commitear: `npm run format && npm run lint && npm run typecheck`. Build de producción: `npm run build`.

## Variables de entorno

| Variable                       | Dónde               | Para qué                                                        |
| ------------------------------ | ------------------- | --------------------------------------------------------------- |
| `SUPABASE_URL`                 | Vercel (Production) | URL del proyecto de Supabase. Solo servidor.                    |
| `SUPABASE_SERVICE_ROLE_KEY`    | Vercel (Production) | Clave **secret** de Supabase. Solo servidor. Nunca en el repo.  |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Vercel (Production) | `biddo.es`. Si falta, Plausible no se carga (local y previews). |
| `NEXT_PUBLIC_SITE_URL`         | Opcional            | `https://biddo.es`. En producción ya es el valor por defecto.   |

## Puesta en marcha (lo que tienes que hacer tú)

Orden: Supabase → Plausible → variables en Vercel → redeploy → verificar.

### 1. Supabase (leads)

1. Entra en [supabase.com](https://supabase.com) → **New project**. Nombre `biddo`, una contraseña de base de datos fuerte (guárdala en tu gestor de contraseñas) y región de la **UE** (Frankfurt o Irlanda). Plan Free.
2. Cuando termine de crearse: **SQL Editor → New query**. Pega **todo** el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y pulsa **Run**. Debe salir "Success". En **Table Editor** aparece la tabla `leads` (vacía).
3. **Project Settings → API Keys**:
   - Copia la **Project URL** (`https://xxxx.supabase.co`) → será `SUPABASE_URL`.
   - Copia la clave **secret** (`sb_secret_…`; pulsa "Reveal") → será `SUPABASE_SERVICE_ROLE_KEY`. Si tu panel aún muestra las claves antiguas, vale la `service_role`.
   - **No** uses la clave `anon`/publishable: la tabla está cerrada a propósito (RLS activado y sin políticas); solo el servidor, con la secret, puede escribir.
4. Aviso: los proyectos Free de Supabase se **pausan tras unos días sin actividad**. Mientras haya tráfico y altas no pasa, pero si la web queda parada, entra en el panel y reactiva el proyecto (o pasa a un plan de pago antes de campañas).

### 2. Plausible (analítica sin cookies)

1. Entra en [plausible.io](https://plausible.io) y crea la cuenta (hay prueba gratuita; comprueba la oferta vigente).
2. **Add a site**: dominio `biddo.es`, zona horaria `Europe/Madrid`. No hace falta instalar el script: ya está en la web.
3. **Site Settings → Goals → Add goal → Custom event**: crea `cta_click` y otro `lead_submit` (exactamente así, en minúsculas).
4. No uses propiedades personalizadas (son del plan Business): la variante se ve filtrando por página (`/`, `/memoria`, `/oferta`) y las UTMs por la pestaña de campañas.

### 3. Variables en Vercel y redeploy

1. Vercel → proyecto → **Settings → Environment Variables**.
2. Añade las 3 variables de la tabla (más `NEXT_PUBLIC_SITE_URL` si quieres), marcando **solo "Production"** (desmarca Preview y Development). Marca `SUPABASE_SERVICE_ROLE_KEY` como **Sensitive**.
3. **Deployments → último despliegue → ⋯ → Redeploy.** Es obligatorio: las variables `NEXT_PUBLIC_*` se incrustan al hacer el build.

### 4. Cómo verificar que todo funciona

Prueba en producción, con una ventana normal (sin bloqueador de anuncios, que bloquea Plausible):

1. Abre `https://biddo.es/oferta?utm_source=prueba&utm_medium=prueba&utm_campaign=prueba`, pulsa **Pedir mi oferta**, comprueba que pone "Aún no hemos abierto…" y envía un email tuyo con una opción de "próxima licitación" y la privacidad marcada. Debe salir "¡Apuntado!".
2. Supabase → **Table Editor → leads**: debe haber una fila con tu email en minúsculas, `variant = oferta`, `utm_*` = `prueba`, `next_tender`, `exclusivity`, `privacy_accepted_at` y `privacy_version`.
3. Repite con el **mismo email**: sigue saliendo "¡Apuntado!" pero **no** aparece otra fila (duplicado ignorado).
4. Plausible → dashboard de `biddo.es`: en pocos minutos verás la visita a `/oferta`; en **Goal conversions**, `cta_click` y `lead_submit`.
5. Comprueba que no se filtra la clave: `curl -s https://biddo.es | grep -c sb_secret` debe devolver `0`.
6. **Borra la fila de prueba** en Table Editor (selecciónala → Delete) para no contaminar los datos.
7. Si el formulario muestra "Algo ha fallado…": revisa Vercel → **Logs** del despliegue (busca `[leads]`) y que las dos variables de Supabase estén en Production y se haya redesplegado.

## Antes de lanzar

Todo el sitio es `noindex` hasta que se active `site.indexable` en `content/site.ts`. Con el flag en `true` se activan solos `robots.txt` abierto, `sitemap.xml` (solo `/`), JSON-LD (Organization, Service con Offer de 350 EUR + IVA y FAQPage) y `/llms.txt`; `/memoria`, `/oferta` y las páginas legales siguen siempre en `noindex`. La lista completa y obligatoria está en [`CLAUDE.md`](./CLAUDE.md) ("Antes de lanzar").
