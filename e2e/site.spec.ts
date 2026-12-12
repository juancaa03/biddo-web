import { expect, test } from '@playwright/test'
import { site } from '../content/site'

const PRIVATE_PAGES = ['/oferta', '/aviso-legal', '/privacidad']

test.describe('404', () => {
  test('página en español, con estado 404, noindex y botón a inicio', async ({
    page,
  }) => {
    const res = await page.goto('/esta-ruta-no-existe')
    expect(res?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Esta página no existe.',
    )
    await expect(page.locator('body')).not.toContainText('This page could not be found')
    await expect(page.locator('meta[name=robots]').first()).toHaveAttribute(
      'content',
      /noindex/,
    )
    await page.getByRole('link', { name: 'Volver al inicio' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Resuelta.')
  })
})

test.describe('/memoria ya no existe', () => {
  test('redirige a la portada y conserva la consulta (?c=, UTMs)', async ({ page }) => {
    const res = await page.goto('/memoria?utm_source=linkedin&c=tadyco-kf3f')
    expect(res?.status()).toBe(200)
    const url = new URL(page.url())
    expect(url.pathname).toBe('/')
    expect(url.searchParams.get('utm_source')).toBe('linkedin')
    expect(url.searchParams.get('c')).toBe('tadyco-kf3f')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Resuelta.')
    await expect(page.locator('body')).not.toContainText('Pide tu memoria')
  })
  test('sin consulta: 308 a /', async ({ request }) => {
    const res = await request.get('/memoria', { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(new URL(res.headers().location, 'http://x').pathname).toBe('/')
  })
})

test.describe('legales', () => {
  for (const path of ['/aviso-legal', '/privacidad']) {
    test(`${path}: titular y contacto, sin [PENDIENTE]`, async ({ page }) => {
      await page.goto(path)
      const body = page.locator('main')
      await expect(body).toContainText(site.legal.holder)
      await expect(body).toContainText(site.contactEmail)
      await expect(
        body.locator('a[href*="linkedin.com/in/juancamedinilla"]'),
      ).toHaveCount(1)
      await expect(page.locator('body')).not.toContainText('PENDIENTE')
      // DNI/NIE y domicilio solo aparecen cuando están definidos (hoy pendientes).
      if (site.legal.taxId) await expect(body).toContainText(site.legal.taxId)
      else await expect(body).not.toContainText('DNI/NIE:')
      if (site.legal.address) await expect(body).toContainText(site.legal.address)
      else await expect(body).not.toContainText('Domicilio:')
    })
  }

  test('privacidad: Reino Unido, copia en el buzón, 24 meses, campos y campaña', async ({
    page,
  }) => {
    await page.goto('/privacidad')
    const text = page.locator('main')
    await expect(text).toContainText('Reino Unido (Londres)')
    await expect(text).toContainText('buzón del responsable')
    await expect(text).toContainText('24 meses')
    await expect(text).toContainText('enlace o número de expediente')
    await expect(text).toContainText('Un teléfono o un email')
    await expect(text).toContainText('correo de confirmación')
    await expect(text).toContainText(
      'Los enlaces de nuestros correos llevan un identificador de campaña por empresa, para medir qué empresas visitan la web',
    )
    await expect(text).not.toContainText(/exclusividad|próxima licitación|casilla/i)
    await expect(text).toContainText('medidas precontractuales a petición del interesado')
    await expect(text).toContainText('artículo 6.1.b del RGPD')
    await expect(text).not.toContainText(/consentimiento|6\.1\.a/i)
    await expect(page.locator('body')).toContainText(site.privacyVersion)
  })

  test('aviso legal: precio con el 1 %, 8 días hábiles y un solo cliente', async ({
    page,
  }) => {
    await page.goto('/aviso-legal')
    const text = page.locator('main')
    await expect(text).toContainText('revisión experta')
    await expect(text).toContainText('350 € + IVA por licitación')
    await expect(text).toContainText('1 % del importe de adjudicación (sin IVA)')
    await expect(text).toContainText('máximo de 3.000 € + IVA')
    await expect(text).toContainText('se factura al formalizar el contrato')
    await expect(text).toContainText('desierta o se anula, no hay 1 %')
    await expect(text).toContainText('al menos 8 días hábiles')
    await expect(text).toContainText('un solo cliente')
    await expect(text).not.toContainText(/una persona/)
  })
})

test.describe('indexación', () => {
  test('/ según el flag site.indexable; el resto, siempre noindex', async ({
    request,
  }) => {
    const home = await request.get('/')
    const html = await home.text()
    const robotsMeta = html.match(/<meta name="robots" content="([^"]*)"/g) ?? []
    if (site.indexable) {
      expect(home.headers()['x-robots-tag']).toBeUndefined()
      expect(robotsMeta.join(' ')).not.toContain('noindex')
      expect(html).toContain('rel="canonical"')
    } else {
      expect(home.headers()['x-robots-tag']).toContain('noindex')
      expect(robotsMeta.join(' ')).toContain('noindex')
    }
    for (const path of PRIVATE_PAGES) {
      const res = await request.get(path)
      expect(res.headers()['x-robots-tag'], path).toContain('noindex')
      expect(await res.text(), path).toMatch(/<meta name="robots" content="noindex/)
    }
  })

  test('robots.txt, sitemap.xml y llms.txt', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text()
    const sitemap = await (await request.get('/sitemap.xml')).text()
    const llms = await request.get('/llms.txt')
    if (site.indexable) {
      expect(robots).toContain('Allow: /')
      expect(robots).not.toMatch(/Disallow: \//)
      expect(robots).toContain('Sitemap: ')
      expect(robots).toContain('GPTBot')
      expect(sitemap.match(/<loc>/g)).toHaveLength(1)
      expect(sitemap).not.toMatch(/memoria|oferta|privacidad|aviso-legal/)
      expect(llms.status()).toBe(200)
      expect(await llms.text()).toContain('se aceptan pedidos')
    } else {
      expect(robots).toContain('Disallow: /')
      expect(sitemap).not.toContain('<loc>')
      expect(llms.status()).toBe(404)
    }
  })

  test('JSON-LD válido solo en / (Organization, Service con Offer y FAQPage)', async ({
    request,
  }) => {
    const html = await (await request.get('/')).text()
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    if (!site.indexable) return expect(match).toBeNull()
    expect(match).not.toBeNull()
    const data = JSON.parse(match![1])
    const types = data['@graph'].map((n: { '@type': string }) => n['@type'])
    expect(types).toEqual(['Organization', 'Service', 'FAQPage'])
    const offer = data['@graph'][1].offers
    expect(offer).toMatchObject({ price: 350, priceCurrency: 'EUR' })
    expect(offer.priceSpecification.valueAddedTaxIncluded).toBe(false)
    expect(offer.description).toContain('1 % del importe de adjudicación')
    expect(offer.description).toContain('3.000 € + IVA')
    expect(data['@graph'][2].mainEntity.length).toBeGreaterThan(3)
    for (const path of PRIVATE_PAGES) {
      expect(await (await request.get(path)).text()).not.toContain('application/ld+json')
    }
  })
})

test.describe('cabeceras de seguridad', () => {
  test('Referrer-Policy, Permissions-Policy, nosniff, frame y CSP', async ({
    request,
  }) => {
    for (const path of ['/', '/oferta', '/privacidad']) {
      const h = (await request.get(path)).headers()
      expect(h['referrer-policy'], path).toBe('strict-origin-when-cross-origin')
      expect(h['permissions-policy'], path).toContain('camera=()')
      expect(h['x-content-type-options'], path).toBe('nosniff')
      expect(h['x-frame-options'], path).toBe('DENY')
      const csp = h['content-security-policy']
      expect(csp, path).toContain("default-src 'self'")
      expect(csp, path).toContain("frame-ancestors 'none'")
      expect(csp, path).toContain('https://plausible.io')
      expect(csp, path).toContain("object-src 'none'")
    }
  })

  test('la CSP no rompe nada: sin violaciones, Plausible permitido, escena y formulario OK', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.addInitScript(() => {
      ;(window as unknown as { __v: string[] }).__v = []
      document.addEventListener('securitypolicyviolation', (e) =>
        (window as unknown as { __v: string[] }).__v.push(
          `${e.violatedDirective} ${e.blockedURI}`,
        ),
      )
    })
    // Plausible interceptado: no se envía nada real, pero la CSP sí evalúa las peticiones.
    await page.route('https://plausible.io/js/**', (r) =>
      r.fulfill({
        contentType: 'application/javascript',
        body: 'window.__plausibleLoaded = true',
      }),
    )
    await page.route('https://plausible.io/api/event', (r) =>
      r.fulfill({
        status: 202,
        body: 'ok',
        headers: { 'access-control-allow-origin': '*' },
      }),
    )

    for (const path of ['/', '/oferta', '/privacidad']) {
      await page.goto(path, { waitUntil: 'networkidle' })
    }
    await page.goto('/oferta', { waitUntil: 'networkidle' })
    expect(
      await page.evaluate(
        () => (window as unknown as { __plausibleLoaded?: boolean }).__plausibleLoaded,
      ),
    ).toBe(true)
    expect(
      await page.evaluate(
        () => typeof (window as unknown as { plausible: unknown }).plausible,
      ),
    ).toBe('function')
    // Conexión de eventos a plausible.io permitida por connect-src.
    const eventOk = await page.evaluate(() =>
      fetch('https://plausible.io/api/event', { method: 'POST', body: '{}' }).then(
        () => true,
        () => false,
      ),
    )
    expect(eventOk).toBe(true)

    // GSAP (escena con scroll) y formulario (dialog, estilos en línea).
    await page.locator('#como-funciona').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1500)
    await page.locator('header button').click()
    await expect(page.locator('dialog')).toBeVisible()

    expect(
      await page.evaluate(() => (window as unknown as { __v: string[] }).__v),
    ).toEqual([])
    expect(errors).toEqual([])
  })

  test('el sitio no se puede incrustar en un iframe de otro origen', async ({
    request,
  }) => {
    const h = (await request.get('/')).headers()
    expect(h['x-frame-options']).toBe('DENY')
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  })
})

test.describe('límite de peticiones en /api/leads', () => {
  const bad = { email: 'x', variant: 'oferta' } // inválido: se rechaza sin llegar a Supabase

  test('10 por IP y ventana; la 11 recibe 429; otra IP no se ve afectada; se recupera', async ({
    request,
  }) => {
    const ip = { 'x-real-ip': '203.0.113.7' }
    for (let i = 0; i < 10; i++) {
      const res = await request.post('/api/leads', { data: bad, headers: ip })
      expect(res.status()).toBe(400)
    }
    const limited = await request.post('/api/leads', { data: bad, headers: ip })
    expect(limited.status()).toBe(429)
    expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0)
    expect((await limited.json()).error).toBe('rate_limited')

    const other = await request.post('/api/leads', {
      data: bad,
      headers: { 'x-real-ip': '203.0.113.8' },
    })
    expect(other.status()).toBe(400)

    await new Promise((r) => setTimeout(r, 3200)) // ventana de pruebas: 3 s
    const again = await request.post('/api/leads', { data: bad, headers: ip })
    expect(again.status()).toBe(400)
  })

  test('rechaza peticiones desde otro origen y admite el propio', async ({ request }) => {
    const cross = await request.post('/api/leads', {
      data: bad,
      headers: { origin: 'https://evil.example', 'x-real-ip': '203.0.113.20' },
    })
    expect(cross.status()).toBe(403)
    const same = await request.post('/api/leads', {
      data: bad,
      headers: { origin: 'http://localhost:3300', 'x-real-ip': '203.0.113.21' },
    })
    expect(same.status()).toBe(400)
  })
})
