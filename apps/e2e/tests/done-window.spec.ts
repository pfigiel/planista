import { expect, test } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createTask, dayFromToday, shownDay, unique } from '../support/api'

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

test('a finished task shows in Done with the day it finished, until Done is hidden', async ({
  page,
}) => {
  await signIn(page)
  await page.request.patch('/api/settings', { data: { doneWindow: '7' } })
  const task = await createTask(page, { title: unique('Podpisać umowę'), status: 'done' })

  await page.goto('/')
  const done = page.getByRole('region', { name: 'Gotowe', exact: true })
  const shown = done.getByRole('article').filter({ hasText: task.title })

  await expect(shown.getByRole('img', { name: 'Ukończono' })).toBeVisible()
  await expect(shown).toContainText(shownDay(dayFromToday(0)))

  await page.request.patch('/api/settings', { data: { doneWindow: 'none' } })
  await page.reload()

  await expect(done.getByRole('article')).toHaveCount(0)
  await expect(done).toContainText('Ukończone zadania są ukryte.')
})
