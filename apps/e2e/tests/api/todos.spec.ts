import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, unique } from '../../support/api'

type Todo = { id: number; title: string; priority: string; doneToday: boolean }

test('to-dos are their owner’s alone and stay off the board', async ({ page, browser }) => {
  await signIn(page)
  const todo = await bodyOf<Todo>(
    await page.request.post('/api/todos', { data: { title: unique('Witaminy') } }),
    201,
  )
  expect(todo).toMatchObject({ priority: 'normal', doneToday: false })

  const tasks = await bodyOf<{ title: string }[]>(await page.request.get('/api/tasks'))
  expect(tasks.map(({ title }) => title)).not.toContain(todo.title)

  const other = await browser.newPage()
  await signIn(other)
  expect(await bodyOf<Todo[]>(await other.request.get('/api/todos'))).toEqual([])
  const attempts = await Promise.all([
    other.request.patch(`/api/todos/${todo.id}`, { data: { title: 'Nie moje' } }),
    other.request.put(`/api/todos/${todo.id}/done`),
    other.request.delete(`/api/todos/${todo.id}`),
  ])
  expect(attempts.map((response) => response.status())).toEqual([404, 404, 404])
  await other.close()

  expect((await bodyOf<Todo[]>(await page.request.get('/api/todos')))[0]?.title).toBe(todo.title)
})

test('ticking marks a to-do done today, twice over as once, until unticked', async ({ page }) => {
  await signIn(page)
  const todo = await bodyOf<Todo>(
    await page.request.post('/api/todos', { data: { title: unique('Podlać kwiaty') } }),
    201,
  )
  const doneToday = async () =>
    (await bodyOf<Todo[]>(await page.request.get('/api/todos'))).find(({ id }) => id === todo.id)
      ?.doneToday

  await bodyOf(await page.request.put(`/api/todos/${todo.id}/done`), 204)
  await bodyOf(await page.request.put(`/api/todos/${todo.id}/done`), 204)
  expect(await doneToday()).toBe(true)

  await bodyOf(await page.request.delete(`/api/todos/${todo.id}/done`), 204)
  expect(await doneToday()).toBe(false)
})
