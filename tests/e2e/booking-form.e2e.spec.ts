import { test, expect } from '@playwright/test'

test('booking form happy path', async ({ page }) => {
  await page.goto('/lv/cenas-kontakti')

  await page.getByLabel('Vārds un Uzvārds').fill('Anna Bērziņa')
  await page.getByLabel('Tālruņa numurs').fill('+371 20000000')
  await page.getByLabel('E-pasts').fill('anna@example.com')
  await page.getByLabel('Interesējošais pakalpojums').selectOption({ index: 1 })
  await page.getByLabel('Komentārs vai jautājums').fill('Testa pieteikums.')

  await page.getByRole('button', { name: 'Nosūtīt pieteikumu' }).click()

  await expect(page.getByRole('status')).toBeVisible()
})
