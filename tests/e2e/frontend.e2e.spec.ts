import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('renders the real home page without exposing the locale in the URL', async ({ page }) => {
    await page.goto('http://localhost:3000/')

    await expect(page).toHaveURL('http://localhost:3000/')

    const heading = page.locator('h1').first()
    await expect(heading).toHaveText(
      'Vieta, kur bērniem un ģimenēm augt dzīvespriekā un harmonijā',
    )
  })

  test('an old /lv-prefixed link redirects to its bare equivalent', async ({ page }) => {
    await page.goto('http://localhost:3000/lv/cenas')

    await expect(page).toHaveURL('http://localhost:3000/cenas')
  })

  test('the disabled /en locale redirects to its bare equivalent, not a 404', async ({ page }) => {
    await page.goto('http://localhost:3000/en/cenas')

    await expect(page).toHaveURL('http://localhost:3000/cenas')
  })
})
