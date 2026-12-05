import { expect, type Page } from '@playwright/test'

export const MOCK = 'http://localhost:4010'

export type MockRequest = {
  method: string
  url: string
  apikey?: string
  auth?: string
  body: Record<string, unknown> | null
}

export const mockLog = async (): Promise<MockRequest[]> =>
  (await fetch(`${MOCK}/_log`)).json()
export const mockMail = async (): Promise<string[]> =>
  (await fetch(`${MOCK}/_mail`)).json()
export const mockReset = () => fetch(`${MOCK}/_reset`)

/** Abre la página con `window.plausible` sustituido para registrar los eventos. */
export async function openPage(page: Page, path = '/oferta') {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  // Nunca se habla con Plausible de verdad desde los tests (ni se pisa el `window.plausible` simulado).
  await page.route('https://plausible.io/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
  )
  await page.addInitScript(() => {
    const w = window as unknown as {
      __events: string[]
      __calls: [string, unknown][]
      plausible: (e: string, o?: unknown) => void
    }
    w.__events = []
    w.__calls = []
    w.plausible = (e, o) => {
      w.__events.push(e)
      w.__calls.push([e, o])
    }
  })
  await page.goto(path, { waitUntil: 'networkidle' })
  return {
    errors,
    events: () =>
      page.evaluate(() => (window as unknown as { __events: string[] }).__events),
    /** Cada llamada a `plausible(evento, opciones)`. */
    calls: () =>
      page.evaluate(
        () => (window as unknown as { __calls: [string, unknown][] }).__calls,
      ),
    /** Opciones pasadas a `plausible.init(...)` por el snippet de `Analytics`. */
    initOptions: () =>
      page.evaluate(() => {
        const o = (
          window as unknown as {
            plausible: {
              o?: { customProperties?: (e: string) => Record<string, string> }
            }
          }
        ).plausible.o
        return {
          pageview: o?.customProperties?.('pageview') ?? null,
          custom: o?.customProperties?.('cta_click') ?? null,
        }
      }),
  }
}

export async function fillForm(
  page: Page,
  o: {
    email: string
    tender?: string
    phone?: string
    tenderUrl?: string
    privacy?: boolean
    exclusivity?: boolean
  },
) {
  const dialog = page.locator('dialog')
  await dialog.locator('input[name=email]').fill(o.email)
  if (o.tender !== '')
    await dialog.getByText(o.tender ?? 'Este mes', { exact: true }).click()
  if (o.phone) await dialog.locator('input[name=phone]').fill(o.phone)
  if (o.tenderUrl) await dialog.locator('input[name=tender_url]').fill(o.tenderUrl)
  if (o.exclusivity) await dialog.getByLabel('Me interesa la exclusividad').check()
  if (o.privacy !== false) await dialog.locator('input[name=privacy]').check()
}

export async function submit(page: Page) {
  await page.locator('dialog button[type=submit]').click()
}

export async function expectSuccess(page: Page) {
  await expect(
    page.locator('dialog').getByText('Recibido.', { exact: true }),
  ).toBeVisible()
}
