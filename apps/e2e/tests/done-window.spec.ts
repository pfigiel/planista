import { expect, test } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createTask, dayFromToday, shownDay, taskOf, unique } from '../support/api'
import { choose } from '../support/choose'

// The Done setting is one for everyone, so whatever changes it runs here, one test at a time.
test.describe.configure({ mode: 'serial' })

test.afterAll(async ({ browser }) => {
  const page = await browser.newPage()
  await signIn(page)
  await page.request.patch('/api/settings', { data: { doneWindow: '7' } })
  await page.close()
})

test('the Done setting is shared: a change by one person applies to everyone', async ({
  page,
  browser,
}) => {
  await signIn(page)
  const other = await browser.newPage()
  await signIn(other)

  await bodyOf(await page.request.patch('/api/settings', { data: { doneWindow: '30' } }))
  expect(await bodyOf(await other.request.get('/api/settings'))).toEqual({ doneWindow: '30' })

  await bodyOf(await other.request.patch('/api/settings', { data: { doneWindow: '7' } }))
  expect(await bodyOf(await page.request.get('/api/settings'))).toEqual({ doneWindow: '7' })

  await other.close()
})

test('a finished task shows in Done with the day it finished, until the column is set to hide them', async ({
  page,
}) => {
  await signIn(page)
  await page.request.patch('/api/settings', { data: { doneWindow: '7' } })
  const task = await createTask(page, { title: unique('Podpisać umowę'), status: 'done' })

  await page.goto('/board')
  const done = page.getByRole('region', { name: 'Gotowe', exact: true })
  const shown = done.getByRole('article').filter({ hasText: task.title })

  await expect(shown.getByRole('img', { name: 'Ukończono' })).toBeVisible()
  await expect(shown).toContainText(shownDay(dayFromToday(0)))

  await choose(page, done.getByRole('combobox', { name: 'Zakres kolumny Gotowe' }), 'Ukryte')

  await expect(done.getByRole('article')).toHaveCount(0)
  await expect(done).toContainText('Ukończone zadania są ukryte.')
})

test('the Done range set on one screen holds for the next person', async ({ page, browser }) => {
  await signIn(page)
  await page.goto('/board')
  await choose(
    page,
    page
      .getByRole('region', { name: 'Gotowe', exact: true })
      .getByRole('combobox', { name: 'Zakres kolumny Gotowe' }),
    '30 dni',
  )

  const other = await browser.newPage()
  await signIn(other)
  await other.goto('/board')

  await expect(
    other
      .getByRole('region', { name: 'Gotowe', exact: true })
      .getByRole('combobox', { name: 'Zakres kolumny Gotowe' }),
  ).toHaveValue('30 dni')
  await other.close()
})

test("a list row's status changes from its dropdown, and a finished task moves to Done", async ({
  page,
}) => {
  await signIn(page)
  await bodyOf(await page.request.patch('/api/settings', { data: { doneWindow: '7' } }))
  const task = await createTask(page, { title: unique('Zapłacić rachunek') })
  const table = page.getByRole('table', { name: 'Lista zadań' })

  await page.goto('/list')
  await choose(
    page,
    table.getByRole('row').filter({ hasText: task.title }).getByRole('combobox'),
    'Gotowe',
  )

  await expect(
    table
      .getByRole('rowgroup', { name: 'Gotowe' })
      .getByRole('row')
      .filter({ hasText: task.title }),
  ).toBeVisible()
  await expect.poll(async () => (await taskOf(page, task.id)).status).toBe('done')
})
