import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, createGroup, createTask, dayFromToday, patchTask, unique } from '../../support/api'

type Task = {
  id: number
  parentId: number | null
  title: string
  status: string
  deadline: string | null
  labelIds: number[]
  commentCount: number
}

const addDays = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10)

const weekdayOf = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay() || 7

const allTasks = async (page: Page) => bodyOf<Task[]>(await page.request.get('/api/tasks'))

// Copies of a task share its title; the original is the oldest.
const copiesOf = async (page: Page, title: string) =>
  (await allTasks(page)).filter((task) => task.title === title && task.parentId === null)

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('finishing a repeating task makes the next copy in To do, with its subtasks and labels', async ({
  page,
}) => {
  const title = unique('Wynieść śmieci')
  const label = await createGroup(page, 'labels', 'Dom')
  const deadline = dayFromToday(3)
  const task = await createTask(page, {
    title,
    status: 'in_progress',
    deadline,
    labelIds: [label.id],
    repeat: { kind: 'weekly', weekdays: [weekdayOf(deadline)] },
  })
  const subtask = await createTask(page, {
    title: 'Segregacja',
    parentId: task.id,
    deadline: addDays(deadline, -1),
  })
  await patchTask(page, subtask.id, { status: 'done' })
  await page.request.post(`/api/tasks/${task.id}/comments`, { data: { body: 'Worki w szafce' } })

  await patchTask(page, task.id, { status: 'done' })

  const [, copy] = await copiesOf(page, title)
  // Finished early, it comes back on the date after the one it had, not on that date.
  expect(copy).toMatchObject({
    status: 'todo',
    deadline: addDays(deadline, 7),
    labelIds: [label.id],
    commentCount: 0,
  })
  expect((await allTasks(page)).filter((other) => other.parentId === copy?.id)).toMatchObject([
    { title: 'Segregacja', status: 'todo', deadline: addDays(deadline, 6) },
  ])
  expect(
    await bodyOf<unknown[]>(await page.request.get(`/api/tasks/${copy?.id}/links`)),
  ).toHaveLength(0)
})

test('a missed task comes back once, on the first scheduled date still ahead', async ({ page }) => {
  const title = unique('Podlać kwiaty')
  // Three weeks back, on tomorrow's weekday.
  const deadline = dayFromToday(-20)
  const task = await createTask(page, {
    title,
    deadline,
    repeat: { kind: 'weekly', weekdays: [weekdayOf(deadline)] },
  })

  await patchTask(page, task.id, { status: 'done' })

  expect((await copiesOf(page, title)).map((copy) => copy.deadline)).toEqual([
    deadline,
    dayFromToday(1),
  ])
})

test('reopening and finishing again makes no second copy', async ({ page }) => {
  const title = unique('Zapłacić czynsz')
  const task = await createTask(page, {
    title,
    deadline: dayFromToday(5),
    repeat: { kind: 'interval', unit: 'day', every: 10, anchor: dayFromToday(5) },
  })

  await patchTask(page, task.id, { status: 'done' })
  await patchTask(page, task.id, { status: 'todo' })
  await patchTask(page, task.id, { status: 'done' })

  expect((await copiesOf(page, title)).map((copy) => copy.deadline)).toEqual([
    dayFromToday(5),
    dayFromToday(15),
  ])
})

test('monthly on the 31st falls on the last day of a shorter month', async ({ page }) => {
  const title = unique('Rachunki')
  const year = new Date().getFullYear() + 1
  const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1
  const task = await createTask(page, {
    title,
    deadline: `${year}-01-31`,
    repeat: { kind: 'monthly', day: 31 },
  })

  await patchTask(page, task.id, { status: 'done' })

  const [, copy] = await copiesOf(page, title)
  expect(copy?.deadline).toBe(`${year}-02-${leap ? 29 : 28}`)
})
