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

  test('tender_url: se normaliza, y si no es un enlace válido se ignora sin perder la solicitud', async ({
    request,
  }) => {
    // El límite de peticiones por IP es de 10 cada 3 s en las pruebas: empieza con ventana limpia.
    await new Promise((r) => setTimeout(r, 3100))
    const ok = await request.post('/api/leads', {
      data: { ...lead, email: 'u1@x.es', tender_url: ' www.ayto.es/pliego ' },
    })
    expect(ok.status()).toBe(200)
    for (const [i, bad] of [
      'javascript:alert(1)',
      'no es',
      'http://',
      'x'.repeat(600),
    ].entries()) {
      const res = await request.post('/api/leads', {
        data: { ...lead, email: `u${i + 2}@x.es`, tender_url: bad },
      })
      expect(res.status()).toBe(200)
    }
    const log = await mockLog()
    expect(log[0].body?.tender_url).toBe('https://www.ayto.es/pliego')
    for (const r of log.slice(1)) expect(r.body).not.toHaveProperty('tender_url')
  })

  test('si falta la columna tender_url: se guarda sin enlace y llega un aviso con el enlace', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: { ...lead, email: 'nocol@x.es', tender_url: 'https://ayto.es/p' },
    })
    expect(res.status()).toBe(200)
    const log = await mockLog()
    expect(log).toHaveLength(2)
    expect(log[0].body).toHaveProperty('tender_url')
    expect(log[1].body).not.toHaveProperty('tender_url')
    // Dos emails: el aviso de la columna que falta y el de solicitud nueva (ambos con el enlace).
    await expect.poll(async () => (await mockMail()).length).toBe(2)
    const mails = (await mockMail()).map(decode)
    expect(
      mails.filter((m) => m.includes('Enlace a la licitación: https://ayto.es/p')),
    ).toHaveLength(2)
    expect(mails.some((m) => m.includes('ejecuta supabase/2026-12-05_pedidos.sql'))).toBe(
      true,
    )
  })

  test('cada solicitud avisa por email a contacto@biddo.es con todos sus datos', async ({
    request,
  }) => {
    await new Promise((r) => setTimeout(r, 3100))
    const data = {
      ...lead,
      email: 'Ana@Empresa.es',
      phone: '600 123 456',
      tender_url: 'https://ayto.es/pliego',
      exclusivity: true,
      utm_source: 'linkedin',
      utm_medium: 'social',
      utm_campaign: 'dic',
      outreach: 'tadyco-kf3f',
    }
    // La misma empresa puede pedir varias licitaciones: dos solicitudes, dos filas, dos avisos.
    expect((await request.post('/api/leads', { data })).status()).toBe(200)
    expect(
      (
        await request.post('/api/leads', {
          data: { ...data, tender_url: 'https://ayto.es/otra' },
        })
      ).status(),
    ).toBe(200)
    expect(await mockLog()).toHaveLength(2)
    await expect.poll(async () => (await mockMail()).length).toBe(2)
    const [raw] = await mockMail()
    expect(raw).toContain('To: contacto@biddo.es')
    expect(raw).toContain('Subject: Nueva solicitud biddo: ana@empresa.es')
    const mail = decode(raw)
    for (const line of [
      'Email: ana@empresa.es',
      'Teléfono: 600 123 456',
      'Próxima licitación: este-mes',
      'Enlace a la licitación: https://ayto.es/pliego',
      'Variante: oferta',
      'Enlace personalizado (c): tadyco-kf3f',
      'utm_source: linkedin',
      'utm_medium: social',
      'utm_campaign: dic',
    ])
      expect(mail).toContain(line)
  })

  test('si el aviso de solicitud nueva falla, la solicitud se guarda igual', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: { ...lead, email: 'smtpfail@x.es' },
    })
    expect(res.status()).toBe(200)
    expect(await mockLog()).toHaveLength(1)
    await new Promise((r) => setTimeout(r, 1000))
    expect(await mockMail()).toHaveLength(0)
  })

  test('teléfono: se normaliza y, si no es válido, se ignora sin perder la solicitud', async ({
    request,
  }) => {
    await new Promise((r) => setTimeout(r, 3100))
    const phones = ['  +34  600 123 456 ', 'abc', '12345678', '600-123-456']
    for (const [i, phone] of phones.entries()) {
      const res = await request.post('/api/leads', {
        data: { ...lead, email: `p${i}@x.es`, phone },
      })
      expect(res.status()).toBe(200)
    }
    const log = await mockLog()
    expect(log[0].body?.phone).toBe('+34 600 123 456')
    for (const r of log.slice(1)) expect(r.body).not.toHaveProperty('phone')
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
    expect(mails.filter((m) => m.includes('DATOS DE LA SOLICITUD'))).toHaveLength(2)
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
    expect(decode(raw)).not.toContain('DATOS DE LA SOLICITUD')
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
