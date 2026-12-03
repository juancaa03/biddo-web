# biddo-web — contexto técnico

Web pública de biddo. Repo propio: `github.com/juancaa03/biddo-web` (clonado en esta carpeta). El contexto de producto está en `../CLAUDE.md` (fuera de este repo; si no lo tienes, resumen abajo).

**Reglas que afectan al código y al contenido:**

- Español de España; "pyme" con y; tuteo; directo y sin humo.
- Prohibido inventar testimonios, logos, cifras de clientes, % de éxito o plazos. No nombrar competidores.
- Los textos vienen escritos por el fundador: se usan **tal cual** en `content/`. No reescribir ni alargar; si no encajan en el diseño, preguntar.
- Datos legales no conocidos → `[PENDIENTE]`, nunca inventados.
- El servicio no está disponible aún: la web es una lista de espera honesta ("fake door").
- No publicar datos de la encuesta interna salvo el único dato ya incluido en los textos.

## Stack

- Next.js 16 (App Router) + TypeScript (strict) + Tailwind CSS 4. **Esta versión es posterior a lo que muchos modelos conocen**: antes de escribir código de Next, consulta `node_modules/next/dist/docs/` (ver `AGENTS.md`).
- ESLint + Prettier (con ordenador de clases Tailwind).
- Despliegue: Vercel (subdominio `.vercel.app`; dominio propio pendiente).
- Sin auth, sin base de datos compleja, sin features que el test no necesite.
- Páginas estáticas: nada importante depende de JS; HTML semántico; un solo H1 por página.

## Estructura

```
app/            rutas: /, /memoria, /oferta, legal, api/leads, sitemap, robots, OG
components/     UI reutilizable (sin textos hardcodeados)
content/        textos de cada variante y legales (editables sin tocar componentes)
lib/            analítica, UTMs, validación, cliente de leads
public/         estáticos (llms.txt, favicon…)
```

## Variantes y rutas

| Ruta       | Contenido | Variante analítica | Indexación          |
| ---------- | --------- | ------------------ | ------------------- |
| `/`        | versión B | `organico`         | indexable, canónica |
| `/memoria` | versión A | `memoria`          | `noindex`           |
| `/oferta`  | versión B | `oferta`           | `noindex`           |

- Mismo árbol de componentes; solo cambia el archivo de `content/` y la etiqueta de variante.
- `/memoria` y `/oferta` **no** van en `sitemap.xml` y **no** se bloquean en `robots.txt` (si se bloquean, el `noindex` no se lee).
- `robots.txt` permite buscadores y bots de IA: Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot.
- JSON-LD (solo en `/`): `Organization`, `Service` (con `Offer` de 350 EUR, IVA no incluido, `areaServed` España) y `FAQPage`. Sin inventar datos de organización (`[PENDIENTE]` hasta tener titular).
- `public/llms.txt` con resumen honesto de biddo y enlaces.
- Open Graph + imagen para compartir en LinkedIn.
- Sin cookies ni localStorage: variante y UTMs se leen de la ruta/URL en el momento del envío.

## Diseño

