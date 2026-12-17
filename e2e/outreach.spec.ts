import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { mockLog, mockReset, expectSuccess, fillForm, openPage, submit } from './helpers'

type Entry = { empresa: string; licitacion: string; organo: string; cierre: string }
const data = JSON.parse(readFileSync('content/outreach.json', 'utf8')) as Record<
  string,
  Entry
>
const slugs = Object.keys(data)
const [slug] = slugs
// Canal «recurrentes»: slugs `r-…` con `tipo: 'recurrente'` (sin licitación ni cierre).
const RSLUG = 'r-cic-10wa'
const recurrentes = slugs.filter((s) => s.startsWith('r-'))
const entry = data[slug]
const STRIP = `Para ${entry.empresa} · ${entry.licitacion} (${entry.organo}) cierra el 28 de diciembre.`

test('los slugs tienen sufijo aleatorio y no hay duplicados', () => {
  expect(slugs.length).toBeGreaterThanOrEqual(16)
  for (const s of slugs) expect(s).toMatch(/^(r-)?[a-z]+-[a-z0-9]{4}$/)
  expect(recurrentes.length).toBeGreaterThanOrEqual(17)
  for (const s of recurrentes) expect(data[s]).toMatchObject({ tipo: 'recurrente' })
  expect(new Set(slugs).size).toBe(slugs.length)
})

for (const path of ['/', '/oferta']) {
  test(`franja con slug válido en ${path}, sobre el hero`, async ({ page }) => {
    await page.goto(`${path}?c=${slug}`)
    const strip = page.getByText(STRIP, { exact: true })
    await expect(strip).toBeVisible()
    const stripY = (await strip.boundingBox())!.y
    const h1Y = (await page.locator('h1').boundingBox())!.y
    expect(stripY).toBeLessThan(h1Y)
  })
}

test('sin parámetro, slug desconocido o malformado: web normal sin franja', async ({
  page,
}) => {
  for (const q of ['', '?c=nadie-0000', '?c=__proto__', '?c=constructor', '?c=%3Cb%3E']) {
    await page.goto(`/oferta${q}`)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('body')).not.toContainText('cierra el')
  }
})

test('el JSON completo no llega al navegador: solo el slug recibido', async ({
  page,
}) => {
  const res = await page.request.get(`/?c=${slug}`)
  const html = await res.text()
  expect(html).toContain(entry.empresa)
  for (const s of slugs.slice(1)) expect(html).not.toContain(s)
  for (const e of Object.values(data))
    if (e.empresa !== entry.empresa) expect(html).not.toContain(e.empresa)
  // ni en los ficheros JS del cliente
  const scripts = [...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map(
    (m) => m[1],
  )
  for (const src of scripts) {
    const js = await (await page.request.get(src)).text()
    for (const s of slugs) expect(js).not.toContain(s)
  }
})

test('noindex en URLs con ?c= y canonical sin parámetros', async ({ page }) => {
  const res = await page.request.get(`/?c=${slug}`)
  expect(res.headers()['x-robots-tag']).toContain('noindex')
  expect(await res.text()).toMatch(/<link rel="canonical" href="https:\/\/biddo\.es\/?"/)
  const plain = await page.request.get('/')
  expect(plain.headers()['x-robots-tag']).toBeUndefined()
})

const LATE =
  'Esta licitación cierra demasiado pronto para prepararla bien. ¿Te avisamos de la siguiente?'
const CLOSED = 'Esta licitación ya ha cerrado. ¿Te avisamos de la siguiente?'

test('licitación ya cerrada: aviso de que ha cerrado y CTA para la siguiente (sin «Pide»)', async ({
  page,
}) => {
  await mockReset()
  await openPage(page, `http://localhost:3301/?c=${slug}`)
  const strip = page.locator('main').locator('xpath=preceding-sibling::div[1]')
  await expect(strip).toContainText(CLOSED)
  await expect(strip).not.toContainText('cierra el')
  await expect(strip).toContainText(entry.empresa)
  // Todos los botones pasan a ofrecer el aviso; ninguno dice «Pide tu oferta».
  await expect(page.locator('header button')).toHaveText('Avísame de la siguiente')
  await expect(page.locator('#hero button')).toHaveText('Avísame de la siguiente')
  await expect(page.locator('#precio button')).toHaveText('Avísame de la siguiente')
  await expect(page.locator('#apuntate button')).toHaveText('Avísame de la siguiente')
  await expect(page.getByRole('button', { name: /Pide tu oferta/ })).toHaveCount(0)
})

test('cierra en menos de 8 días hábiles: aviso «cierra demasiado pronto» y formulario de solo contacto', async ({
  page,
}) => {
  await mockReset()
  const p = await openPage(page, `http://localhost:3302/?c=${slug}`)
  await expect(page.locator('body')).toContainText(LATE)
  await expect(page.locator('body')).not.toContainText('Pide tu oferta')
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(LATE)
  // Solo el campo de contacto: sin licitación, sin promesa de 24 h.
  const names = await dialog
    .locator('input')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name))
  expect(names).toEqual(['contact', 'website'])
  await expect(dialog).not.toContainText('24 h')
  await expect(dialog.locator('button[type=submit]')).toHaveText('Avísame')
  await expect(dialog.locator('button[type=submit]')).toBeInViewport({ ratio: 1 })

  await submit(page)
  await expect(dialog.getByText('Revisa tu teléfono o email.')).toBeVisible()
  expect(await mockLog()).toHaveLength(0)

  await dialog.locator('input[name=contact]').fill('600 123 456')
  await submit(page)
  await expect(dialog.getByText('Anotado.', { exact: true })).toBeVisible()
  await expect(dialog).toContainText('Te avisamos de la siguiente licitación.')
  const [lead] = await mockLog()
  expect(lead.body).toMatchObject({
    kind: 'aviso',
    phone: '600 123 456',
    email: null,
    tender: null,
    outreach_slug: slug,
  })
  expect((await p.events()).filter((e) => e !== 'cta_click')).toEqual([
    'form_open',
    'lead_submit',
  ])
})

