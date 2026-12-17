# biddo-web — contexto técnico

Web pública de biddo. Repo propio: `github.com/juancaa03/biddo-web` (clonado en esta carpeta). El contexto de producto está en `../CLAUDE.md` (fuera de este repo; si no lo tienes, resumen abajo).

**Reglas que afectan al código y al contenido:**

- Español de España; "pyme" con y; tuteo; directo y sin humo.
- Prohibido inventar testimonios, logos, cifras de clientes, % de éxito o plazos. No nombrar competidores.
- Los textos vienen escritos por el fundador: se usan **tal cual** en `content/`. No reescribir ni alargar; si no encajan en el diseño, preguntar.
- Datos legales no conocidos: nunca inventados; se dejan sin definir en `content/site.ts` y las páginas legales no muestran esa línea (sin `[PENDIENTE]` visibles).
- **Desde el 5/12 biddo acepta pedidos** (decisión de Juanca; sustituye al "fake door"/lista de espera). La web no dice "aún no hemos abierto" ni nada de lista de espera. Flujo: CTA "Pide tu oferta" → formulario de **dos campos** (licitación: enlace o nº de expediente; y teléfono o email) → confirmación "Recibido. Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio." **Ningún pago online.** No inventar plazos ni promesas distintas de esas.
- **Decisiones del 12/12 (presentación al tribunal, 14/12)**: precio **350 € + IVA por licitación y un 1 % del importe de adjudicación (sin IVA) solo si ganan, máximo 3.000 € + IVA; si no ganan, nada más** (el 1 % se factura al formalizar el contrato; desierta o anulada = sin 1 %). Nunca "precio cerrado" ni "sin presupuestos". **Revisión experta** ("un experto", nunca "una persona" / "revisión humana"). **Un solo cliente por licitación, siempre**: ya no hay exclusividad (ni opción ni casilla). Solo se aceptan licitaciones con **al menos 8 días hábiles hasta el cierre** (fines de semana y festivos nacionales descontados). Consultoras: "700–3.000 €". Pie de datos: "Diseñado con el feedback de más de 50 empresas del sector." **`/memoria` ya no existe** (redirige a `/`).
- Mockups y ejemplos: **genéricos**, nunca un organismo, ayuntamiento o expediente real (expediente "000/2026"). No se rotulan "Ejemplo ilustrativo".
- No publicar datos de la encuesta interna salvo los ya autorizados (ver `../CLAUDE.md`, "Datos publicados"). El pie de los datos aparece **una sola vez**, al final de Problema (la franja del gancho no lleva pie), y es "Diseñado con el feedback de más de 50 empresas del sector." (`content/common.ts`, `dataSource`; lo comprueba `e2e/content.spec.ts`).

## Stack

- Next.js 16 (App Router) + TypeScript (strict) + Tailwind CSS 4. **Esta versión es posterior a lo que muchos modelos conocen**: antes de escribir código de Next, consulta `node_modules/next/dist/docs/` (ver `AGENTS.md`).
- ESLint + Prettier (con ordenador de clases Tailwind).
- Despliegue: Vercel (Hobby durante la validación) con dominio `biddo.es`; `www.biddo.es` redirige (301) a `biddo.es` desde `next.config.ts`. El import y los dominios los gestiona Juanca desde la web de Vercel.
- Sin auth, sin base de datos compleja, sin features que el test no necesite. Una sola tabla en Supabase (`supabase/schema.sql`).
- Páginas estáticas: nada importante depende de JS; HTML semántico; un solo H1 por página.

## Lanzamiento y tareas pendientes

