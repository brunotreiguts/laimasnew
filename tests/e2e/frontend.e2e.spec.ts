import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('root redirects to the default locale (lv) and renders the real home page', async ({
    page,
  }) => {
    await page.goto('http://localhost:3000/')

    await expect(page).toHaveURL('http://localhost:3000/lv')

    const heading = page.locator('h1').first()
    await expect(heading).toHaveText(
      'Vieta, kur bērniem un ģimenēm augt dzīvespriekā un harmonijā',
    )
  })

  test('the disabled /en locale redirects to its /lv equivalent, not a 404', async ({ page }) => {
    await page.goto('http://localhost:3000/en/cenas')

    await expect(page).toHaveURL('http://localhost:3000/lv/cenas')
  })
})