test('con 8 o más días hábiles la franja es la normal y los botones piden la oferta', async ({
  page,
}) => {
  await page.goto(`/oferta?c=${slug}`)
  await expect(page.locator('body')).not.toContainText(LATE)
  await expect(page.locator('header button')).toHaveText('Pide tu oferta')
})

test('el lead guarda el slug; uno desconocido no se guarda', async ({ page }) => {
  await mockReset()
  await openPage(page, `/oferta?c=${slug}`)
  await page.locator('header button').click()
  await fillForm(page, { contact: 'con-slug@x.es' })
  await submit(page)
  await expectSuccess(page)
  await openPage(page, '/oferta?c=nadie-0000')
  await page.locator('header button').click()
  await fillForm(page, { contact: 'sin-slug@x.es' })
  await submit(page)
  await expectSuccess(page)
  const [a, b] = await mockLog()
  expect(a.body?.outreach_slug).toBe(slug)
  expect(b.body).not.toHaveProperty('outreach_slug')
})

test('Plausible: con ?c=<slug> el pageview y los eventos llevan la propiedad slug', async ({
  page,
}) => {
  await mockReset()
  const p = await openPage(page, `/oferta?c=${slug}`)
  // Pageview: lo envía el script real con `customProperties` (aquí se invoca la función del snippet).
  expect(await p.initOptions()).toEqual({
    pageview: { slug },
    custom: { slug },
  })
  await page
    .getByRole('button', { name: /Pide tu oferta/ })
    .first()
    .click()
  await expect(page.locator('dialog')).toBeVisible()
  await fillForm(page, { contact: 'plausible@x.es' })
  await submit(page)
  await expectSuccess(page)
  const props = { props: { slug } }
  expect(await p.calls()).toEqual([
    ['cta_click', props],
    ['form_open', props],
    ['lead_submit', props],
  ])
})

