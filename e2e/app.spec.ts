import { type Page, devices, expect, test as base } from '@playwright/test'

/** Fails a test on any page error, hydration mismatches included. */
const test = base.extend<{ errors: void }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        // The browser's own note about a page that isn't there.
        if (message.type() === 'error' && !message.text().includes('status of 404')) errors.push(message.text())
      })
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

const stored = (page: Page, key: string) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(`flutter.${k}`) ?? 'null'), key)
const save = (page: Page, values: Record<string, unknown>) =>
  page.addInitScript((entries) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(`flutter.${key}`, JSON.stringify(value))
  }, values)
const open = async (page: Page, path: string) => {
  await page.goto(path)
  await page.waitForFunction(() => document.fonts.status === 'loaded')
  await page.waitForLoadState('networkidle')
}
/** Once the page transition is over. */
const settled = (page: Page) => expect(page.locator('html[data-nav]')).toHaveCount(0)
const tab = (page: Page, name: string) => page.getByRole('navigation').getByRole('link', { name })
const seededReminders = [
  JSON.stringify({ hour: 6, minute: 0, enabled: false, label: 'Maraina', days: [1, 2, 3, 4, 5, 6, 7] }),
  JSON.stringify({ hour: 20, minute: 0, enabled: false, label: 'Hariva', days: [1, 2, 3, 4, 5, 6, 7] }),
]

test('opens a prayer and comes back to where the list was', async ({ page }) => {
  await open(page, '/')
  await page.locator('[href="/categories/toetra-ara-panahy"]').click()
  await expect(page).toHaveURL(/\/categories\//)
  await settled(page)
  await page.evaluate(() => window.scrollTo(0, 300))
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(300)
  const row = page.locator('.prayer-row a').nth(5)
  const address = await row.getAttribute('href')
  await row.click()
  await expect(page).toHaveURL(address!)
  await expect(page.locator('.prayer-card')).toBeVisible()
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await settled(page)

  await page.getByRole('button', { name: /^Hiverina/ }).click()
  await expect(page).toHaveURL(/\/categories\//)
  await settled(page)
  expect(await page.evaluate(() => scrollY)).toBe(300)
  await page.getByRole('button', { name: 'Hiverina' }).click()
  await expect(page).toHaveURL('/')
  await settled(page)
})

test('animates page changes, unless the visitor prefers less motion', async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver(() => {
      const { nav } = document.documentElement.dataset
      if (nav) ((window as any).navs ??= []).push(nav)
    }).observe(document, { subtree: true, attributeFilter: ['data-nav'] })
  })
  await open(page, '/')
  test.skip(await page.evaluate(() => !document.startViewTransition), 'no view transitions')
  await page.getByRole('link', { name: 'Fikirana' }).click()
  await expect(page.getByRole('heading', { name: 'Fikirana' })).toBeVisible()
  await settled(page)
  await page.getByRole('button', { name: 'Vita' }).click()
  await expect(page).toHaveURL('/')
  await settled(page)
  expect(await page.evaluate(() => (window as any).navs)).toEqual(['push', 'pop'])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('link', { name: 'Fikirana' }).click()
  await expect(page).toHaveURL('/settings')
  expect(await page.evaluate(() => (window as any).navs.length)).toBe(2)
})

test('each tab comes back as it was left', async ({ page }) => {
  await open(page, '/categories/ankizy')
  await tab(page, 'Tiana').click()
  await expect(page).toHaveURL('/favorites')
  await tab(page, 'Vavaka').click()
  await expect(page).toHaveURL('/categories/ankizy')
  await tab(page, 'Vavaka').click()
  await expect(page).toHaveURL('/')
})

test('searches without accents and highlights the words in the prayer', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('link', { name: 'Hikaroka vavaka' }).click()
  const field = page.getByRole('textbox', { name: 'Hikaroka vavaka' })
  await expect(field).toBeFocused()
  await field.fill('baha’u’llah')
  await expect(page.getByText(/^Valiny \d+$/)).toBeVisible()
  await field.fill('tompo')
  await expect(page.locator('.prayer-row mark').first()).toHaveText(/tompo/i)
  await settled(page)
  await page.locator('.prayer-row a').first().click()
  const mark = page.locator('.prayer-card mark').first()
  await expect(mark).toBeInViewport()
  await settled(page)
  await mark.click()
  await page.getByRole('menuitem', { name: 'Esory ny fanasongadinana' }).click()
  await expect(page.locator('mark')).toHaveCount(0)

  // The results are still there.
  await page.getByRole('button', { name: /^Hiverina/ }).click()
  await expect(field).toHaveValue('tompo')
  await expect(page.locator('.prayer-row').first()).toBeVisible()
})

