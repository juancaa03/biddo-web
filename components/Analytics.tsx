import Script from 'next/script'
import { site } from '@/content/site'

/**
 * Plausible (sin cookies), con el script específico del sitio (formato nuevo `pa-….js`).
 * Se carga SOLO en producción (Vercel `VERCEL_ENV=production`): previews y desarrollo no
 * ensucian las estadísticas. Los eventos `cta_click`, `form_open` y `lead_submit` salen de `lib/analytics.ts`.
 * Con `?c=<slug>` válido, el pageview (y cualquier evento) lleva la propiedad `slug` (`customProperties`);
 * sin slug no se envía ninguna propiedad.
 */
export function Analytics() {
  if (process.env.VERCEL_ENV !== 'production') return null
  return (
    <>
      <Script id="plausible-init" strategy="afterInteractive">
        {`window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
plausible.init({customProperties:function(){var c=new URLSearchParams(location.search).get('c');c=c&&c.toLowerCase();return c&&/^[a-z0-9-]{3,40}$/.test(c)?{slug:c}:{}}})`}
      </Script>
      <Script async src={site.plausibleScript} strategy="afterInteractive" />
    </>
  )
}