test('Plausible: sin slug (o con formato inválido) no se envía ninguna propiedad', async ({
  page,
}) => {
  await mockReset()
  for (const q of ['', '?c=', '?c=%3Cb%3E', '?c=ab', `?c=${'a'.repeat(41)}`]) {
    const p = await openPage(page, `/oferta${q}`)
    expect(await p.initOptions()).toEqual({ pageview: {}, custom: {} })
    await page
      .getByRole('button', { name: /Pide tu oferta/ })
      .first()
      .click()
    await expect(page.locator('dialog')).toBeVisible()
    await fillForm(page, { contact: 'sin@x.es' })
    await submit(page)
    await expectSuccess(page)
    expect(await p.calls()).toEqual([
      ['cta_click', undefined],
      ['form_open', undefined],
      ['lead_submit', undefined],
    ])
  }
})

test('móvil 375×812: el formulario se abre, se ve entero y se envía con slug', async ({
  page,
}) => {
  await mockReset()
  await openPage(page, `/?c=${slug}`)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  const box = (await dialog.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(375)
  await fillForm(page, { contact: 'movil@x.es', tender: 'Exp. 000/2026' })
  const btn = page.locator('dialog button[type=submit]')
  await btn.scrollIntoViewIfNeeded()
  const b = (await btn.boundingBox())!
  expect(b.y + b.height).toBeLessThanOrEqual(812)
  await btn.click()
  await expectSuccess(page)
  const [lead] = await mockLog()
  expect(lead.body).toMatchObject({
    email: 'movil@x.es',
    variant: 'organico',
    outreach_slug: slug,
  })
})

const RSTRIP = 'Per a CIC3 Obres i Serveis · la vostra propera licitació'

for (const path of ['/', '/oferta']) {
  test(`recurrentes: franja «Per a … · la vostra propera licitació» en ${path}, sin cierre`, async ({
    page,
  }) => {
    await page.goto(`${path}?c=${RSLUG}`)
    const strip = page.getByText(RSTRIP, { exact: true })
    await expect(strip).toBeVisible()
    await expect(page.locator('body')).not.toContainText('cierra el')
    const stripY = (await strip.boundingBox())!.y
    const h1Y = (await page.locator('h1').boundingBox())!.y
    expect(stripY).toBeLessThan(h1Y)
    // Los CTA no cambian: sigue siendo «Pide tu oferta».
    await expect(page.locator('header button')).toHaveText('Pide tu oferta')
  })
}

test('recurrentes: no caducan (reloj en 2027) y la franja es la misma', async ({
  page,
}) => {
  await page.goto(`http://localhost:3301/?c=${RSLUG}`)
  await expect(page.getByText(RSTRIP, { exact: true })).toBeVisible()
  await expect(page.locator('body')).not.toContainText('ya ha cerrado')
  await expect(page.locator('body')).not.toContainText('cierra demasiado pronto')
  await expect(page.locator('header button')).toHaveText('Pide tu oferta')
})

test('recurrentes: formulario de solo contacto, se guarda como aviso con su slug', async ({
  page,
}) => {
  await mockReset()
  const p = await openPage(page, `/?c=${RSLUG}`)
  await page.locator('header button').click()
  const dialog = page.locator('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Déjanos tu contacto')
  const names = await dialog
    .locator('input')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).name))
  expect(names).toEqual(['contact', 'website'])
  await expect(dialog.locator('button[type=submit]')).toHaveText('Enviar')

  await submit(page)
  await expect(dialog.getByText('Revisa tu teléfono o email.')).toBeVisible()
  expect(await mockLog()).toHaveLength(0)

  await dialog.locator('input[name=contact]').fill('info@cic3.example')
  await submit(page)
  await expect(dialog.getByText('Recibido.', { exact: true })).toBeVisible()
  await expect(dialog).toContainText(
    'Te contactamos para hablar de tu próxima licitación.',
  )
  const [lead] = await mockLog()
  expect(lead.body).toMatchObject({
    kind: 'aviso',
    email: 'info@cic3.example',
    tender: null,
    outreach_slug: RSLUG,
  })
  expect((await p.events()).filter((e) => e !== 'cta_click')).toEqual([
    'form_open',
    'lead_submit',
  ])
})

test('recurrentes: Plausible lleva la propiedad slug con el prefijo r-', async ({
  page,
}) => {
  await mockReset()
  const p = await openPage(page, `/oferta?c=${RSLUG}`)
  expect(await p.initOptions()).toEqual({
    pageview: { slug: RSLUG },
    custom: { slug: RSLUG },
  })
})
