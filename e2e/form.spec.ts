import { expect, test } from '@playwright/test'
import { expectSuccess, fillForm, mockLog, mockReset, openPage, submit } from './helpers'

test.beforeEach(async () => {
  await mockReset()
})

test('el formulario tiene solo dos campos, no pide pago ni habla de lista de espera', async ({
  page,
}) => {
  await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(
    'Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio.',
  )
  await expect(dialog).toContainText('Sin pago online.')
  await expect(dialog).not.toContainText(/abierto|abra|abramos|lista de espera|exclusiv/i)
  // Solo dos campos visibles (más el honeypot oculto) y ninguna casilla.
  const names = await dialog
    .locator('input')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name))
  expect(names).toEqual(['tender', 'contact', 'website'])
  await expect(dialog.locator('input[type=checkbox], input[type=radio]')).toHaveCount(0)
  await expect(dialog.locator('input[name=tender]')).toHaveAttribute('required', '')
  await expect(dialog.locator('input[name=contact]')).toHaveAttribute('required', '')
  await expect(dialog.getByText('Licitación', { exact: false }).first()).toBeVisible()
  await expect(dialog.getByText('Teléfono o email')).toBeVisible()
  // La privacidad se informa bajo el botón (sin casilla).
  await expect(dialog).toContainText(
    'Al enviar, tratamos tus datos para responder a esta solicitud. Más información en la política de privacidad.',
  )
  await expect(dialog.locator('input[type=password], input[name*=card]')).toHaveCount(0)
})

test('validaciones: no se llama al servidor ni se emite lead_submit', async ({
  page,
}) => {
  const p = await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')

  await submit(page)
  await expect(dialog.getByText('Indica la licitación.')).toBeVisible()
  await dialog.locator('input[name=tender]').fill('ab')
  await submit(page)
  await expect(dialog.getByText('Indica la licitación.')).toBeVisible()
  await dialog.locator('input[name=tender]').fill('Exp. 000/2026')
  await submit(page)
  await expect(dialog.getByText('Revisa tu teléfono o email.')).toBeVisible()
  for (const bad of ['no-es-email@', 'abc', '12345678', '600-123-456', '1'.repeat(16)]) {
    await dialog.locator('input[name=contact]').fill(bad)
    await submit(page)
    await expect(dialog.getByText('Revisa tu teléfono o email.')).toBeVisible()
  }

  expect(await mockLog()).toHaveLength(0)
  expect(await p.events()).not.toContain('lead_submit')
})

test('alta con email: guarda el pedido con UTMs y emite lead_submit', async ({
  page,
}) => {
  const p = await openPage(
    page,
    '/oferta?utm_source=linkedin&utm_medium=social&utm_campaign=dic',
  )
  await page.locator('header button').click()
  await fillForm(page, {
    contact: '  Ana@Empresa.ES ',
    tender: 'https://contrataciondelestado.es/licitacion/123',
  })
  await submit(page)
  await expectSuccess(page)

  expect(await p.events()).toContain('lead_submit')
  const log = await mockLog()
  expect(log).toHaveLength(1)
  const [req] = log
  expect(req.url).toBe('/rest/v1/leads')
  expect(req.apikey).toBe('test-secret-key')
  expect(req.auth).toBe('Bearer test-secret-key')
  expect(req.body).toMatchObject({
    kind: 'pedido',
    email: 'ana@empresa.es',
    phone: null,
    tender: 'https://contrataciondelestado.es/licitacion/123',
    variant: 'oferta',
    utm_source: 'linkedin',
    utm_medium: 'social',
    utm_campaign: 'dic',
    privacy_version: expect.stringMatching(/^\d{4}-\d{2}-\d{2}/),
  })
  expect(req.body?.privacy_accepted_at).toBeTruthy()
  for (const key of ['company', 'sector', 'website', 'exclusivity', 'next_tender'])
    expect(req.body).not.toHaveProperty(key)
  expect(p.errors).toEqual([])
})

