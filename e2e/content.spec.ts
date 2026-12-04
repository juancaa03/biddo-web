import { expect, test } from '@playwright/test'

const SOURCE = 'Más de 50 conversaciones con empresas del sector, noviembre 2026.'

for (const path of ['/', '/oferta', '/memoria']) {
  test(`el pie de los datos aparece una sola vez, al final de Problema en ${path}`, async ({
    page,
  }) => {
    await page.goto(path)
    await expect(page.locator('main').getByText(SOURCE, { exact: true })).toHaveCount(1)
    await expect(page.locator('#problema')).toContainText(SOURCE)
    await expect(page.locator('body')).not.toContainText('Encuesta de biddo')
  })

  test(`textos de la landing y sin sección "En resumen" en ${path}`, async ({ page }) => {
    await page.goto(path)
    const body = page.locator('body')
    await expect(body).not.toContainText('En resumen')
    await expect(page.locator('#resumen')).toHaveCount(0)
    await expect(body).toContainText('7 de cada 10')
    await expect(page.locator('#problema')).toContainText(
      'Y la memoria técnica se lleva la mayor parte.',
    )
    await expect(page.locator('#problema')).toContainText(
      'Y si ya trabajan para tu competidor, para ti no.',
    )
    await expect(body).toContainText('Desde 700 €, a presupuesto')
    await expect(page.locator('#precio')).toContainText('Exclusividad (opcional).')
    const questions = await page.locator('#faq summary').allInnerTexts()
    expect(questions.slice(0, 2).map((q) => q.trim())).toEqual([
      '¿Llegáis a tiempo?',
      '¿Qué tengo que enviaros?',
    ])
    await expect(page.locator('#apuntate')).toContainText(
      'Apuntarte no te compromete a nada.',
    )
  })
}

test('el formulario avisa de que no hay compromiso', async ({ page }) => {
  await page.goto('/oferta')
  await page.getByRole('button', { name: 'Pedir mi oferta' }).first().click()
  await expect(page.locator('dialog')).toContainText(
    'Sin compromiso. Solo te avisamos cuando abramos.',
  )
})