test('keeps favourites and recent prayers', async ({ page }) => {
  await open(page, '/prayers/ankizy-01')
  await page.getByRole('button', { name: 'Tahirizo' }).click()
  await expect(page.getByRole('button', { name: 'Esory amin’ny tiana' })).toBeVisible()
  expect(await stored(page, 'bookmarked_prayer_ids')).toEqual(['ankizy-01'])
  expect(await stored(page, 'recent_prayer_ids')).toEqual(['ankizy-01'])

  await open(page, '/recent')
  await expect(page.locator('.prayer-row')).toHaveCount(1)
  await tab(page, 'Tiana').click()
  await expect(page.locator('.prayer-row')).toHaveCount(1)
  await page.getByRole('button', { name: 'Esory amin’ny tiana' }).click()
  await expect(page.getByText('Tsindrio ny kintana')).toBeVisible()
})

test('resizes the text and changes its font from the Aa panel', async ({ page }) => {
  await open(page, '/prayers/ankizy-01')
  const size = () => page.locator('.prayer-card').evaluate((card) => Number.parseFloat(getComputedStyle(card).fontSize))
  await page.getByRole('button', { name: 'Endriky ny soratra' }).click()
  const panel = page.getByRole('dialog', { name: 'Endriky ny soratra' })
  await expect.poll(async () => (await panel.locator('.text-options-panel').boundingBox())?.width).toBe(304)
  await panel.getByRole('button', { name: 'Hampitombo ny haben’ny soratra' }).click()
  await expect.poll(size).toBe(20)
  await panel.getByText('Sans serif').click()
  await expect(page.locator('html')).toHaveAttribute('data-reader-font', 'sans')
  // Closes on a tap beside it.
  await page.mouse.click(200, 600)
  await expect(panel).toHaveCount(0)
  await page.reload()
  expect(await size()).toBe(20)
  await expect(page.locator('html')).toHaveAttribute('data-reader-font', 'sans')
})

test('switches the theme and remembers it', async ({ page }) => {
  await open(page, '/settings')
  const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
  await page.getByText('Maizina').click()
  await expect.poll(background).toBe('rgb(20, 14, 18)')
  await page.reload()
  expect(await background()).toBe('rgb(20, 14, 18)')
  await page.getByText('Mazava').click()
  await expect.poll(background).toBe('rgb(244, 236, 218)')
  await page.getByRole('slider').fill('24')
  expect(await stored(page, 'prayer_reader_font_size')).toBe(24)
})

test('edits reminders', async ({ page }) => {
  await save(page, { daily_reminders: seededReminders })
  await open(page, '/reminders')
  await page.getByText('20:00').click()
  const editor = page.getByRole('dialog', { name: 'Ovay ny fampahatsiahivana' })
  const hours = editor.getByRole('spinbutton', { name: 'ora' })
  const minutes = editor.getByRole('spinbutton', { name: 'minitra' })
  await expect(hours).toHaveAttribute('aria-valuenow', '20')
  await expect(minutes).toHaveAttribute('aria-valuenow', '0')
  await hours.press('ArrowDown')
  await expect(hours).toHaveAttribute('aria-valuenow', '21')
  await minutes.press('PageDown')
  await expect(minutes).toHaveAttribute('aria-valuenow', '5')
  await editor.getByRole('button', { name: 'Alahady' }).click()
  await editor.getByRole('button', { name: 'Hifidy vavaka' }).click()
  const picker = page.getByRole('dialog', { name: 'Hifidy vavaka' })
  await picker.getByRole('textbox').fill('nifoha')
  await picker.getByRole('textbox').press('Enter')
  await picker.getByRole('button', { name: /Nifoha/ }).first().click()
  await expect(picker).toHaveCount(0)
  await editor.getByRole('button', { name: 'Tehirizo' }).click()
  await expect(editor).toHaveCount(0)
  await expect(page.getByText('21:05')).toBeVisible()
  expect(((await stored(page, 'daily_reminders')) as string[]).map((s) => JSON.parse(s))).toMatchObject([
    { hour: 6, minute: 0 },
    { hour: 21, minute: 5, days: [1, 2, 3, 4, 5, 6], prayerTitle: expect.stringMatching(/^Nifoha/) },
  ])

  await page.getByRole('button', { name: 'Fafao' }).last().click()
  await expect(page.getByText('21:05')).toHaveCount(0)
})