**Estado (12/12): en producción el commit `fbc4e2e`** (`main` → Vercel, despliegue en ~1 min; 260 slugs en `content/outreach.json`; ver «Personalización por enlace» para el estado actual). Pendiente de OK de Juanca: los cambios del 12/12 (precio con 1 %, experto, sin exclusividad, sin `/memoria`, formulario de dos campos, avisos en outreach, bloque «Lo que hacemos / Lo que pones tú»); requieren ejecutar **`supabase/2026-12-12_dos_campos.sql` ANTES de desplegar**. **Publicado e indexable (desde 4/12).** `site.indexable = true` en `content/site.ts` (flag único). Con él, `/` es indexable y canónica; `robots.txt` abierto a buscadores y bots de IA con `sitemap.xml` (solo `/`); `/llms.txt`; JSON-LD de `/`. **`/oferta`, `/aviso-legal` y `/privacidad` son SIEMPRE `noindex`** (metadata + cabecera `X-Robots-Tag`, ver `next.config.ts`): no tocar. Con el flag en `false` todo el sitio vuelve a `noindex` (modo pre-lanzamiento).

Pendiente (en este orden de importancia):

1. ⚠️ **Legales**: rellenar `site.legal.taxId` (DNI/NIE) y `site.legal.address` (domicilio) en `content/site.ts`; aparecen solos en `/aviso-legal` y `/privacidad`. Decisión de Juanca (4/12): se completan más adelante, pero son datos obligatorios (LSSI art. 10; RGPD art. 13) y la web ya está publicada sin ellos. Después, revisión legal de ambos textos. Si cambia el texto de privacidad, subir `site.privacyVersion`.
2. Search Console: registrar `https://biddo.es` y enviar el sitemap; comprobar la imagen OG con el depurador de LinkedIn y en WhatsApp.
3. Probar a mano: **Firefox** (el de Playwright no arranca en la máquina de desarrollo: escena GSAP, `<dialog>`, `backdrop-blur`) y Safari en iPhone real.
4. Verificar con tráfico real: eventos de Plausible (`cta_click`, `form_open`, `lead_submit`, con la propiedad `slug` si la URL lleva `?c=`; el script ignora navegadores automatizados, así que no se puede probar con Playwright) y el cron de Vercel (**Settings → Cron Jobs → Run** → 200, requiere `CRON_SECRET`).
5. ~~Confirmar `supabase/outreach_slug.sql` en producción~~ **Hecho (5/12): Juanca comprobó en el Supabase de producción que la columna `outreach_slug` existe** (los leads con `?c=` se guardan con su slug).
   5b. Primera visita real con `?c=<slug>` (CTA → formulario → envío de prueba): comprobar en Plausible que pageview, `cta_click`, `form_open` y `lead_submit` llevan la propiedad `slug` (goal `form_open` y prop `slug` ya creados en el panel, 5/12).
6. Sustituir el favicon/OG provisionales cuando haya logo (ver "Identidad de marca provisional").
7. Cuando se cobre: alta de autónomo, condiciones de contratación y facturación. Registro de actividades de tratamiento, DPA con Supabase/Vercel/Plausible/correo, procedimiento de derechos y brechas.
8. Mejoras opcionales: regla de rate limit en Vercel Firewall si llegan ataques; una CSP con nonces si se quiere quitar `unsafe-inline` (implica páginas dinámicas).

Hecho (4/12): Lighthouse móvil con `indexable = true`: Performance 98, Accesibilidad 100, Buenas prácticas 96, SEO 100 (aviso: ~22 % del texto a 11,5 px en etiquetas mono y mockups de la escena; no afecta a la nota). Tests e2e (`npm run test:e2e`) pasan.

## Estructura

```
app/            rutas: /, /oferta, /aviso-legal, /privacidad, api/leads, robots, iconos y OG
components/     UI reutilizable (sin textos hardcodeados); lead/ = formulario y CTA
content/        textos de cada variante y site.ts (flag indexable, dominio, contacto, precio)
lib/            analítica, validación y cliente de leads, plantilla de imágenes OG
assets/fonts/   Geist (TTF, licencia OFL) para las imágenes OG
supabase/       schema.sql de la tabla leads
public/         estáticos (pendiente: llms.txt)
```

## Rutas

| Ruta       | Variante analítica                                             | Indexación          |
| ---------- | -------------------------------------------------------------- | ------------------- |
| `/`        | `organico`                                                     | indexable, canónica |
| `/oferta`  | `oferta`                                                       | `noindex`           |
| `/memoria` | — (redirige 308 a `/`, conserva la consulta; `next.config.ts`) | —                   |

