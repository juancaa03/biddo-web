import { expect, test } from '@playwright/test'

const SOURCE = 'Diseñado con el feedback de más de 50 empresas del sector.'

for (const path of ['/', '/oferta']) {
  test(`el pie de los datos aparece una sola vez, al final de Problema en ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    await expect(page.locator('main').getByText(SOURCE, { exact: true })).toHaveCount(1)
    await expect(page.locator('#problema')).toContainText(SOURCE)
    await expect(page.locator('body')).not.toContainText(
      /Encuesta de biddo|conversaciones/,
    )
  })

  test(`textos de la landing en ${path}`, async ({ page }) => {
    await page.goto(path)
    const body = page.locator('body')
    await expect(body).not.toContainText('En resumen')
    await expect(page.locator('#resumen')).toHaveCount(0)
    await expect(body).toContainText('7 de cada 10')
    await expect(page.locator('#problema')).toContainText(
      'Y la memoria técnica se lleva la mayor parte.',
    )
    // Subtítulo del hero.
    await expect(page.locator('#hero')).toContainText('sin departamento de licitaciones')
    // Comparativa: consultoras 700–3.000 €.
    await expect(page.locator('#comparativa')).toContainText('700–3.000 €')
    await expect(body).not.toContainText('Desde 700')
    // Precio: 350 € + IVA y el 1 % solo si ganan.
    await expect(page.locator('#precio')).toContainText('350 € + IVA')
    await expect(page.locator('#precio')).toContainText(
      'Y un 1 % del importe de adjudicación (sin IVA) solo si ganáis, con un máximo de 3.000 € + IVA. Si no ganáis, no pagáis nada más.',
    )
    await expect(page.locator('#precio')).toContainText(
      'El 1 % se factura al formalizar el contrato. Si la licitación queda desierta o se anula, no hay 1 %.',
    )
    await expect(body).not.toContainText(
      /precio cerrado|sin presupuestos|350 € \+ IVA cerrado/i,
    )
    // Revisión experta, nunca «una persona» / «revisión humana».
    await expect(body).not.toContainText(/revisión humana|una persona|revisa una/i)
    await expect(body).toContainText('revisión experta', { ignoreCase: true })
    // Un solo cliente por licitación: sin exclusividad en ninguna parte.
    await expect(body).not.toContainText(/exclusividad/i)
    // FAQ.
    const questions = (await page.locator('#faq summary').allInnerTexts()).map((q) =>
      q.trim(),
    )
    expect(questions.slice(0, 2)).toEqual([
      '¿Llegáis a tiempo?',
      '¿Qué tengo que enviaros?',
    ])
    expect(questions).toContain('¿Por qué un 1 % si ganamos?')
    const faq = page.locator('#faq')
    await expect(faq).toContainText(
      'Aceptamos licitaciones con al menos 8 días hábiles hasta el cierre. Si cierra antes, te lo decimos al momento.',
    )
    await expect(faq).toContainText(
      'Porque solo pagáis más cuando el contrato ya es vuestro. Una consultora cobra lo mismo ganéis o no.',
    )
    await expect(page.locator('#apuntate')).toContainText('Sin pago online.')
    await expect(body).not.toContainText(/lista de espera|aún no hemos abierto|abramos/i)
  })

  test(`bloque «Lo que hacemos / Lo que pones tú» y sobre C en ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    const split = page.locator('#reparto')
    await expect(split).toContainText('Lo que hacemos')
    await expect(split).toContainText('Lo que pones tú')
    for (const t of [
      'Leer el pliego',
      'Preparar el sobre A',
      'Redactar la memoria técnica del sobre B',
      'Comprobar requisitos y plazos',
      'Revisión experta',
      'Tus referencias y certificados',
      'El precio final del sobre C',
      'La decisión de presentar',
      'Pendiente de tu cifra',
    ])
      await expect(split).toContainText(t)
    // Va después de la escena de los sobres y antes del precio.
    const y = async (sel: string) => (await page.locator(sel).boundingBox())!.y
    expect(await y('#como-funciona')).toBeLessThan(await y('#reparto'))
    expect(await y('#reparto')).toBeLessThan(await y('#precio'))
  })
}

test('el formulario promete la llamada y no pide pago', async ({ page }) => {
  await page.goto('/oferta')
  await page.getByRole('button', { name: 'Pide tu oferta' }).first().click()
  await expect(page.locator('dialog')).toContainText('Sin pago online.')
  await expect(page.locator('dialog')).toContainText('menos de 24 h laborables')
})

test('la imagen OG y los metadatos llevan el precio con el 1 %', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toMatch(
    /<meta name="description" content="[^"]*1 % del importe de adjudicación/,
  )
  expect(html).toMatch(/<meta property="og:image"/)
  const og = await request.get('/opengraph-image')
  expect(og.status()).toBe(200)
  expect(og.headers()['content-type']).toContain('image/png')
})
