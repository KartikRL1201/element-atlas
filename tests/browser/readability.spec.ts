import { expect, test } from '@playwright/test'

test('uses larger locally served fonts and keeps content readable across viewport sizes', async ({ page }) => {
  const externalFonts: string[] = []
  page.on('request', (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) externalFonts.push(request.url())
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Pause animation', exact: true }).click()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('15px Manrope') && document.fonts.check('12px "IBM Plex Mono"'))).toBe(true)

  for (const width of [360, 390, 440, 768, 1100, 1440, 1700]) {
    await page.setViewportSize({ width, height: 1000 })
    const layout = await page.evaluate(() => {
      const fontSize = (selector: string) => parseFloat(getComputedStyle(document.querySelector(selector)!).fontSize)
      const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      return {
        width: document.documentElement.scrollWidth,
        viewport: innerWidth,
        description: fontSize('.element-description'),
        factLabel: fontSize('.element-facts dt'),
        factValue: fontSize('.element-facts dd'),
        cellSymbol: fontSize('.cell-symbol'),
        cellName: fontSize('.cell-name'),
        cellNumber: fontSize('.cell-number'),
        search: fontSize('.search-field input'),
        detailsBottom: bounds('.element-details').bottom,
        tableTop: bounds('.table-panel').top,
        headerRight: bounds('.header-actions').right,
        inputRight: bounds('.search-field').right,
        tableRight: bounds('.table-panel').right,
        cellContentFits: [...document.querySelectorAll('.element-cell')].every((cell) => cell.scrollHeight <= cell.clientHeight),
      }
    })
    expect(layout.width, `page overflow at ${width}px`).toBeLessThanOrEqual(width)
    expect(layout.headerRight).toBeLessThanOrEqual(width)
    expect(layout.inputRight).toBeLessThanOrEqual(layout.tableRight)
    expect(layout.detailsBottom).toBeLessThan(layout.tableTop)
    expect(layout.description).toBeGreaterThanOrEqual(15)
    expect(layout.factLabel).toBeGreaterThanOrEqual(13)
    expect(layout.factValue).toBeGreaterThanOrEqual(14)
    expect(layout.cellSymbol).toBeGreaterThanOrEqual(24)
    expect(layout.cellName).toBeGreaterThanOrEqual(10)
    expect(layout.cellNumber).toBeGreaterThanOrEqual(10)
    expect(layout.search).toBeGreaterThanOrEqual(width <= 650 ? 16 : 14)
    expect(layout.cellContentFits).toBe(true)
  }
  expect(externalFonts).toEqual([])

  await page.setViewportSize({ width: 1440, height: 1080 })
  await page.getByRole('button', { name: '104, Rutherfordium, Rf', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Rutherfordium', exact: true })).toBeVisible()
  const longElement = await page.evaluate(() => ({
    details: document.querySelector('.element-details')!.getBoundingClientRect().bottom,
    table: document.querySelector('.table-panel')!.getBoundingClientRect().top,
  }))
  expect(longElement.details).toBeLessThan(longElement.table)
})

test('pauses the scene and competing fades only during the circular theme reveal', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page.locator('.atom-canvas').waitFor({ state: 'attached', timeout: 20000 })
  await expect(page.locator('.atom-canvas')).toHaveAttribute('data-render-state', 'animating')
  const before = await page.evaluate(() => {
    const native = document.startViewTransition.bind(document)
    const observed: { rendering: string | null; transitions: string }[] = []
    const tracked = window as typeof window & { __themeSnapshots: typeof observed }
    tracked.__themeSnapshots = observed
    document.startViewTransition = (update) => {
      observed.push({ rendering: document.querySelector('.atom-canvas')!.getAttribute('data-render-state'), transitions: getComputedStyle(document.querySelector('#element-8')!).transitionDuration })
      return native(update)
    }
    const button = document.querySelector<HTMLButtonElement>('.theme-toggle')!
    button.click()
    button.click() // Repeated requests must not interrupt or stack full-page snapshots.
    return tracked.__themeSnapshots
  })
  expect(before).toEqual([{ rendering: 'theme-paused', transitions: '0s' }])
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('html')).not.toHaveClass(/theme-changing/)
  await expect(page.locator('.atom-canvas')).toHaveAttribute('data-render-state', 'animating')
  await expect(page.getByRole('button', { name: 'Pause animation', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Pause animation', exact: true }).click()
  await page.getByRole('button', { name: 'Switch to dark mode', exact: true }).click()
  await expect(page.locator('html')).not.toHaveClass(/theme-changing/)
  await expect(page.locator('.atom-canvas')).toHaveAttribute('data-render-state', 'idle')
  await expect(page.getByRole('button', { name: 'Play animation', exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
