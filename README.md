# biddo-web

Web pública de [biddo](https://biddo.es): servicio de IA con revisión experta que prepara ofertas de licitación pública para pymes españolas. Desde el 5/12 acepta pedidos: el formulario recoge la solicitud y biddo llama en menos de 24 h laborables para revisar el pliego y confirmar plazo y precio (sin pago online). Precio: 350 € + IVA por licitación y un 1 % del importe de adjudicación (sin IVA) solo si ganan (máximo 3.000 € + IVA).

- Rutas: `/` y `/oferta` (misma landing: oferta completa), `/aviso-legal`, `/privacidad`. `/memoria` redirige (308) a `/`.
- Stack: Next.js 16 (App Router) · TypeScript · Tailwind 4 · GSAP. Hospedaje en Vercel.
- Contexto técnico y decisiones: [`CLAUDE.md`](./CLAUDE.md). Textos: carpeta `content/`.

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y rellena lo que necesites
npm run dev                  # http://localhost:3000
```

Antes de commitear: `npm run format && npm run lint && npm run typecheck`. Build de producción: `npm run build`.

## Tests e2e

Prueban el formulario (dos campos, validaciones, alta con email o teléfono, error, campo trampa, variantes, eventos `cta_click`, `form_open` y `lead_submit`, móvil 375×812), la ruta `/api/leads` (con su límite de peticiones y la comprobación de origen), el cron `/api/keepalive`, los avisos por email, la 404, los textos legales, la indexación (`robots.txt`, sitemap, `llms.txt`, JSON-LD), las cabeceras de seguridad y que la CSP no bloquee nada (Plausible se intercepta: no se envía nada real). Corren contra un build local y **servicios simulados** (Supabase y SMTP): no tocan nada real.

```bash
npx playwright install webkit      # solo la primera vez
npm run test:e2e                   # WebKit, móvil 375×812
E2E_BROWSERS=webkit,firefox,chromium npm run test:e2e   # otros navegadores (instálalos antes)
```

Usan los puertos 3300 (web), 4010 (Supabase simulado) y 4025 (SMTP simulado).

## Métricas de la prueba A/B (Supabase)

Las visitas y los clics en el CTA están en Plausible; los leads, en Supabase. Para ver los leads por variante:

1. Supabase → **SQL Editor → New query**, pega todo [`supabase/metrics.sql`](./supabase/metrics.sql) y pulsa **Run** (se puede repetir sin problema; crea 4 vistas y no toca los datos).
2. Para mirar los números: en el SQL Editor ejecuta `select * from metrics_by_variant;` (también `metrics_by_utm` y `metrics_by_day`), o abre la vista en **Table Editor → Views**. Desde ahí puedes exportar a CSV.
3. Qué contiene cada una:
   - `metrics_by_variant`: leads por variante (`organico` = `/`, `oferta`; `memoria` solo histórico) y tipo (`pedido` / `aviso`), con email, con teléfono y desde outreach.
   - `metrics_by_utm`: leads por variante y UTMs (`(sin utm)` si no hay).
   - `metrics_by_day`: leads por día (hora de Madrid) y variante.
4. Conversión por variante = leads de la variante ÷ visitas de su página en Plausible (`/`, `/oferta`). Las vistas no son accesibles desde la API pública.

## Outreach personalizado (`?c=<slug>`)

`https://biddo.es/?c=<slug>` (también en `/oferta`) muestra, si el slug existe, una franja sobre el hero: «Para [Empresa] · [Licitación] ([Órgano]) cierra el [fecha].». Si la licitación cierra en **menos de 8 días hábiles** (fines de semana y festivos nacionales descontados; `lib/business-days.ts`) o ya ha cerrado, la franja dice «Esta licitación cierra demasiado pronto para prepararla bien…» / «Esta licitación ya ha cerrado…» y todos los botones pasan a «Avísame de la siguiente»: el formulario solo pide un teléfono o email y se guarda como `kind = 'aviso'`. Slug desconocido o sin parámetro: web normal.

- Datos: [`content/outreach.json`](./content/outreach.json) (slug → empresa, licitación, órgano, cierre, sector). Solo se lee en servidor (`lib/outreach.ts`): al navegador solo llega el texto del slug recibido. Los slugs son `nombre-xxxx` (4 caracteres aleatorios). La lista slug → empresa → URL está en `biddo/outreach/slugs.csv` (fuera del repo).
- Las URLs con `?c=` llevan `X-Robots-Tag: noindex` y el canonical sigue siendo `/`.
- El slug (si existe en el JSON) se guarda en la columna `leads.outreach_slug`. **Antes de enviar enlaces, ejecuta [`supabase/outreach_slug.sql`](./supabase/outreach_slug.sql)** en el SQL Editor (`alter table public.leads add column if not exists outreach_slug text;`). Los altas sin slug no dependen de esa columna.
- Leads por enlace: `select outreach_slug, count(*) from leads where outreach_slug is not null group by 1;`
- Plausible no guarda el parámetro `c` en la URL del pageview (solo la ruta y las UTMs); la fuente fiable es la columna del lead. Para añadir un enlace nuevo, edita el JSON y despliega.
- Los tests fijan el reloj con `OUTREACH_NOW` (solo para pruebas).

## Variables de entorno

Todas en Vercel → Settings → Environment Variables, **solo Production**.

| Variable                    | Para qué                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`              | URL del proyecto de Supabase. Solo servidor.                                                    |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave **secret** de Supabase. Solo servidor. Nunca en el repo.                                  |
| `CRON_SECRET`               | Cadena aleatoria larga. Protege `/api/keepalive`: solo Vercel (que la envía sola) puede llamar. |
| `ALERT_SMTP_HOST`           | Servidor SMTP de tu buzón (Hostinger: `smtp.hostinger.com`).                                    |
| `ALERT_SMTP_PORT`           | `465` (TLS).                                                                                    |
| `ALERT_SMTP_USER`           | Buzón desde el que se envía el aviso (p. ej. `alertas@biddo.es`).                               |
| `ALERT_SMTP_PASS`           | Contraseña de ese buzón. Márcala **Sensitive**.                                                 |
| `NEXT_PUBLIC_SITE_URL`      | Opcional. En producción ya es `https://biddo.es`.                                               |

Opcionales: `ALERT_SMTP_FROM` (por defecto, el usuario SMTP), `ALERT_EMAIL_TO` (por defecto, `contacto@biddo.es`), `LEADS_RATE_LIMIT` y `LEADS_RATE_WINDOW_MS` (límite de altas por IP; por defecto 10 cada 10 minutos).
Plausible **no** necesita variable: el script va en `content/site.ts` y solo se carga en producción de Vercel.

## Puesta en marcha (lo que tienes que hacer tú)

### 1. Supabase (leads)

1. En [supabase.com](https://supabase.com) → **New project** `biddo`, con contraseña fuerte y plan Free. (Nuestro proyecto está en Londres, `eu-west-2`, y la política de privacidad lo refleja; si cambias de región, actualízala.)
2. **SQL Editor → New query**: pega **todo** [`supabase/schema.sql`](./supabase/schema.sql) → **Run** ("Success"). Aparece la tabla `leads`.
3. **Project Settings → API Keys**: copia la **Project URL** (→ `SUPABASE_URL`) y la clave **secret** `sb_secret_…` (→ `SUPABASE_SERVICE_ROLE_KEY`). No uses la `anon`/publishable: la tabla está cerrada a propósito (RLS sin políticas).

### 2. Mantener Supabase activo (cron diario)

Los proyectos Free se pausan tras unos días sin actividad. [`vercel.json`](./vercel.json) registra un cron diario (07:00 UTC; en el plan Hobby puede ejecutarse en cualquier momento de esa hora) que llama a `/api/keepalive`, que hace una consulta mínima a Supabase.

1. Genera un secreto: `openssl rand -hex 32`.
2. Vercel → Environment Variables → `CRON_SECRET` = ese valor (Production) → redeploy.
3. Vercel → proyecto → **Settings → Cron Jobs**: debe verse `/api/keepalive`. Pulsa **Run** para probarlo: debe terminar con 200 (con 401, falta o no coincide `CRON_SECRET`).

### 3. Aviso por email si algo falla

Si `/api/leads` no puede guardar un lead (o falla el keep-alive), la web envía un email a `contacto@biddo.es`.

- **Fallo al guardar un lead**: el email incluye los datos del lead (tipo, licitación, email, teléfono, variante, enlace personalizado, UTMs, fecha y versión de la privacidad) como copia de seguridad para poder contactarle igualmente. Llega uno por cada lead fallido (sin límite). Los datos solo van en el cuerpo del email: nunca en el asunto ni en el log de Vercel. Cuando lo recuperes, borra el email (la política de privacidad lo promete).
- **Fallo del keep-alive**: sin datos personales, como mucho uno cada 10 minutos por instancia.

Sin configurar el SMTP solo queda el log de Vercel, **y el lead fallido se pierde**.

1. En Hostinger (hPanel → Emails) crea un buzón dedicado, p. ej. `alertas@biddo.es`, para no poner en Vercel la contraseña del buzón de contacto. Apunta su servidor SMTP y puerto (suele ser `smtp.hostinger.com`, puerto `465`; confírmalo en hPanel).
2. En Vercel añade `ALERT_SMTP_HOST`, `ALERT_SMTP_PORT`, `ALERT_SMTP_USER` y `ALERT_SMTP_PASS` (esta, Sensitive) → redeploy.
3. Prueba opcional: cambia temporalmente `SUPABASE_SERVICE_ROLE_KEY` por un valor falso, redespliega, pulsa **Run** en el cron y comprueba que llega el email; restaura la clave y redespliega.

### 4. Plausible (analítica sin cookies)

El script del sitio (`pa-….js`) ya está integrado en [`content/site.ts`](./content/site.ts) y [`components/Analytics.tsx`](./components/Analytics.tsx), y solo se carga en producción. Eventos: `cta_click`, `form_open` y `lead_submit` (objetivos ya creados en Plausible). Única propiedad personalizada: `slug` (solo con `?c=`). La variante se ve filtrando por página (`/`, `/oferta`).

### 5. Cómo verificar que todo funciona

En producción, con una ventana normal (un bloqueador de anuncios bloquea Plausible):

1. Abre `https://biddo.es/oferta?utm_source=prueba&utm_medium=prueba&utm_campaign=prueba`, pulsa **Pide tu oferta**, comprueba que el formulario promete la llamada en menos de 24 h laborables y no habla de lista de espera, y envía un enlace de licitación de prueba y un email tuyo → "Recibido." y te llega el correo «Hemos recibido tu solicitud».
   - **Antes de desplegar este cambio**, ejecuta [`supabase/2026-12-12_dos_campos.sql`](./supabase/2026-12-12_dos_campos.sql) en el SQL Editor de Supabase (añade `tender` y `kind`, y deja `email` y `next_tender` como opcionales con la restricción «teléfono o email»). Es segura con el código antiguo y el nuevo y no toca los datos existentes. Y opcionalmente [`supabase/metrics.sql`](./supabase/metrics.sql) para actualizar las vistas. Si se despliega el código antes que la migración, el guardado falla (la persona ve el error) y el aviso interno lleva todos sus datos.
2. Supabase → **Table Editor → leads**: fila con `variant = oferta`, `kind = pedido`, `tender`, `email` (o `phone`), `utm_* = prueba`, `privacy_accepted_at` y `privacy_version`. Repite con el mismo email: sale una fila nueva (una misma empresa puede pedir varias licitaciones). Llega un email «Nueva solicitud biddo: …» a contacto@biddo.es por cada solicitud (necesita `ALERT_SMTP_*`). **Borra la fila de prueba.**
3. Plausible: en pocos minutos, visita a `/oferta` y los objetivos `cta_click` y `lead_submit`.
4. `curl -s https://biddo.es | grep -c sb_secret` debe dar `0`.
5. Cron: **Settings → Cron Jobs → Run** → 200.

## Lanzamiento

El sitio está publicado e indexable (`site.indexable = true` en `content/site.ts`). `/oferta` y las páginas legales son siempre `noindex`. Con el flag en `false` todo el sitio vuelve a `noindex` (modo pre-lanzamiento). Las tareas pendientes (DNI y domicilio en los legales, Search Console, pruebas en Firefox e iPhone, etc.) están en [`CLAUDE.md`](./CLAUDE.md) ("Lanzamiento y tareas pendientes").
