import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const sharedFlight = './?from=ICN&to=KIX&date=2026-11-07&time=14%3A50&duration=85'
const tile = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a5tQAAAAASUVORK5CYII=',
  'base64',
)

async function openFlight(page: Page, url = sharedFlight) {
  await page.goto(url)
  await expect(page.locator('.flight-map__controls')).toBeVisible()
}

async function expectNoPageScroll(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => ({
        horizontal:
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        vertical:
          Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) > innerHeight,
        x: scrollX,
        y: scrollY,
      })),
    )
    .toEqual({ horizontal: false, vertical: false, x: 0, y: 0 })
}

test.beforeEach(async ({ page }) => {
  // Keep map interaction tests independent of the external tile service.
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({ body: tile, contentType: 'image/png' }),
  )
})

for (const width of [360, 640, 768, 900, 1024, 1280, 1920]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${width}px ${theme}: layout, controls and PNG share`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (/hydration.*mismatch/i.test(message.text())) errors.push(message.text())
      })
      await openFlight(page)
      await expect(page.locator('.seat-card h2')).toContainText('왼쪽 창가')
      await page.locator('.theme-select').selectOption(theme)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await expectNoPageScroll(page)
      await expect(page.locator('.app-logo svg')).toBeVisible()
      const logo = (await page.locator('.header .wordmark').boundingBox())!
      const nav = (await page.locator('.header__nav').boundingBox())!
      expect(nav.y).toBeLessThan(logo.y + logo.height)
      expect(nav.y + nav.height).toBeGreaterThan(logo.y)
      await expect(page.locator('#seat-preference')).toHaveCSS('text-overflow', 'ellipsis')
      await expect(page.locator('.flight-map__controls button').first()).toBeVisible()
      const share = page.locator('.seat-card__actions button').last()
      expect((await share.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await share.click()
      await expect(page.locator('.share-dialog')).toBeVisible()
      await expect(page.locator('.share-dialog__image')).toBeVisible()
      expect(
        await page
          .locator('.share-dialog__image')
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      ).toBe(1080)
      const modal = (await page.locator('.share-dialog').boundingBox())!
      expect(modal.x).toBeGreaterThanOrEqual(0)
      expect(modal.x + modal.width).toBeLessThanOrEqual(width)
      await page.keyboard.press('Escape')
      await expect(page.locator('.share-dialog')).not.toBeVisible()
      await expect(share).toBeFocused()
      expect(errors).toEqual([])
    })
  }
}

test('language navigation and browser history retain the shared flight', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openFlight(
    page,
    './?from=SFO&to=LHR&date=2027-01-13&time=09%3A35&duration=640&preference=sunset',
  )
  await expect(page.locator('#seat-preference')).toHaveValue('sunset')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page).toHaveURL(/\/flight-shade\/en\/\?from=SFO/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('#from-airport')).toHaveValue('SFO')
  await expect(page.locator('#to-airport')).toHaveValue('LHR')
  await expect(page.locator('#departure-date')).toHaveValue('2027-01-13')
  await page.goBack()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko')
  await expect(page.locator('#from-airport')).toHaveValue('SFO')
})

test('airport loading failure is visible and retry restores search', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.route('**/data/airports.json', (route) =>
    route.fulfill({ status: 503, body: 'Unavailable' }),
  )
  await openFlight(page)
  await page.locator('#from-airport').focus()
  await expect(page.locator('.form-error')).toBeVisible()
  await page.route('**/data/airports.json', (route) =>
    route.fulfill({
      path: fileURLToPath(new URL('../../public/data/airports.json', import.meta.url)),
      contentType: 'application/json',
    }),
  )
  await page.getByRole('button', { name: '다시 시도', exact: true }).click()
  await expect(page.locator('.form-error')).not.toBeVisible()
  await page.locator('#from-airport').fill('SFO')
  await expect(page.getByRole('option', { name: /^SFO / })).toBeVisible()
  await page.locator('#from-airport').press('Home')
  await page.locator('#from-airport').press('Enter')
  await expect(page.locator('#from-airport')).toHaveValue('SFO')
})

test('theme preference persists and system changes apply only in system mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await openFlight(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.locator('.theme-select').selectOption('light')
  await page.reload()
  await expect(page.locator('.flight-map__controls')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('.theme-select')).toHaveValue('light')
  await page.locator('.theme-select').selectOption('system')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('blocked storage falls back to system and data saver skips font requests', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', {
      value: () => {
        throw new Error('Storage blocked')
      },
    })
    Object.defineProperty(Storage.prototype, 'setItem', {
      value: () => {
        throw new Error('Storage blocked')
      },
    })
    Object.defineProperty(navigator, 'connection', {
      value: { saveData: true, effectiveType: '4g' },
    })
  })
  const fonts: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('.woff2')) fonts.push(request.url())
  })
  await openFlight(page)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-system-fonts', '')
  await page.locator('.theme-select').selectOption('light')
  await expect(page.locator('.theme-select')).toHaveValue('system')
  expect(fonts).toEqual([])
})

test('short mobile sheet supports keyboard error recovery and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 })
  await page.goto('./')
  await expect(page.locator('.flight-map__controls')).toBeVisible()
  await expect(page.locator('.flight-panel')).toHaveAttribute('aria-modal', 'true')
  await page.locator('#from-airport').fill('KIX')
  await page.locator('#from-airport').press('Enter')
  await expect(page.locator('#flight-error')).toBeVisible()
  await expect(page.locator('#from-airport')).toHaveAttribute('aria-invalid', 'true')
  await page.locator('#from-airport').fill('ICN')
  await page.locator('#from-airport').press('Enter')
  await expect(page.locator('#flight-error')).not.toBeVisible()
  await expect(page.locator('.flight-panel__summary')).toBeFocused()
  const share = page.locator('.seat-card__actions button').last()
  expect((await share.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.locator('.flight-panel__summary').press('Enter')
  await expect(page.locator('.flight-panel')).toHaveAttribute('aria-modal', 'true')
  await page.keyboard.press('Tab')
  expect(
    await page.locator('.flight-panel').evaluate((panel) => panel.contains(document.activeElement)),
  ).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('.flight-panel__summary')).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

for (const [width, height] of [
  [360, 480],
  [844, 390],
  [1280, 600],
  [1280, 720],
  [1920, 900],
  [668, 930],
  [1920, 930],
  [1920, 1080],
] as const) {
  test(`${width}x${height}: one-page viewport in both languages`, async ({ page }) => {
    await page.setViewportSize({ width: width, height: height })
    for (const language of ['ko', 'en']) {
      const flightUrl =
        height === 930
          ? './?from=ICN&to=LAX&date=2026-12-11&time=17%3A49&duration=760'
          : sharedFlight
      await openFlight(page, language === 'en' ? flightUrl.replace('./?', './en/?') : flightUrl)
      await expectNoPageScroll(page)
      for (const selector of [
        '.header',
        '.flight-view',
        '.flight-timeline',
        '.seat-card__actions button:last-child',
        '.flight-map__controls',
      ]) {
        const bounds = (await page.locator(selector).boundingBox())!
        expect(bounds.x, selector).toBeGreaterThanOrEqual(0)
        expect(bounds.y, selector).toBeGreaterThanOrEqual(0)
        expect(bounds.x + bounds.width, selector).toBeLessThanOrEqual(width)
        expect(bounds.y + bounds.height, selector).toBeLessThanOrEqual(height)
      }
      const map = (await page.locator('.flight-view__map-area').boundingBox())!
      const card = (await page.locator('.seat-card').boundingBox())!
      expect(map.height).toBeGreaterThan(0)
      if (width > 960 && height > 650) {
        await expect(page.locator('.seat-diagram')).toBeVisible()
        await expect(page.locator('.seat-card__stats')).toBeVisible()
      }
      if (width > 960 && height === 930) {
        const heading = (await page.locator('.seat-card h2').boundingBox())!
        const events = (await page.locator('.seat-card__events').boundingBox())!
        expect(events.y).toBeLessThan(heading.y + heading.height)
        expect(events.y + events.height).toBeGreaterThan(heading.y)
      }
      expect(card.y + card.height).toBeLessThanOrEqual(map.y + map.height)
      if (width > 960) {
        const inputs = await page
          .locator(
            '.flight-form__dates .field__control, .flight-form__options .duration-input, .flight-form__options .field__control',
          )
          .evaluateAll((controls) =>
            controls.map((control) => {
              const rect = control.getBoundingClientRect()
              return { x: rect.x, width: rect.width, height: rect.height }
            }),
          )
        expect(inputs).toHaveLength(4)
        expect(inputs[0]!.x).toBe(inputs[2]!.x)
        expect(inputs[1]!.x).toBe(inputs[3]!.x)
        for (const input of inputs) {
          expect(input.width).toBeCloseTo(inputs[0]!.width, 1)
          expect(input.height).toBe(48)
        }
      }
      const controls = (await page.locator('.flight-map__controls').boundingBox())!
      expect(
        card.x < controls.x + controls.width &&
          controls.x < card.x + card.width &&
          card.y < controls.y + controls.height &&
          controls.y < card.y + card.height,
      ).toBe(false)
      await page.mouse.move(width / 2, 10)
      await page.mouse.wheel(0, 1200)
      await page.evaluate(() => window.scrollTo(1000, 1000))
      await expectNoPageScroll(page)
      if (width <= 960) await page.locator('.flight-panel__summary').click()
      const footer = (await page.locator('.flight-panel__footer').boundingBox())!
      expect(footer.y + footer.height).toBeLessThanOrEqual(height)
      await page.locator('.flight-panel__body').evaluate((panel) => {
        panel.scrollTop = panel.scrollHeight
      })
      await expect(page.locator('.flight-form__submit')).toBeVisible()
      await expectNoPageScroll(page)
    }
  })
}
