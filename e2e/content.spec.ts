import { expect, test } from '@playwright/test'

const SOURCE = 'Más de 50 conversaciones con empresas del sector, noviembre 2026.'

for (const path of ['/', '/oferta', '/memoria']) {
  test(`el pie de los datos es el autorizado en ${path}`, async ({ page }) => {
    await page.goto(path)
    // Gancho y Problema: dos veces, con el texto exacto.
    await expect(page.locator('#problema')).toContainText(SOURCE)
    await expect(page.locator('main').getByText(SOURCE, { exact: true })).toHaveCount(2)
    // El pie anterior ya no aparece en ningún sitio.
    await expect(page.locator('body')).not.toContainText('Encuesta de biddo')
  })
}
