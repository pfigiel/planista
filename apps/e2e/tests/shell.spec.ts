import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { createTask } from '../support/api'

const accountMenu = (page: Page) => page.getByRole('button', { name: 'Menu konta' })
const views = (page: Page) => page.getByRole('navigation', { name: 'Widoki' })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
    await page.goto('/board')
  })

  test('the header switches between the board and the list', async ({ page }) => {
    await expect(page.getByRole('banner')).toContainText('Planista')
    await expect(views(page).getByRole('link', { name: 'Tablica' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await views(page).getByRole('link', { name: 'Lista' }).click()

    await expect(page).toHaveURL('/list')
    await expect(page.getByRole('table', { name: 'Lista zadań' })).toBeVisible()
    await expect(views(page).getByRole('link', { name: 'Lista' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  test('the account menu leads to the account and to projects and labels, and back', async ({
    page,
  }) => {
    await views(page).getByRole('link', { name: 'Lista' }).click()
    await accountMenu(page).click()
    await page.getByRole('menuitem', { name: 'Szczegóły konta' }).click()

    await expect(page).toHaveURL('/account')
    await expect(page.getByRole('heading', { name: 'Szczegóły konta' })).toBeVisible()

    await page.getByRole('button', { name: 'Wróć' }).click()
    await expect(page).toHaveURL('/list')

    await accountMenu(page).click()
    await page.getByRole('menuitem', { name: 'Projekty i etykiety' }).click()
    await expect(page.getByRole('heading', { name: 'Projekty i etykiety' })).toBeVisible()
  })

  test('a screen opened from its address goes back to the board', async ({ page }) => {
    await page.goto('/account')
    await page.getByRole('button', { name: 'Wróć' }).click()

    await expect(page).toHaveURL('/board')
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await signIn(page)
    await page.goto('/board')
  })

  test('the views move to a bar along the bottom', async ({ page }) => {
    const bar = page.getByRole('contentinfo').getByRole('navigation', { name: 'Widoki' })

    await expect(page.getByRole('banner').getByRole('link', { name: 'Lista' })).toBeHidden()
    await bar.getByRole('link', { name: 'Lista' }).click()

    await expect(page).toHaveURL('/list')
  })

  test('the account menu rises as a panel from the bottom, and signs out', async ({ page }) => {
    await accountMenu(page).click()
    const panel = page.getByRole('dialog', { name: 'Konto' })

    await expect(panel).toBeVisible()
    await panel.getByRole('button', { name: 'Zamknij' }).click()
    await expect(panel).toBeHidden()

    await accountMenu(page).click()
    await panel.getByRole('button', { name: 'Wyloguj się' }).click()
    await expect(page).toHaveURL('/sign-in')
  })
})

test('the app’s address opens the board, keeping a task open over it', async ({ page }) => {
  await signIn(page)
  const task = await createTask(page)

  await page.goto('/')
  await expect(page).toHaveURL('/board')

  await page.goto(`/?task=${task.id}`)
  await expect(page).toHaveURL(`/board?task=${task.id}`)
  await expect(page.getByRole('dialog', { name: `Zadanie: ${task.title}` })).toBeVisible()
})

test('the avatar shows the initial of the person signed in', async ({ page }) => {
  await signIn(page, 'Łucja')
  await page.goto('/board')

  await expect(accountMenu(page)).toHaveText('Ł')
})

test('the app can be installed, with its name and icons', async ({ page }) => {
  await page.goto('/sign-in')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifest = await (await page.request.get(href ?? '')).json()

  expect(manifest).toMatchObject({ name: 'Planista', lang: 'pl', display: 'standalone' })

  for (const icon of manifest.icons as { src: string }[]) {
    const response = await page.request.get(icon.src)
    expect(response.headers()['content-type'], icon.src).toBe('image/png')
  }
})