- Móvil primero; hero legible en un pantallazo (H1 + sub + botón + precio). **Navbar siempre visible** (`SiteHeader`, sticky, translúcida con `backdrop-blur`): logo + "Lo quiero" en móvil y escritorio. **No hay barra fija inferior** (decisión: nunca dos CTAs fijos).
- Orden de secciones: Hero → Dato gancho → **Escena "Cómo funciona"** (+ resumen) → [Problema → Propuesta → Comparativa → Precio → FAQ: pendientes] → CTA final → Footer (Aviso legal · Privacidad · Contacto `contacto@biddo.es`). `/aviso-legal` y `/privacidad` son páginas provisionales (`LegalStub`, `noindex`) hasta tener datos del titular.
- Minimalista, delicado y moderno, con personalidad propia. **No copiar ninguna web de referencia.** Titulares grandes, mucho aire, bordes de 1px, sombras muy suaves.
- Tipografía: **Geist** (sans) y **Geist Mono** para etiquetas de estado tipo expediente (`SOBRE B · MEMORIA TÉCNICA`). Sin serif cursiva: la segunda parte de cada titular va en gris (`text-muted`).
- Paleta de marca (tokens en `app/globals.css`): fondo `#FFFFFF` / `#F5F5F6` (`paper`), texto `#2B2D31` (`ink`), grises `#5F6168` (`muted`) y `#D9DADC` (`line`), acento amarillo `#FFC93C` (`mark`), checks "Revisado" en verde `#2E7D32` (`ok`). **El amarillo nunca es color de texto**: solo fondo de botones (texto `ink`) y efecto rotulador. Sin fondos tintados.
- Rotulador: en `content/` se marca con `==palabra==` (renderiza `<mark class="marker">`); `**negrita**` también. Es marcado, no cambia las palabras.
- Mockups de producto con **texto real** (no barras grises), ilustrativos y rotulados "Ejemplo ilustrativo". Expediente ficticio ("Mantenimiento de zonas verdes", 2026/041). Sin fotos de paisaje. Variante A muestra un solo sobre (memoria); B, los tres.
- Hero (`Hero`, `components/hero/`): titular que entra palabra a palabra (`HeroHeadline`) y el rotulador pinta "hecha." (`scaleX` de un pseudo-elemento); tres **sobres** con solapa (A, B, C; variante A: solo B) que caen, se apilan y se abren en abanico, con sello amarillo "Revisado" que se estampa en B (`HeroEnvelopes`, animación CSS pura, <1,5 s, solo `transform`/`opacity`); parallax sutil con el ratón solo con puntero fino (`ParallaxStage`, escribe `--px/--py`). Sin contenido detallado: eso lo cuenta la escena.
- Botón principal (`Button variant="marker"`, hero y CTA final): amarillo siempre; en hover un trazo de rotulador más oscuro (`--color-mark-deep`) barre el botón y la flecha avanza. Cabecera: `variant="solid"`.
- Dato gancho (`Hook`): cifra gigante "7 de cada 10" + frase.
- **Animación estrella: escena "Cómo funciona"** (`components/scene/`), tipo vídeo corto: `ScenePlayer` se **reproduce sola** (≈4 s por acto, 16 s en total) cuando ≥50 % de la sección está a la vista; sin pinned ni scrub. Una timeline GSAP (unidades 0–100, `timeScale` 100/16) se controla por reloj, no por scroll. Solo `transform`/`opacity`. 4 actos: 1 llega el pliego y se resaltan los criterios; 2 se escribe la memoria; 3 revisión humana (rotulador + nota "Revisado ✓"); 4 sobres cerrados y cursor que edita un campo ("Tu toque final").
  - Pasos clicables tipo _stories_ (1 Pliego · 2 Oferta/Memoria · 3 Revisión · 4 Toque final) con barra de progreso que se llena en el activo (`data-g="fill"`, `scaleX` escrito directo en `onUpdate`) y ✓ en los completados. Clic en un paso: salta a ese acto, lo reproduce y **pausa el avance automático** (se detiene al acabar el acto, `actEnd(i)`, antes de la transición al siguiente). Botón Pausa / Reproducir / Ver de nuevo (accesibilidad: contenido que se mueve >5 s debe poder pausarse). Fuera de pantalla la timeline se pausa.
  - `SceneSummary` (debajo): los 4 pasos a la vez (mini-ilustración + titular). Cada paso es un botón que lleva a la escena y reproduce ese acto (evento `biddo:play-act`). Se oculta con reduced-motion.
  - Textos y datos en `content/scene.ts` (`getScene(scope)`); los componentes no llevan copy.
  - GSAP se importa de forma perezosa (`import('gsap')`, sin ScrollTrigger) cuando la escena se acerca al viewport.
  - "Artboard": lienzo fijo de 400×500 escalado por `FitArtboard` (`scale`/`translate` CSS), para que los saltos de línea del texto sean idénticos en móvil y escritorio. Regla: el estado CSS natural = estado final; GSAP fija el inicial (`gsap.set`) y anima hacia el natural. No mezclar `scale`/`translate` CSS con transforms de GSAP en el mismo elemento.
  - Con `prefers-reduced-motion` (o sin JS) se muestra `StaticActs`: los 4 actos apilados en estado final. `Scene` renderiza todo y CSS (`motion-reduce:hidden` / `motion-safe:hidden`, `<noscript>`) elige.
- Resto de la web: solo entradas sutiles. Todo respeta `prefers-reduced-motion`.
- Lighthouse alto; fuentes con `next/font` (self-hosted).

## Convenciones

- Los textos viven en `content/`, no en los componentes.
- Variables de entorno en `.env.local`; `.env.example` versionado y documentado. **Nunca secretos en el repo.**
- Commits pequeños y descriptivos (imperativo, una idea por commit).
- Antes de commitear: `npm run lint`, `npm run typecheck`, `npm run format`.

## Métricas (lo más importante del proyecto)

Por variante (`organico` / `memoria` / `oferta`):

| Métrica              | Cómo                                      |
| -------------------- | ----------------------------------------- |
| Visitas              | pageview con variante                     |
| Clics en "Lo quiero" | evento `cta_click`                        |
| Formularios enviados | evento `lead_submit` + registro del lead  |
| % exclusividad       | campo del lead                            |
| Sector               | campo del lead (obras / servicios / otro) |

Cada lead guarda: email, empresa, sector, exclusividad, aceptación de privacidad (fecha y versión), variante, `utm_source`, `utm_medium`, `utm_campaign`, fecha. Analítica **sin cookies** (sin banner).

## Decisiones pendientes

- Datos legales del titular (aviso legal / privacidad).
- Logo: no hay; el wordmark "biddo" en texto es provisional.

## Decididas

- Precio: **350 € + IVA** por licitación.
- `/` = versión B indexable; variante `organico`.
- Analítica: **Plausible** (cloud, UE, sin cookies; prueba gratuita cubre el test).
- Leads: **Supabase** (región UE). Cada lead guarda variante, UTMs, sector, exclusividad, fecha, consentimiento.
- Repo remoto: `github.com/juancaa03/biddo-web` (privado). Commits con el email noreply de GitHub (configurado en el repo local).
- Dominio: `biddo.es` (DNS en Hostinger; solo A `@` y CNAME `www`, sin tocar MX/TXT/_domainkey/autodiscover/autoconfig/nameservers). Email público de contacto: `contacto@biddo.es`.
- Titulares de la escena aprobados (3/12): "Llega el pliego. / Detectamos lo que puntúa."; "Escribimos tu oferta (A: memoria). / A medida de cada criterio."; "Una persona la revisa. / Antes de que llegue a ti."; "Tres sobres, preparados (A: Tu memoria, preparada). / Tú, el toque final."
- Textos: FAQ "¿Cuándo estará disponible?" y CTA final ya sin "plazas limitadas" (se abre "por tandas").

## Comandos

```bash
npm run dev           # desarrollo local
npm run build         # build de producción
npm run lint          # ESLint
npm run typecheck     # tsc --noEmit
npm run format        # Prettier (escribe)
npm run format:check  # Prettier (solo comprueba)
```
