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

  test('english locale renders the real home page', async ({ page }) => {
    await page.goto('http://localhost:3000/en')

    const heading = page.locator('h1').first()
    await expect(heading).toHaveText(
      'A place for children and families to grow in joy and harmony',
    )
  })
})
