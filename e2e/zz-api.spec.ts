import { expect, test } from '@playwright/test'
import { MOCK, mockLog, mockMail, mockReset } from './helpers'

/** El cuerpo del email llega en quoted-printable (por los acentos): lo decodifica. */
const decode = (mail: string) =>
  Buffer.from(
    mail
      .replace(/=\r\n/g, '')
      .replace(/=([0-9A-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16))),
    'latin1',
  ).toString('utf8')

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

  test('si Supabase falla: 502 y email de aviso con los datos del lead', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: {
        ...lead,
        email: 'fail@x.es',
        exclusivity: true,
        utm_source: 'linkedin',
        utm_medium: 'social',
        utm_campaign: 'dic',
      },
    })
    expect(res.status()).toBe(502)
    await expect.poll(async () => (await mockMail()).length).toBe(1)
    const [raw] = await mockMail()
    expect(raw).toContain('To: contacto@biddo.es')
    // El asunto no lleva datos personales; el cuerpo sí (copia de seguridad del lead).
    expect(raw).toContain('Subject: [biddo] Fallo al guardar un lead')
    expect(raw).not.toMatch(/Subject:[^\r\n]*fail@x\.es/)
    const mail = decode(raw)
    for (const line of [
      'Email: fail@x.es',
      'Próxima licitación: este-mes',
      'Exclusividad: sí',
      'Variante: oferta',
      'utm_source: linkedin',
      'utm_medium: social',
      'utm_campaign: dic',
    ]) {
      expect(mail).toContain(line)
    }
    expect(mail).toMatch(/Fecha: \d{4}-\d{2}-\d{2}T/)
    expect(mail).toContain('Consentimiento: aceptó la política de privacidad')
  })

  test('cada lead fallido genera su propio aviso (no se limitan)', async ({
    request,
  }) => {
    for (const email of ['fail1@x.es', 'fail2@x.es']) {
      await request.post('/api/leads', { data: { ...lead, email } })
    }
    await expect.poll(async () => (await mockMail()).length).toBe(2)
    const mails = (await mockMail()).map(decode).join('\n')
    expect(mails).toContain('fail1@x.es')
    expect(mails).toContain('fail2@x.es')
  })
})

test.describe('avisos con datos de lead vs. avisos del cron', () => {
  test('un lead fallido avisa aunque el límite de avisos sin datos esté activo', async ({
    request,
  }) => {
    await new Promise((r) => setTimeout(r, 1700))
    await fetch(`${MOCK}/_fail?on=1`)
    // 1) aviso del cron: consume la ventana de límite.
    await request.get('/api/keepalive', {
      headers: { authorization: 'Bearer test-cron-secret' },
    })
    // 2) leads fallidos dentro de esa ventana: cada uno llega igualmente.
    for (const email of ['dentro1@x.es', 'dentro2@x.es']) {
      await request.post('/api/leads', { data: { ...lead, email } })
    }
    await expect.poll(async () => (await mockMail()).length).toBe(3)
    const mails = (await mockMail()).map(decode)
    expect(mails.filter((m) => m.includes('DATOS DEL LEAD'))).toHaveLength(2)
    expect(mails.join('\n')).toContain('dentro1@x.es')
    expect(mails.join('\n')).toContain('dentro2@x.es')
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

  test('si Supabase falla: 502 y email de aviso sin datos personales', async ({
    request,
  }) => {
    await new Promise((r) => setTimeout(r, 1700)) // deja pasar el límite de avisos anterior
    await fetch(`${MOCK}/_fail?on=1`)
    const res = await request.get('/api/keepalive', {
      headers: { authorization: 'Bearer test-cron-secret' },
    })
    expect(res.status()).toBe(502)
    await expect.poll(async () => (await mockMail()).length).toBe(1)
    const [raw] = await mockMail()
    expect(raw).toContain('Subject: [biddo] Keep-alive de Supabase fallido')
    expect(decode(raw)).not.toContain('DATOS DEL LEAD')
  })

  test('los avisos sin datos se limitan: varios fallos seguidos, un solo email', async ({
    request,
  }) => {
    await new Promise((r) => setTimeout(r, 1700))
    await fetch(`${MOCK}/_fail?on=1`)
    for (let i = 0; i < 3; i++) {
      const res = await request.get('/api/keepalive', {
        headers: { authorization: 'Bearer test-cron-secret' },
      })
      expect(res.status()).toBe(502)
    }
    await expect.poll(async () => (await mockMail()).length).toBe(1)
    await new Promise((r) => setTimeout(r, 500))
    expect(await mockMail()).toHaveLength(1)
  })
})
