import Script from 'next/script'

/**
 * Plausible (sin cookies). Solo se carga si hay dominio configurado: defínelo
 * (NEXT_PUBLIC_PLAUSIBLE_DOMAIN=biddo.es) SOLO en el entorno Production de Vercel,
 * para que previews y desarrollo no ensucien las estadísticas.
 */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
  if (!domain) return null
  return (
    <>
      <Script
        defer
        data-domain={domain}
        src="https://plausible.io/js/script.js"
        strategy="afterInteractive"
      />
      <Script id="plausible-queue" strategy="afterInteractive">
        {`window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}`}
      </Script>
    </>
  )
}
