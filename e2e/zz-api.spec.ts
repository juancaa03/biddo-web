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
  contact: 'api@x.es',
  tender: 'Exp. 000/2026',
  variant: 'oferta',
}

/** Espera a que haya `n` correos (se envían tras responder). */
const waitMails = async (n: number) => {
  await expect.poll(async () => (await mockMail()).length).toBe(n)
  return mockMail()
}
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))

test.beforeEach(async () => {
  await mockReset()
})

test.describe('POST /api/leads', () => {
  test('rechaza datos inválidos sin llamar a Supabase', async ({ request }) => {
    for (const body of [
      { ...lead, contact: undefined },
      { ...lead, contact: 'x' },
      { ...lead, contact: '12345' },
      { ...lead, tender: undefined },
      { ...lead, tender: 'ab' },
      { ...lead, tender: 'x'.repeat(301) },
      { ...lead, variant: 'otra' },
      { ...lead, variant: 'memoria' },
      { ...lead, kind: 'otro' },
    ]) {
      const res = await request.post('/api/leads', { data: body })
      expect(res.status(), JSON.stringify(body).slice(0, 80)).toBe(400)
    }
    expect(await mockLog()).toHaveLength(0)
  })

  test('si Supabase falla: 502, email de aviso con los datos y NINGUNA confirmación', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: {
        ...lead,
        contact: 'fail@x.es',
        utm_source: 'linkedin',
        utm_medium: 'social',
        utm_campaign: 'dic',
      },
    })
    expect(res.status()).toBe(502)
    const [raw] = await waitMails(1)
    expect(raw).toContain('To: contacto@biddo.es')
    // El asunto no lleva datos personales; el cuerpo sí (copia de seguridad del lead).
    expect(raw).toContain('Subject: [biddo] Fallo al guardar un lead')
    expect(raw).not.toMatch(/Subject:[^\r\n]*fail@x\.es/)
    const mail = decode(raw)
    for (const line of [
      'Tipo: pedido',
      'Licitación: Exp. 000/2026',
      'Email: fail@x.es',
      'Variante: oferta',
      'utm_source: linkedin',
      'utm_medium: social',
      'utm_campaign: dic',
    ]) {
      expect(mail).toContain(line)
    }
    expect(mail).toMatch(/Fecha: \d{4}-\d{2}-\d{2}T/)
    expect(mail).toContain('Información: se le informó de la política de privacidad')
    // Ni confirmación a la persona ni aviso de «solicitud nueva»: la solicitud no se guardó.
    await pause(800)
    const all = (await mockMail()).join('\n')
    expect(all).not.toContain('Hemos recibido tu solicitud')
    expect(all).not.toContain('Subject: Nueva solicitud')
  })

  test('primero se guarda y después se envían los correos (aviso interno y confirmación)', async ({
    request,
  }) => {
    await pause(3100) // el límite por IP es de 10 cada 3 s en las pruebas
    const res = await request.post('/api/leads', {
      data: {
        ...lead,
        contact: 'Ana@Empresa.es',
        tender: '  https://ayto.es/pliego \n 123 ',
        utm_source: 'linkedin',
        outreach: 'tadyco-kf3f',
      },
    })
    expect(res.status()).toBe(200)
    const log = await mockLog()
    expect(log).toHaveLength(1)
    expect(log[0].body).toMatchObject({
      kind: 'pedido',
      email: 'ana@empresa.es',
      tender: 'https://ayto.es/pliego 123',
      outreach_slug: 'tadyco-kf3f',
    })
    const raws = await waitMails(2)
    const internal = raws.find((m) => m.includes('To: contacto@biddo.es'))!
    const confirm = raws.find((m) => m.includes('To: ana@empresa.es'))!
    expect(internal).toContain('Subject: Nueva solicitud biddo: ana@empresa.es')
    const body = decode(internal)
    for (const line of [
      'Tipo: pedido',
      'Licitación: https://ayto.es/pliego 123',
      'Email: ana@empresa.es',
      'Teléfono: -',
      'Variante: oferta',
      'Enlace personalizado (c): tadyco-kf3f',
      'utm_source: linkedin',
    ])
      expect(body).toContain(line)
    expect(decode(internal)).toContain(
      'Compromiso: contactar en menos de 24 h laborables',
    )
    // Confirmación a quien dejó el email.
    expect(confirm).toContain('Subject: Hemos recibido tu solicitud')
    expect(confirm).toMatch(/Reply-To: contacto@biddo\.es/i)
    expect(decode(confirm)).toContain(
      'Hemos recibido tu solicitud para https://ayto.es/pliego 123. Te contactamos en menos de 24 horas laborables.',
    )
  })

  test('solo teléfono: se guarda con phone y no se envía confirmación', async ({
    request,
  }) => {
    await pause(3100)
    const res = await request.post('/api/leads', {
      data: { ...lead, contact: '  +34   600 123 456 ' },
    })
    expect(res.status()).toBe(200)
    expect((await mockLog())[0].body).toMatchObject({
      phone: '+34 600 123 456',
      email: null,
    })
    const [raw] = await waitMails(1)
    expect(raw).toContain('To: contacto@biddo.es')
    expect(raw).toContain('Subject: Nueva solicitud biddo: +34 600 123 456')
    expect(decode(raw)).toContain('Teléfono: +34 600 123 456')
    await pause(800)
    expect(await mockMail()).toHaveLength(1)
  })

  test('aviso de la siguiente licitación: solo contacto, sin licitación y sin confirmación', async ({
    request,
  }) => {
    const res = await request.post('/api/leads', {
      data: {
        kind: 'aviso',
        contact: 'aviso@x.es',
        variant: 'oferta',
        outreach: 'tadyco-kf3f',
      },
    })
    expect(res.status()).toBe(200)
    expect((await mockLog())[0].body).toMatchObject({
      kind: 'aviso',
      email: 'aviso@x.es',
      tender: null,
      outreach_slug: 'tadyco-kf3f',
    })
    const [raw] = await waitMails(1)
    expect(decode(raw)).toContain('Tipo: aviso de la siguiente licitación')
    await pause(800)
    expect(await mockMail()).toHaveLength(1)
    // Y una licitación enviada en un aviso se ignora.
    await request.post('/api/leads', {
      data: {
        kind: 'aviso',
        contact: 'aviso2@x.es',
        tender: 'Exp. 1/2026',
        variant: 'oferta',
      },
    })
    expect((await mockLog())[1].body?.tender).toBeNull()
  })

  test('si los correos fallan, la solicitud se guarda igual', async ({ request }) => {
    const res = await request.post('/api/leads', {
      data: { ...lead, contact: 'smtpfail@x.es' },
    })
    expect(res.status()).toBe(200)
    expect(await mockLog()).toHaveLength(1)
    await pause(1000)
    expect(await mockMail()).toHaveLength(0)
  })

  test('si falla el aviso interno, la confirmación al solicitante se envía igualmente', async ({
    request,
  }) => {
    await pause(3100)
    const res = await request.post('/api/leads', {
      data: { ...lead, contact: 'notifyfail@x.es' },
    })
    expect(res.status()).toBe(200)
    const [raw] = await waitMails(1)
    expect(raw).toContain('To: notifyfail@x.es')
    expect(raw).toContain('Subject: Hemos recibido tu solicitud')
    await pause(800)
    expect(await mockMail()).toHaveLength(1)
  })

  test('cada lead fallido genera su propio aviso (no se limitan)', async ({
    request,
  }) => {
    for (const contact of ['fail1@x.es', 'fail2@x.es']) {
      await request.post('/api/leads', { data: { ...lead, contact } })
    }
    await expect.poll(async () => (await mockMail()).length).toBe(2)
    const joined = (await mockMail()).map(decode).join('\n')
    expect(joined).toContain('fail1@x.es')
    expect(joined).toContain('fail2@x.es')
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
    for (const contact of ['dentro1@x.es', 'dentro2@x.es']) {
      await request.post('/api/leads', { data: { ...lead, contact } })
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