test('alta con teléfono: se normaliza y se guarda como phone', async ({ page }) => {
  await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { contact: '  +34   600 123 456 ', tender: '2026/0123' })
  await submit(page)
  await expectSuccess(page)
  const [req] = await mockLog()
  expect(req.body).toMatchObject({
    phone: '+34 600 123 456',
    email: null,
    tender: '2026/0123',
  })
})

for (const [path, variant] of [
  ['/', 'organico'],
  ['/oferta', 'oferta'],
] as const) {
  test(`la variante se guarda según la ruta: ${path} → ${variant}`, async ({ page }) => {
    await openPage(page, path)
    await page.locator('header button').click()
    await fillForm(page, { contact: `${variant}@x.es` })
    await submit(page)
    await expectSuccess(page)
    expect((await mockLog())[0].body?.variant).toBe(variant)
  })
}

test('si Supabase falla: error con el email de contacto y sin lead_submit', async ({
  page,
}) => {
  const p = await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { contact: 'fail@x.es' })
  await submit(page)
  const alert = page.locator('dialog p[role=alert]')
  await expect(alert).toContainText('contacto@biddo.es')
  expect(await p.events()).not.toContain('lead_submit')
  await expect(page.locator('dialog button[type=submit]')).toBeEnabled()
})

test('campo trampa: parece éxito pero no llega nada a Supabase', async ({ page }) => {
  await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { contact: 'bot@x.es' })
  await page.locator('dialog input[name=website]').evaluate((el) => {
    ;(el as HTMLInputElement).value = 'http://spam'
  })
  await submit(page)
  await expectSuccess(page)
  expect(await mockLog()).toHaveLength(0)
})

test('todos los CTA abren el formulario y emiten cta_click y form_open', async ({
  page,
}) => {
  const p = await openPage(page)
  const selectors = ['header', '#hero', '#precio', '#apuntate']
  for (const sel of selectors) {
    const button = page.locator(`${sel} button`).first()
    await button.scrollIntoViewIfNeeded()
    await button.click()
    await expect(page.locator('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
  }
  const events = await p.events()
  expect(events.filter((e) => e === 'cta_click')).toHaveLength(selectors.length)
  expect(events.filter((e) => e === 'form_open')).toHaveLength(selectors.length)
})

test('el botón dice «Pide tu oferta» en las dos rutas', async ({ page }) => {
  for (const path of ['/', '/oferta']) {
    await openPage(page, path)
    await expect(page.locator('header button')).toHaveText('Pide tu oferta')
  }
})

test('móvil: sin desbordamiento horizontal y la escena arranca', async ({ page }) => {
  const p = await openPage(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true)
  await page.locator('#como-funciona').scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      page
        .locator('#como-funciona [data-g="fill"]')
        .first()
        .evaluate((el) => (el as HTMLElement).style.transform),
    )
    .toMatch(/scaleX/)
  expect(p.errors).toEqual([])
})

test('móvil 375×812: «Enviar solicitud» se ve entero sin hacer scroll en el formulario', async ({
  page,
}) => {
  await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  const btn = dialog.locator('button[type=submit]')
  await expect(btn).toBeInViewport({ ratio: 1 })
  const box = (await dialog.boundingBox())!
  const b = (await btn.boundingBox())!
  expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height)
  expect(b.y + b.height).toBeLessThanOrEqual(812)
  // El contenido del formulario no necesita scroll interno.
  expect(
    await dialog
      .locator('div.overflow-y-auto')
      .evaluate((el) => el.scrollHeight <= el.clientHeight),
  ).toBe(true)
  // También con la zona de error visible (peor caso de altura).
  await btn.click()
  await expect(dialog.getByText('Indica la licitación.')).toBeVisible()
  await expect(btn).toBeInViewport({ ratio: 1 })
})
