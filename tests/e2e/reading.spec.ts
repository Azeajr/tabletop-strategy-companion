import axe from 'axe-core'
import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'
import { SEED_READY } from './helpers'

async function checkReadingView(page: Page) {
  const issues = await page.evaluate(async () => {
    const { violations } = await window.axe.run()
    return violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }))
  })
  expect(issues).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

test('library, dashboard and expanded advice remain accessible in both modes', async ({ page }) => {
  await page.goto('/')
  const catan = page.getByRole('link', { name: /Catan/ })
  await expect(catan).toBeVisible(SEED_READY)
  await page.evaluate(axe.source)
  await checkReadingView(page)

  await catan.click()
  const start = page.getByRole('button', { name: /Start Game/ })
  await expect(start).toBeVisible()
  await checkReadingView(page)

  await start.click()
  const first = page.getByRole('button', { name: /1st settlement spot/ })
  await first.press('ArrowDown')
  await expect(page.getByRole('button', { name: /2nd settlement spot/ })).toBeFocused()
  await first.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await checkReadingView(page)

  await page.getByRole('button', { name: 'Stealth' }).click()
  await expect(page.getByRole('button', { name: /show all/i })).toBeVisible()
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await checkReadingView(page)
})

test('dark Study mode fits a narrow viewport with enlarged text', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.evaluate(axe.source)
  await page.evaluate(() => { document.documentElement.style.fontSize = '150%' })
  const game = page.getByRole('link', { name: /Terraforming Mars/ })
  await expect(game).toBeVisible(SEED_READY)
  await checkReadingView(page)
  await game.click()
  await page.getByRole('button', { name: /Start Game/ }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await checkReadingView(page)
})
