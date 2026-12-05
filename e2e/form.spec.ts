import { expect, test } from '@playwright/test'
import { expectSuccess, fillForm, mockLog, mockReset, openPage, submit } from './helpers'

test.beforeEach(async () => {
  await mockReset()
})

test('el formulario no habla de lista de espera, no pide pago y tiene enlace opcional', async ({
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
  await expect(dialog).not.toContainText(/abierto|abra|abramos|lista de espera|avis/i)
  await expect(dialog).toContainText(
    'Acepto la política de privacidad y que me contacten por esta solicitud',
  )
  await expect(dialog.getByText('Enlace a la licitación (opcional)')).toBeVisible()
  await expect(dialog.getByText('Teléfono (opcional)')).toBeVisible()
  await expect(dialog.locator('input[name=phone]')).not.toHaveAttribute('required')
  // El teléfono va justo debajo del email.
  const names = await dialog
    .locator('input[name=email], input[name=phone], input[name=next_tender]')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name))
  expect(names.slice(0, 2)).toEqual(['email', 'phone'])
  await expect(dialog.locator('input[name=tender_url]')).not.toHaveAttribute('required')
  await expect(dialog.locator('input[type=password], input[name*=card]')).toHaveCount(0)
  await expect(dialog.locator('input[name=company], input[name=sector]')).toHaveCount(0)
  await expect(dialog.locator('input[name=next_tender]')).toHaveCount(3)
})

test('validaciones: no se llama al servidor ni se emite lead_submit', async ({
  page,
}) => {
  const p = await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')

  await submit(page)
  await expect(dialog.getByText('Revisa tu email.')).toBeVisible()
  await dialog.locator('input[name=email]').fill('no-es-email')
  await submit(page)
  await expect(dialog.getByText('Revisa tu email.')).toBeVisible()
  await dialog.locator('input[name=email]').fill('ok@empresa.es')
  await submit(page)
  await expect(dialog.getByText('Elige una opción.')).toBeVisible()
  await dialog.getByText('Sin fecha', { exact: true }).click()
  await submit(page)
  await expect(
    dialog.getByText('Acepta la política de privacidad para continuar.'),
  ).toBeVisible()

  expect(await mockLog()).toHaveLength(0)
  expect(await p.events()).not.toContain('lead_submit')
})

test('alta correcta: guarda el lead con UTMs y consentimiento y emite lead_submit', async ({
  page,
}) => {
  const p = await openPage(
    page,
    '/oferta?utm_source=linkedin&utm_medium=social&utm_campaign=dic',
  )
  await page.locator('header button').click()
  await fillForm(page, {
    email: '  Ana@Empresa.ES ',
    tender: 'En 1–3 meses',
    exclusivity: true,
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
    email: 'ana@empresa.es',
    next_tender: '1-3-meses',
    exclusivity: true,
    variant: 'oferta',
    utm_source: 'linkedin',
    utm_medium: 'social',
    utm_campaign: 'dic',
    privacy_version: expect.stringMatching(/^\d{4}-\d{2}-\d{2}/),
  })
  expect(req.body?.privacy_accepted_at).toBeTruthy()
  for (const key of ['company', 'sector', 'website'])
    expect(req.body).not.toHaveProperty(key)
  expect(p.errors).toEqual([])
})

test('enlace a la licitación: se normaliza, se guarda y un enlace roto avisa sin enviar', async ({
  page,
}) => {
  await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')

  await fillForm(page, { email: 'enlace@x.es', tenderUrl: 'esto no es un enlace' })
  await submit(page)
  await expect(dialog.getByText('Revisa el enlace.')).toBeVisible()
  expect(await mockLog()).toHaveLength(0)

  await dialog
    .locator('input[name=tender_url]')
    .fill('contrataciondelestado.es/licitacion/123')
  await submit(page)
  await expectSuccess(page)
  const [req] = await mockLog()
  expect(req.body?.tender_url).toBe('https://contrataciondelestado.es/licitacion/123')
})

test('teléfono: se valida suave, se normaliza y se guarda; opcional', async ({
  page,
}) => {
  await openPage(page)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  for (const bad of ['abc', '12345678', '600-123-456', '1'.repeat(16), '6+00123456']) {
    await fillForm(page, { email: 'tel@x.es', phone: bad })
    await submit(page)
    await expect(dialog.getByText('Revisa el teléfono.')).toBeVisible()
  }
  expect(await mockLog()).toHaveLength(0)

  await dialog.locator('input[name=phone]').fill('  +34   600 123 456 ')
  await submit(page)
  await expectSuccess(page)
  expect((await mockLog())[0].body?.phone).toBe('+34 600 123 456')
})

test('sin teléfono ni enlace no se envían phone ni tender_url', async ({ page }) => {
  await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { email: 'solo@x.es' })
  await submit(page)
  await expectSuccess(page)
  const body = (await mockLog())[0].body
  expect(body).not.toHaveProperty('phone')
  expect(body).not.toHaveProperty('tender_url')
})

test('sin enlace no se envía tender_url', async ({ page }) => {
  await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { email: 'sinenlace@x.es' })
  await submit(page)
  await expectSuccess(page)
  expect((await mockLog())[0].body).not.toHaveProperty('tender_url')
})

for (const [path, variant] of [
  ['/', 'organico'],
  ['/oferta', 'oferta'],
  ['/memoria', 'memoria'],
] as const) {
  test(`la variante se guarda según la ruta: ${path} → ${variant}`, async ({ page }) => {
    await openPage(page, path)
    await page.locator('header button').click()
    await fillForm(page, { email: `${variant}@x.es` })
    await submit(page)
    await expectSuccess(page)
    expect((await mockLog())[0].body?.variant).toBe(variant)
  })
}

test('un 409 (índice único antiguo) se trata como éxito', async ({ page }) => {
  const p = await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { email: 'dup@x.es' })
  await submit(page)
  await expectSuccess(page)
  expect(await p.events()).toContain('lead_submit')
})

test('si Supabase falla: error con el email de contacto y sin lead_submit', async ({
  page,
}) => {
  const p = await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { email: 'fail@x.es' })
  await submit(page)
  const alert = page.locator('dialog p[role=alert]')
  await expect(alert).toContainText('contacto@biddo.es')
  expect(await p.events()).not.toContain('lead_submit')
  await expect(page.locator('dialog button[type=submit]')).toBeEnabled()
})

test('campo trampa: parece éxito pero no llega nada a Supabase', async ({ page }) => {
  await openPage(page)
  await page.locator('header button').click()
  await fillForm(page, { email: 'bot@x.es' })
  await page.locator('dialog input[name=website]').evaluate((el) => {
    ;(el as HTMLInputElement).value = 'http://spam'
  })
  await submit(page)
  await expectSuccess(page)
  expect(await mockLog()).toHaveLength(0)
})

test('todos los CTA abren el formulario y emiten cta_click', async ({ page }) => {
  const p = await openPage(page)
  const selectors = ['header', '#hero', '#precio', '#apuntate']
  for (const sel of selectors) {
    const button = page.locator(`${sel} button`).first()
    await button.scrollIntoViewIfNeeded()
    await button.click()
    await expect(page.locator('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
  }
  expect((await p.events()).filter((e) => e === 'cta_click')).toHaveLength(
    selectors.length,
  )
})

test('el botón cambia según la variante', async ({ page }) => {
  await openPage(page, '/memoria')
  await expect(page.locator('header button')).toHaveText('Pide tu memoria')
  await openPage(page, '/oferta')
  await expect(page.locator('header button')).toHaveText('Pide tu oferta')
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