- Misma landing en `/` y `/oferta`; solo cambia la etiqueta de variante. (Hasta el 12/12 había una variante A «solo memoria» en `/memoria`: eliminada; el valor `memoria` solo existe en filas antiguas de `leads`.)
- `/oferta` **no** va en `sitemap.xml` y **no** se bloquea en `robots.txt` (si se bloquea, el `noindex` no se lee).
- `robots.txt` permite buscadores y bots de IA: Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot.
- JSON-LD (solo en `/`): `Organization`, `Service` (con `Offer` de 350 EUR, IVA no incluido, y la descripción del 1 % solo si ganan, `areaServed` España) y `FAQPage`. Organization con `founder` (titular y LinkedIn); sin logo todavía.
- `public/llms.txt` con resumen honesto de biddo y enlaces.
- Open Graph + imagen para compartir en LinkedIn.
- Sin cookies ni localStorage: variante y UTMs se leen de la ruta/URL en el momento del envío.

## Diseño

- Móvil primero; hero legible en un pantallazo (H1 + sub + botón + precio). **Navbar siempre visible** (`SiteHeader`, sticky, translúcida con `backdrop-blur`): logo + CTA ("Pide tu oferta") en móvil y escritorio. **No hay barra fija inferior** (decisión: nunca dos CTAs fijos).
- Orden de secciones (`components/Landing.tsx`, dentro de `LeadFormProvider`): Hero → Dato gancho → Problema → Propuesta → Comparativa → **Escena "Cómo funciona"** → **Reparto «Lo que hacemos / Lo que pones tú»** (`Split`; explica el sobre C «Pendiente de tu cifra») → Precio → FAQ → CTA final → Footer (Aviso legal · Privacidad · Contacto `contacto@biddo.es`). Secciones con `Section.tsx`; los textos salen de `content/`.
- Problema: titular "Preparar una oferta. / ==Una semana perdida==." y 4 dolores (titular + una línea) con datos de la encuesta autorizados por Juanca (ver `../CLAUDE.md`, "Datos publicados"); pie con la fuente.
- Precio: "350 € + IVA" en una línea (`clamp` + `nowrap`), checklist, botón y tarjeta con el 1 % solo si ganan (tope 3.000 € + IVA, cuándo se factura). Comparativa: tabla en escritorio, tarjetas apiladas en móvil.
- `/aviso-legal` y `/privacidad` (`LegalPage`): titular **Juan Carlos Medinilla Alonso** (persona física), contacto@biddo.es y LinkedIn. ⚠️ **PENDIENTE (decisión de Juanca, 4/12): DNI/NIE y domicilio** (`site.legal.taxId` y `site.legal.address`); cuando se rellenen aparecen solos en ambas páginas. Son datos obligatorios (LSSI art. 10; RGPD art. 13): completarlos cuanto antes. **Requieren revisión legal**.
- Minimalista, delicado y moderno, con personalidad propia. **No copiar ninguna web de referencia.** Titulares grandes, mucho aire, bordes de 1px, sombras muy suaves.
- Tipografía: **Geist** (sans) y **Geist Mono** para etiquetas de estado tipo expediente (`SOBRE B · MEMORIA TÉCNICA`). Sin serif cursiva: la segunda parte de cada titular va en gris (`text-muted`).
- Paleta de marca (tokens en `app/globals.css`): fondo `#FFFFFF` / `#F5F5F6` (`paper`), texto `#2B2D31` (`ink`), grises `#5F6168` (`muted`) y `#D9DADC` (`line`), acento amarillo `#FFC93C` (`mark`), checks "Revisado" en verde `#2E7D32` (`ok`). **El amarillo nunca es color de texto**: solo fondo de botones (texto `ink`) y efecto rotulador. Sin fondos tintados.
- Rotulador: en `content/` se marca con `==palabra==` (renderiza `<mark class="marker">`); `**negrita**` también. Es marcado, no cambia las palabras.
- Mockups de producto con **texto real** (no barras grises), claramente genéricos (expediente "000/2026", sin organismos reales) y **sin** rótulo "Ejemplo ilustrativo". Sin fotos de paisaje. La escena y el hero muestran los tres sobres.
- Hero (`Hero`, `components/hero/`): titular "Tu oferta de licitación. / Resuelta." (**solo en el hero**: primera parte en gris, segunda en tinta con rotulador; el resto de titulares, primera oscura y segunda gris) que entra palabra a palabra (`HeroHeadline`) y el rotulador pinta "Resuelta." (`scaleX` de un pseudo-elemento); tres **sobres** con solapa (A, B, C) que caen, se apilan y se abren en abanico, con sello amarillo "Revisado" que se estampa en B (`HeroEnvelopes`, animación CSS pura, <1,5 s, solo `transform`/`opacity`); parallax sutil con el ratón solo con puntero fino (`ParallaxStage`, escribe `--px/--py`). Sin contenido detallado: eso lo cuenta la escena. **En móvil (<640 px)** los sobres van muy pequeños (27 % del ancho, decorativos, `pointer-events-none`) a la **derecha del titular**, en posición absoluta (no empujan el contenido; el titular lleva `pr-[26%]`); desde `sm` vuelven a ir debajo/columna; el tamaño de sus etiquetas usa unidades de contenedor (`cqw`). Sin etiqueta de estado ni pie de foto.
- Botón principal (`Button variant="marker"`, hero y CTA final): amarillo siempre; en hover un trazo de rotulador más oscuro (`--color-mark-deep`) barre el botón y la flecha avanza. Cabecera: `variant="solid"`.
- Dato gancho (`Hook`): cifra gigante "7 de cada 10" + frase.
- **Animación estrella: escena "Cómo funciona"** (`components/scene/`), tipo vídeo corto: `ScenePlayer` se **reproduce sola** (≈4 s por acto, 16 s en total) cuando ≥50 % de la sección está a la vista; sin pinned ni scrub. Una timeline GSAP (unidades 0–100, `timeScale` 100/16) se controla por reloj, no por scroll. Solo `transform`/`opacity`. 4 actos: 1 llega el pliego y se resaltan los criterios; 2 se escribe la memoria; 3 revisión experta (rotulador + nota "Revisado ✓"); 4 sobres cerrados y cursor que edita un campo ("Tu toque final").
  - Pasos clicables tipo _stories_ (1 Pliego · 2 Oferta · 3 Revisión · 4 Toque final) con barra de progreso que se llena en el activo (`data-g="fill"`, `scaleX` escrito directo en `onUpdate`) y ✓ en los completados. Clic en un paso: salta a ese acto, lo reproduce y **pausa el avance automático** (se detiene al acabar el acto, `actEnd(i)`, antes de la transición al siguiente). Botón Pausa / Reproducir / Ver de nuevo (accesibilidad: contenido que se mueve >5 s debe poder pausarse). Fuera de pantalla la timeline se pausa.
  - Textos y datos en `content/scene.ts` (`getScene()`); los componentes no llevan copy.
  - GSAP se importa de forma perezosa (`import('gsap')`, sin ScrollTrigger) cuando la escena se acerca al viewport.
  - "Artboard": lienzo fijo de 400×500 escalado por `FitArtboard` (`scale`/`translate` CSS), para que los saltos de línea del texto sean idénticos en móvil y escritorio. Regla: el estado CSS natural = estado final; GSAP fija el inicial (`gsap.set`) y anima hacia el natural. No mezclar `scale`/`translate` CSS con transforms de GSAP en el mismo elemento.
  - Con `prefers-reduced-motion` (o sin JS) se muestra `StaticActs`: los 4 actos apilados en estado final. `Scene` renderiza todo y CSS (`motion-reduce:hidden` / `motion-safe:hidden`, `<noscript>`) elige.
