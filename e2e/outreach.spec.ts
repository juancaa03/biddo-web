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
const entry = data[slug]
const STRIP = `Para ${entry.empresa} · ${entry.licitacion} (${entry.organo}) cierra el 28 de diciembre.`

test('los slugs tienen sufijo aleatorio y no hay duplicados', () => {
  expect(slugs.length).toBeGreaterThanOrEqual(16)
  for (const s of slugs) expect(s).toMatch(/^[a-z]+-[a-z0-9]{4}$/)
  expect(new Set(slugs).size).toBe(slugs.length)
})

for (const path of ['/', '/oferta', '/memoria']) {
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

test('licitación ya cerrada: web normal sin franja', async ({ page }) => {
  await page.goto(`http://localhost:3301/?c=${slug}`)
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('body')).not.toContainText('cierra el')
})

test('el lead guarda el slug; uno desconocido no se guarda', async ({ page }) => {
  await mockReset()
  await openPage(page, `/oferta?c=${slug}`)
  await page.locator('header button').click()
  await fillForm(page, { email: 'con-slug@x.es' })
  await submit(page)
  await expectSuccess(page)
  await openPage(page, '/oferta?c=nadie-0000')
  await page.locator('header button').click()
  await fillForm(page, { email: 'sin-slug@x.es' })
  await submit(page)
  await expectSuccess(page)
  const [a, b] = await mockLog()
  expect(a.body?.outreach_slug).toBe(slug)
  expect(b.body).not.toHaveProperty('outreach_slug')
})
