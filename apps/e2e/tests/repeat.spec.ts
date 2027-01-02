import { expect, test } from '@playwright/test'
import { signIn } from '../support/accounts'
import { createTask, dayFromToday, shownDay, taskOf, unique } from '../support/api'
import { choose } from '../support/choose'

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('choosing chosen days sets today as the deadline and keeps at least one day', async ({
  page,
}) => {
  const task = await createTask(page)
  const today = dayFromToday(0)
  const todayName = new Intl.DateTimeFormat('pl', { weekday: 'long' }).format(new Date())

  await page.goto(`/board?task=${task.id}`)
  const window = page.getByRole('dialog')
  await choose(page, window.getByRole('combobox', { name: 'Powtarzanie' }), 'W wybrane dni')

  await expect(window.getByText(shownDay(today))).toBeVisible()
  await expect(window.getByRole('button', { name: 'Usuń termin' })).toHaveCount(0)
  const days = window.getByRole('group', { name: 'Dni tygodnia' })
  await expect(days.getByRole('button', { pressed: true })).toHaveAccessibleName(todayName)

  await days.getByRole('button', { name: todayName }).click()
  await expect(days.getByRole('button', { name: todayName })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect.poll(async () => (await taskOf(page, task.id)).deadline).toBe(today)
})

test('every few months is saved and shown on the card', async ({ page }) => {
  const task = await createTask(page, {
    title: unique('Wymienić filtr'),
    deadline: dayFromToday(2),
  })

  await page.goto(`/board?task=${task.id}`)
  const window = page.getByRole('dialog')
  await choose(page, window.getByRole('combobox', { name: 'Powtarzanie' }), 'Co jakiś czas')
  await window.getByRole('textbox', { name: 'Liczba' }).fill('3')
  await window.getByRole('textbox', { name: 'Liczba' }).blur()
  await choose(page, window.getByRole('combobox', { name: 'Jednostka' }), 'miesiące')

  await expect
    .poll(async () => (await taskOf(page, task.id)).repeat)
    .toEqual({ kind: 'interval', unit: 'month', every: 3, anchor: dayFromToday(2) })
  await window.getByRole('button', { name: 'Zamknij' }).click()
  await expect(page.getByRole('article').filter({ hasText: task.title })).toContainText(
    'Co 3 miesiące',
  )
})