test('refuses two reminders at the same time', async ({ page }) => {
  await save(page, { daily_reminders: seededReminders })
  await open(page, '/reminders')
  await page.getByText('20:00').click()
  const hours = page.getByRole('spinbutton', { name: 'ora' })
  await expect(hours).toHaveAttribute('aria-valuenow', '20')
  // Two pages of five up, then four rows more: 06:00 is taken.
  for (const key of ['PageUp', 'PageUp', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowUp']) {
    const before = Number(await hours.getAttribute('aria-valuenow'))
    await hours.press(key)
    await expect(hours).toHaveAttribute('aria-valuenow', String(before - (key === 'PageUp' ? 5 : 1)))
  }
  await page.getByRole('button', { name: 'Tehirizo' }).click()
  await expect(page.locator('.field-error')).toHaveText('Efa misy fampahatsiahivana amin’io ora sy andro io.')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('has privacy and contact pages', async ({ page }) => {
  await open(page, '/settings')
  await page.getByRole('link', { name: 'Politika momba ny fiainana manokana' }).click()
  await expect(page).toHaveURL('/settings/privacy')
  await expect(page.getByRole('link', { name: 'support@vavaka.app' })).toHaveAttribute('href', 'mailto:support@vavaka.app')
  await settled(page)
  await page.getByRole('button', { name: 'Hiverina' }).click()
  await settled(page)
  await page.getByRole('link', { name: 'Fifandraisana' }).click()
  await expect(page.getByRole('link', { name: /support@vavaka.app/ })).toBeVisible()
})

test('says when a prayer does not exist', async ({ page }) => {
  await open(page, '/prayers/tsy-misy')
  await expect(page.getByText('Tsy hita ny vavaka.')).toBeVisible()
  await page.getByRole('button', { name: 'Hiverina' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('navigation')).toBeVisible()
})

test('follows the addresses of the Flutter web app', async ({ page }) => {
  await page.goto('/#/prayers/ankizy-01')
  await expect(page).toHaveURL('/prayers/ankizy-01')
  await expect(page.locator('.prayer-card')).toBeVisible()
})

test.describe('in a wide window', () => {
  // A desktop, also in the phones' projects.
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, userAgent: devices['Desktop Chrome'].userAgent })

  test('reads beside the list', async ({ page }) => {
    await open(page, '/categories/ankizy')
    await expect(page.getByRole('heading', { name: 'Vavaka Baháʼí' })).toBeVisible()
    await page.locator('.prayer-row a').nth(1).click()
    await expect(page).toHaveURL('/categories/ankizy?prayer=ankizy-02')
    await expect(page.locator('.reader-pane .prayer-card')).toBeVisible()
    await tab(page, 'Tiana').click()
    await expect(page).toHaveURL('/favorites?prayer=ankizy-02')
    await page.reload()
    await expect(page.locator('.reader-pane .prayer-card')).toBeVisible()

    // A narrower window shows the prayer alone.
    await page.setViewportSize({ width: 500, height: 800 })
    await page.getByRole('button', { name: /^Hiverina/ }).click()
    await expect(page).toHaveURL('/favorites')
  })

  test('resizes the list', async ({ page }) => {
    await open(page, '/')
    const width = () => page.locator('.list-pane').evaluate((pane) => pane.getBoundingClientRect().width)
    expect(await width()).toBe(384)
    await page.mouse.move(384, 400)
    await page.mouse.down()
    await page.mouse.move(500, 400, { steps: 4 })
    await page.mouse.up()
    await expect.poll(async () => Math.abs((await width()) - 500)).toBeLessThanOrEqual(2)
    await page.reload()
    expect(Math.abs((await width()) - 500)).toBeLessThanOrEqual(2)
    await page.mouse.dblclick(await width(), 400)
    await expect.poll(width).toBe(384)
  })
})
