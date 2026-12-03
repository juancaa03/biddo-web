import { expect, test } from '@playwright/test'
import { MOCK, mockLog, mockMail, mockReset } from './helpers'

const lead = {
  email: 'api@x.es',
  next_tender: 'este-mes',
  exclusivity: false,
  privacy: true,
  variant: 'oferta',
}

test.beforeEach(async () => {
  await mockReset()
})

test.describe('POST /api/leads', () => {
  test('rechaza datos inválidos sin llamar a Supabase', async ({ request }) => {
    for (const body of [
      { ...lead, next_tender: undefined },
      { ...lead, next_tender: 'nunca' },
      { ...lead, email: 'x' },
      { ...lead, privacy: false },
      { ...lead, variant: 'otra' },
    ]) {
      const res = await request.post('/api/leads', { data: body })
      expect(res.status()).toBe(400)
    }
    expect(await mockLog()).toHaveLength(0)
  })

  test('si Supabase falla: 502 y email de aviso sin datos personales', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: { ...lead, email: 'fail@x.es' },
    })
    expect(res.status()).toBe(502)
    await expect.poll(async () => (await mockMail()).length).toBe(1)
    const [mail] = await mockMail()
    expect(mail).toContain('To: contacto@biddo.es')
    expect(mail).toContain('Subject: [biddo] Fallo al guardar un lead')
    expect(mail).toContain('500')
    expect(mail).not.toContain('fail@x.es')
  })
})

test.describe('GET /api/keepalive (cron de Vercel)', () => {
  test('sin credenciales o con otro secreto: 401 y no toca Supabase', async ({
    request,
  }) => {
    expect((await request.get('/api/keepalive')).status()).toBe(401)
    const bad = await request.get('/api/keepalive', {
      headers: { authorization: 'Bearer otro' },
    })
    expect(bad.status()).toBe(401)
    expect(await mockLog()).toHaveLength(0)
  })

  test('con CRON_SECRET: consulta ligera a Supabase', async ({ request }) => {
    const res = await request.get('/api/keepalive', {
      headers: { authorization: 'Bearer test-cron-secret' },
    })
    expect(res.status()).toBe(200)
    const log = await mockLog()
    expect(log).toHaveLength(1)
    expect(log[0]).toMatchObject({
      method: 'GET',
      url: '/rest/v1/leads?select=id&limit=1',
      apikey: 'test-secret-key',
    })
  })

  test('si Supabase falla: 502 y email de aviso', async ({ request }) => {
    await fetch(`${MOCK}/_fail?on=1`)
    const res = await request.get('/api/keepalive', {
      headers: { authorization: 'Bearer test-cron-secret' },
    })
    expect(res.status()).toBe(502)
    await expect.poll(async () => (await mockMail()).length).toBe(1)
    expect((await mockMail())[0]).toContain(
      'Subject: [biddo] Keep-alive de Supabase fallido',
    )
  })
})