- Resto de la web: solo entradas sutiles. Todo respeta `prefers-reduced-motion`.
- Lighthouse alto; fuentes con `next/font` (self-hosted).

## Convenciones

- Los textos viven en `content/`, no en los componentes.
- Variables de entorno en `.env.local`; `.env.example` versionado y documentado. **Nunca secretos en el repo.**
- Commits pequeños y descriptivos (imperativo, una idea por commit). **Commit y push solo con el OK de Juanca** (se le enseña el diff antes). Los commits terminan con la línea `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Antes de commitear: `npm run lint`, `npm run typecheck`, `npm run format`.

## Formulario y leads

- `components/lead/`: `LeadFormProvider` + `<dialog>` nativo (`LeadForm`), `CtaButton` (todos los CTA abren el formulario y emiten `cta_click`) y `OutreachNotice`. **Dos campos obligatorios**: `tender` (licitación: enlace o nº de expediente, 3–300 caracteres) y `contact` (un único campo «Teléfono o email»: con `@` se valida como email; si no, como teléfono: dígitos, espacios y `+` inicial, 9–15 dígitos). Sin casillas: bajo el botón, «Al enviar, tratamos tus datos para responder a esta solicitud. Más información en la política de privacidad.» Base jurídica: medidas precontractuales a petición del interesado (art. 6.1.b RGPD), sin consentimiento (`privacy_accepted_at` = fecha del envío; `privacy_version` = versión vigente). Sin exclusividad, sin próxima licitación, sin enlace aparte. Texto del formulario y de la confirmación: «Te contactamos en menos de 24 h laborables…» y «Sin pago online.» **Migración `supabase/2026-12-12_dos_campos.sql`** (columnas `tender` y `kind`; `email` y `next_tender` pasan a opcionales; `leads_contact_check`: email o teléfono): ejecutarla en Supabase ANTES de desplegar. Las columnas antiguas (`next_tender`, `exclusivity`, `tender_url`) se conservan por el histórico.
- `kind`: `pedido` (pide una licitación) o `aviso` (pide que le avisemos de la siguiente; solo desde las páginas de outreach cuya licitación cierra en <8 días hábiles o ya cerró; sin `tender`).
- `POST /api/leads` (`app/api/leads/route.ts`, `lib/leads.ts`): valida, descarta bots con honeypot y **guarda primero** en Supabase por REST (`POST /rest/v1/leads`) con la clave secreta **solo en servidor**; **solo si Supabase confirma** envía los correos con `after()` (aviso interno a `contacto@biddo.es` y, si dejó email en un pedido, confirmación «Hemos recibido tu solicitud para [licitación]. Te contactamos en menos de 24 horas laborables.», con Reply-To contacto@). Un fallo de correo nunca pierde la solicitud; si falla el guardado: 502, y el aviso de fallo lleva los datos como copia de seguridad (sin confirmación a la persona). Sin índice único: una misma empresa puede pedir varias licitaciones. Registra fecha y versión de la política (`site.privacyVersion`, hoy `2026-12-12.1`).
- Tabla `leads`: `supabase/schema.sql` (RLS activado y sin políticas: nada es accesible con la clave pública).
- Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (nunca `NEXT_PUBLIC_`). Si faltan, la API responde error y el formulario muestra el mensaje con el email de contacto.
- **Antiabuso de `/api/leads`**: honeypot, solo mismo origen (`Origin` = host; 403), cuerpo ≤ 4 kB y límite por IP en memoria (`lib/rate-limit.ts`; `LEADS_RATE_LIMIT` por `LEADS_RATE_WINDOW_MS`, 10 cada 10 min por defecto; 429 con `Retry-After`). Límite honesto: en serverless cada instancia tiene su memoria, así que el límite real puede multiplicarse; si llega un ataque serio, añadir una regla de rate limit en Vercel Firewall (según plan).
- **Avisos** (`lib/alerts.ts`): `notifyNewLead` (aviso interno de cada solicitud, nunca lanza), `confirmLead` (confirmación al solicitante que dejó email en un pedido, nunca lanza) y avisos de fallo. Sin `ALERT_SMTP_*` no hay ningún email. Fallo: si guardar un lead o el keep-alive fallan, email a `contacto@biddo.es` por SMTP (`ALERT_SMTP_*`). Si falla un lead, el email lleva sus datos (copia de seguridad en el buzón del responsable; prometido en la política de privacidad, que obliga a borrarla al recuperarlo), uno por lead y sin límite; datos nunca en el asunto ni en los logs. El resto de avisos (keep-alive) no llevan datos y se limitan a uno cada 10 min por instancia. Sin configurar SMTP, solo log y el lead fallido se pierde.
- **Keep-alive de Supabase** (el plan Free se pausa por inactividad): `vercel.json` programa `GET /api/keepalive` cada día (07:00 UTC); exige `Authorization: Bearer $CRON_SECRET` (sin la variable, 401). Consulta mínima `leads?select=id&limit=1`.
- **Tests e2e** (`e2e/`, `playwright.config.ts`, `npm run test:e2e`): WebKit móvil 375×812 por defecto (unos 70 tests). Cubren formulario de dos campos (alta con email o teléfono, validaciones, móvil: «Enviar solicitud» se ve entero sin scroll), API (guardar antes que los correos, confirmación, avisos), días hábiles, `/memoria` → `/`, textos de la landing y legales, cron, CSP y outreach (incluidos los avisos «cierra pronto» / «ya cerrada»), contra Supabase y SMTP simulados (`e2e/mock-services.mjs`). Un solo fichero: `npx playwright test e2e/outreach.spec.ts`. Ver README.

## Seguridad y errores

- Cabeceras en `next.config.ts` (todas las rutas): `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (cámara, micro, geolocalización, pagos… desactivados), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y **CSP solo en producción** (`default-src 'self'`; scripts `self` + `unsafe-inline` + `plausible.io`; estilos `unsafe-inline`; `connect-src` `self` + `plausible.io`; `frame-ancestors 'none'`; `object-src 'none'`). `unsafe-inline` es necesario porque Next incrusta scripts en línea y GSAP/React escriben estilos en línea; no se usan nonces para mantener las páginas estáticas. Si se añade un servicio externo (fuentes, vídeo, analítica), ampliar la CSP y ejecutar `npm run test:e2e` (hay un test de violaciones). En previews de Vercel la barra de Vercel (`vercel.live`) queda bloqueada por la CSP: es esperable.
- 404 propia en español (`app/not-found.tsx`, `noindex`, botón a inicio con `ButtonLink`).

