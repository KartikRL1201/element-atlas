import { expect, test } from '@playwright/test'

test('switches to a readable light palette, remembers it, and fits a narrow mobile header', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page.getByRole('button', { name: 'Pause animation', exact: true }).click()
  await page.getByRole('button', { name: 'Switch to light mode', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('html')).not.toHaveClass(/theme-changing/)
  await expect(page.getByRole('button', { name: 'Switch to dark mode', exact: true })).toBeVisible()
  expect(await page.locator('#element-8').evaluate((node) => getComputedStyle(node).getPropertyValue('--cell-color').trim())).toBe('#31765c')
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('.scene-fallback')).toHaveCount(0)
  await page.screenshot({ path: '/tmp/opencode/element-atlas-light-desktop.png', fullPage: true, animations: 'disabled' })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Pause animation', exact: true }).click()
  await page.getByRole('button', { name: 'About the atlas' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Close about' }).click()
  await page.getByRole('button', { name: 'All families', exact: true }).click()
  await expect(page.locator('.filter-menu')).toBeVisible()
  await page.locator('.filter-menu').getByRole('button', { name: 'Noble gases', exact: true }).click()
  await expect(page.locator('.element-cell:not(.dimmed)')).toHaveCount(7)
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
  await page.setViewportSize({ width: 360, height: 800 })
  const layout = await page.evaluate(() => ({
    pageWidth: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    buttons: [...document.querySelectorAll('.header-actions button')].map((button) => {
      const rect = button.getBoundingClientRect()
      return { left: rect.left, right: rect.right }
    }),
  }))
  expect(layout.pageWidth).toBeLessThanOrEqual(layout.viewport)
  layout.buttons.forEach((button) => { expect(button.left).toBeGreaterThanOrEqual(0); expect(button.right).toBeLessThanOrEqual(360) })
  await page.screenshot({ path: '/tmp/opencode/element-atlas-light-mobile.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: 'Switch to dark mode', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
})

test('sound is opt-in, responds to interactions, and stays silent when muted or before a gesture', async ({ page }) => {
  await page.addInitScript(() => {
    const tracked = window as typeof window & { __soundStats: { contexts: number; starts: number } }
    tracked.__soundStats = { contexts: 0, starts: 0 }
    const OriginalContext = window.AudioContext
    window.AudioContext = class extends OriginalContext {
      constructor(options?: AudioContextOptions) { super(options); tracked.__soundStats.contexts++ }
    }
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when?: number) {
      tracked.__soundStats.starts++
      return start.call(this, when)
    }
  })
  const stats = () => page.evaluate(() => (window as typeof window & { __soundStats: { contexts: number; starts: number } }).__soundStats)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Enable interaction sounds' })).toBeVisible()
  await page.getByRole('button', { name: '26, Iron, Fe', exact: true }).click()
  expect(await stats()).toEqual({ contexts: 0, starts: 0 })
  await page.getByRole('button', { name: 'Enable interaction sounds' }).click()
  await expect(page.getByRole('button', { name: 'Mute interaction sounds' })).toHaveAttribute('aria-pressed', 'true')
  const enabled = await stats()
  expect(enabled.contexts).toBe(1)
  expect(enabled.starts).toBeGreaterThanOrEqual(6)
  await page.getByRole('button', { name: '8, Oxygen, O', exact: true }).click()
  expect((await stats()).starts).toBeGreaterThan(enabled.starts)
  await page.getByRole('button', { name: 'Mute interaction sounds' }).click()
  const muted = await stats()
  await page.getByRole('button', { name: '79, Gold, Au', exact: true }).click()
  expect(await stats()).toEqual(muted)
  await page.getByRole('button', { name: 'Enable interaction sounds' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Mute interaction sounds' })).toBeVisible()
  expect(await stats()).toEqual({ contexts: 0, starts: 0 })
  await page.getByRole('button', { name: '1, Hydrogen, H', exact: true }).click()
  expect((await stats()).contexts).toBe(1)
  expect((await stats()).starts).toBeGreaterThanOrEqual(2)
})

test('synthesized drops produce finite, decaying audio and hover notes are quieter', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(async () => {
    const modulePath = '/src/lib/interactionAudio.ts'
    const { synthesizeDrop } = await import(modulePath)
    const render = async (kind: 'hover' | 'select') => {
      const context = new OfflineAudioContext(1, 44100, 44100)
      synthesizeDrop(context, context.destination, kind, 8)
      const buffer = await context.startRendering()
      const data = buffer.getChannelData(0)
      const rms = Math.sqrt(data.reduce((sum, value) => sum + value * value, 0) / data.length)
      return { rms, finite: data.every(Number.isFinite), tail: Math.max(...data.slice(-1000).map(Math.abs)) }
    }
    return { hover: await render('hover'), select: await render('select') }
  })
  expect(result.select.finite).toBe(true)
  expect(result.hover.finite).toBe(true)
  expect(result.select.rms).toBeGreaterThan(0.001)
  expect(result.hover.rms).toBeLessThan(result.select.rms / 2)
  expect(result.select.tail).toBeLessThan(0.00001)
})

test('theme switching remains functional without storage or the View Transitions API', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', { value: () => { throw new Error('Storage blocked') } })
    Object.defineProperty(Storage.prototype, 'setItem', { value: () => { throw new Error('Storage blocked') } })
    Object.defineProperty(document, 'startViewTransition', { value: undefined })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to light mode', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark mode', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
})