## Personalización por enlace (`?c=<slug>`)

`?c=<slug>` en `/` y `/oferta`: franja sobre el hero («Para [Empresa] · [Licitación] ([Órgano]) cierra el [fecha].») si el slug existe en `content/outreach.json`. **Estados** (`outreachFor` en `lib/outreach.ts`): `open` (≥ 8 días hábiles hasta el cierre: franja normal), `late` (< 8 días hábiles: «Esta licitación cierra demasiado pronto para prepararla bien. ¿Te avisamos de la siguiente?») y `closed` («Esta licitación ya ha cerrado. ¿Te avisamos de la siguiente?»). En `late`/`closed` la franja lleva un botón y **todos los CTA pasan a «Avísame de la siguiente»** (`OutreachNotice` fija el aviso en el contexto del formulario; `CtaButton` lo lee); el formulario solo pide teléfono o email y se guarda como `kind = 'aviso'`. Días hábiles = lunes–viernes sin festivos nacionales (fijos + Viernes Santo; **no** autonómicos ni locales), desde el día siguiente hasta el de cierre, ambos incluidos (`lib/business-days.ts`, con tests en `e2e/business-days.spec.ts`). Se resuelve en servidor (`lib/outreach.ts`, `components/OutreachStrip.tsx` dentro de `Suspense`: el resto de la página sigue estático); nunca se envía el JSON completo al navegador. URLs con `?c=` → cabecera `X-Robots-Tag: noindex, follow` (`next.config.ts`; no hay `<meta robots>` en el HTML); canonical de `/` intacto. El lead guarda `outreach_slug` solo si el slug existe (`supabase/outreach_slug.sql`; columna ya presente en producción, 5/12). Textos de la franja en `content.common.outreach`. Datos de empresas y licitaciones: públicos (datos abiertos de contratación).

- **Canal «recurrentes» (17/12)**: slugs `r-<nombre>-<4>` con `{ empresa, tipo: "recurrente" }` (sin licitación ni cierre). Estado `recurrent` en `outreachFor`: nunca caduca. Franja «Per a **[Empresa]** · la vostra propera licitació» (catalán fijo, `common.outreach.recurrent`). Los CTA **no cambian** («Pide tu oferta»), pero el formulario pasa a modo contacto (`OutreachNotice` sin `cta` fija el `Notice` en silencio): título «Déjanos tu contacto», solo teléfono o email, botón «Enviar», confirmación «Recibido. Te contactamos para hablar de tu próxima licitación.»; se guarda como `kind = 'aviso'` con su `outreach_slug`. En Plausible se separa el canal filtrando `slug` que contenga `r-`. Hoy: 17 (tanda 6).
- **Contrato de `content/outreach.json`**: `{ "<slug>": { empresa, licitacion (español corto), organo, cierre (ISO con +01:00), sector: "obras"|"limpieza"|"mantenimiento" } }`. Slug `^(r-)?[a-z]+-[a-z0-9]{4}$` y único (lo exige `e2e/outreach.spec.ts`, que además pide ≥ 16 slugs). Hoy: 287 (270 de licitación + 17 recurrentes).
- **Solo se añade; nunca se borra ni se renombra un slug que ya figure en un email enviado** (el enlace dejaría de mostrar la franja). Renombrar solo antes de enviar (pasó con `l2s-wvku` → `elesdos-wvku`). Un slug de más no hace daño.
- El test de la franja usa **la primera entrada** del JSON (`tadyco-kf3f`, cierra el 28/12): no la borres ni la reordenes. Relojes de test: `OUTREACH_NOW=2026-12-04` (servidor :3300), `2026-12-22` (servidor «cierra pronto» :3302; el cierre del 28/12 queda a 3 días hábiles) y `2027-01-01` (servidor «cerrado» :3301), todo en `playwright.config.ts`; hay cierres posteriores a esa fecha (hasta 22/01/2027), pero ese test solo mira la primera entrada.
- Cada cambio en `outreach.json` necesita **commit + push para surtir efecto** (Vercel despliega); eso lo decide Juanca. Tras el despliegue, comprobar `curl -s https://biddo.es/?c=<slug>` (texto «Para …»).

El outreach se lleva desde outreach/CLAUDE.md; los slugs viven en content/outreach.json y requieren commit + push para funcionar.

## Métricas en Supabase

`supabase/metrics.sql` (ejecutar tras `schema.sql`): vistas `metrics_by_variant`, `metrics_by_next_tender`, `metrics_by_utm` y `metrics_by_day`, con `security_invoker` y sin acceso para `anon`/`authenticated`. Visitas y clics salen de Plausible. Ver README.

## Analítica (Plausible)

- `components/Analytics.tsx` carga el script específico del sitio (`site.plausibleScript`, formato `pa-….js` con snippet de inicialización) **solo en producción de Vercel** (`VERCEL_ENV=production`); no hay variable de entorno. Local y previews no ensucian datos. Sin cookies, sin banner.
- Eventos (`lib/analytics.ts`): `cta_click` (clic en un CTA), `form_open` (se abre el formulario) y `lead_submit`. La variante se obtiene de la URL (`/`, `/oferta`) y las UTMs, con filtros de página en Plausible. Objetivos en Plausible: `cta_click`, `form_open`, `lead_submit`.
- **Propiedad personalizada `slug`** (outreach): si la URL lleva `?c=<slug>` con formato válido (`^[a-z0-9-]{3,40}$`, en minúsculas), el pageview la recibe por `customProperties` en el `plausible.init` de `components/Analytics.tsx` y los eventos la llevan también explícita (`track`, `{props:{slug}}`). Sin slug no se envía ninguna propiedad. El cliente no sabe si el slug existe en `outreach.json`: un slug inventado también llegaría a Plausible (el servidor sí lo descarta al guardar el lead). Tests en `e2e/outreach.spec.ts`. `form_open` se emite cada vez que se abre el formulario (también al reabrirlo), justo después de `cta_click`.
- Plausible (docs): `plausible.init({customProperties})` acepta objeto o `function(eventName)` y se aplica a todos los eventos; límites: 30 props por evento, 2000 caracteres por valor; las propiedades personalizadas son del plan Business/prueba. El script **ignora navegadores automatizados**: en e2e `window.plausible` se sustituye por un espía (`e2e/helpers.ts`: `openPage()` devuelve `events()`, `calls()` con las opciones y `initOptions()` con lo que el snippet pasó a `init`).

## Identidad de marca provisional (favicon y OG)

- Mientras no hay logo: letra "b" en `#2B2D31` sobre cuadrado amarillo `#FFC93C` de esquinas suaves. `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.tsx` (180×180).
- Imagen Open Graph 1200×630 (`app/opengraph-image.tsx` y la de `/oferta`) con `lib/og.tsx`: "biddo" + titular del hero + precio con el 1 %. Fuente Geist desde `assets/fonts/`.
- `icon.svg` y `favicon.ico` se generaron con un script puntual (no está en el repo); si cambia la marca, rehacerlos a mano o con `sharp`.

## Métricas (lo más importante del proyecto)

Por variante (`organico` / `oferta`):

| Métrica              | Cómo                                     |
| -------------------- | ---------------------------------------- |
| Visitas              | pageview con variante                    |
| Clics en el CTA      | evento `cta_click`                       |
| Formulario abierto   | evento `form_open`                       |
| Formularios enviados | evento `lead_submit` + registro del lead |
| Avisos de siguiente  | leads con `kind = 'aviso'`               |

Cada lead guarda: tipo (`pedido` / `aviso`), licitación (`tender`), email y/o teléfono, fecha y versión de la privacidad, variante, `outreach_slug`, `utm_source`, `utm_medium`, `utm_campaign`, fecha (y las columnas antiguas `next_tender`, `exclusivity`, `tender_url` en filas anteriores al 12/12). Analítica **sin cookies** (sin banner).

## Decisiones pendientes

- Datos legales del titular (aviso legal / privacidad) y revisión legal de los borradores.
- Logo: no hay; el wordmark "biddo" y el favicon son provisionales.
- Lighthouse móvil, Safari y Firefox: sin comprobar todavía (hacerlo antes de difundir).
- ~~Actualizar `../CLAUDE.md` (raíz) al nuevo posicionamiento~~ Hecho (5/12).
- Pedidos reales: cada solicitud llega por email a contacto@biddo.es (requiere `ALERT_SMTP_*` en Vercel) y se guarda en Supabase → `leads`. Confirmar en producción que `ALERT_SMTP_*` está configurado.

## Decididas

- Precio: **350 € + IVA** por licitación.
- `/` = versión B indexable; variante `organico`.
- Analítica: **Plausible** (cloud, UE, sin cookies; prueba gratuita cubre el test). Una sola prop personalizada: `slug` (solo con `?c=`).
- Leads: **Supabase** (proyecto en `eu-west-2`, Londres: Reino Unido, con decisión de adecuación de la Comisión Europea; reflejado en la política de privacidad, y si cambia, actualizarla). Cada lead guarda tipo, licitación, contacto, variante, UTMs, fecha y versión de la privacidad.
- Repo remoto: `github.com/juancaa03/biddo-web` (privado). Commits con el email noreply de GitHub (configurado en el repo local).
- Dominio: `biddo.es` (DNS en Hostinger; solo A `@` y CNAME `www`, sin tocar MX/TXT/_domainkey/autodiscover/autoconfig/nameservers). Email público de contacto: `contacto@biddo.es`.
- Titulares de la escena aprobados (3/12): "Llega el pliego. / Detectamos lo que puntúa."; "Escribimos tu oferta. / A medida de cada criterio."; "Un experto la revisa. / Antes de que llegue a ti." (12/12; antes «Una persona»); "Tres sobres, preparados. / Tú, el toque final."
- Textos: FAQ "¿Cuándo estará disponible?" y CTA final ya sin "plazas limitadas" (se abre "por tandas").

## Comandos

```bash
npm run dev           # desarrollo local
npm run build         # build de producción
npm run lint          # ESLint
npm run typecheck     # tsc --noEmit
npm run format        # Prettier (escribe)
npm run format:check  # Prettier (solo comprueba)
npm run test:e2e      # pruebas e2e (Playwright; ver README)
```
