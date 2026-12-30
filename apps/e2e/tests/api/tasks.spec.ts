import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, createTask, patchTask, taskOf, unique } from '../../support/api'

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('a new task starts in To do, normal priority, unassigned, with no deadline', async ({
  page,
}) => {
  const task = await createTask(page)

  expect(task).toMatchObject({
    status: 'todo',
    priority: 'normal',
    assigneeId: null,
    deadline: null,
    projectId: null,
    labelIds: [],
    repeat: null,
    finishedAt: null,
    commentCount: 0,
  })

  const all = await bodyOf<{ id: number }[]>(await page.request.get('/api/tasks'))
  expect(all.map(({ id }) => id)).toContain(task.id)
})

test('every field of a task can be changed', async ({ page }) => {
  const people = await bodyOf<{ id: string }[]>(await page.request.get('/api/people'))
  const label = await bodyOf<{ id: number }>(
    await page.request.post('/api/labels', { data: { name: unique('Dom') } }),
    201,
  )
  const task = await createTask(page)

  const changed = await patchTask(page, task.id, {
    title: 'Zamówić węgiel',
    description: 'Na zimę',
    status: 'in_progress',
    priority: 'high',
    assigneeId: people[0]?.id,
    deadline: '2027-01-15',
    labelIds: [label.id],
    repeat: { kind: 'weekly', weekdays: [1, 4] },
  })

  expect(changed).toMatchObject({
    title: 'Zamówić węgiel',
    description: 'Na zimę',
    status: 'in_progress',
    priority: 'high',
    assigneeId: people[0]?.id,
    deadline: '2027-01-15',
    labelIds: [label.id],
    repeat: { kind: 'weekly', weekdays: [1, 4] },
  })
  expect(await taskOf(page, task.id)).toMatchObject(changed)
})

test('moving to Done stamps when it finished, and leaving Done clears it', async ({ page }) => {
  const task = await createTask(page)

  const done = await patchTask(page, task.id, { status: 'done' })
  expect(done.finishedAt).not.toBeNull()

  const reopened = await patchTask(page, task.id, { status: 'todo' })
  expect(reopened.finishedAt).toBeNull()
})

test('a repeating task needs a deadline', async ({ page }) => {
  const response = await page.request.post('/api/tasks', {
    data: { title: 'Podlać kwiaty', repeat: { kind: 'daily' } },
  })

  expect(await bodyOf<{ code: string }>(response, 400)).toEqual({ code: 'REPEAT_NEEDS_DEADLINE' })
})

test('subtasks go one level deep and take project, labels and repeat from the parent', async ({
  page,
}) => {
  const parent = await createTask(page)
  const subtask = await createTask(page, { parentId: parent.id, title: 'Kupić worki' })

  expect(subtask.parentId).toBe(parent.id)

  const nested = await page.request.post('/api/tasks', {
    data: { title: 'Za głęboko', parentId: subtask.id },
  })
  expect(await bodyOf<{ code: string }>(nested, 400)).toEqual({ code: 'SUBTASKS_ONE_LEVEL_DEEP' })

  const withRepeat = await page.request.patch(`/api/tasks/${subtask.id}`, {
    data: { deadline: '2027-01-01', repeat: { kind: 'daily' } },
  })
  expect(await bodyOf<{ code: string }>(withRepeat, 400)).toEqual({
    code: 'SUBTASK_TAKES_PARENT_FIELDS',
  })
})

test('deleting a task deletes its subtasks and comments too', async ({ page }) => {
  const parent = await createTask(page)
  const subtask = await createTask(page, { parentId: parent.id })
  await page.request.post(`/api/tasks/${parent.id}/comments`, { data: { body: 'Uwaga' } })

  await bodyOf(await page.request.delete(`/api/tasks/${parent.id}`), 204)

  expect((await page.request.get(`/api/tasks/${parent.id}`)).status()).toBe(404)
  expect((await page.request.get(`/api/tasks/${subtask.id}`)).status()).toBe(404)
  expect((await page.request.get(`/api/tasks/${parent.id}/comments`)).status()).toBe(404)
})

test('an assignee who does not exist is refused', async ({ page }) => {
  const response = await page.request.post('/api/tasks', {
    data: { title: 'Dla nikogo', assigneeId: 'nobody' },
  })

  expect(await bodyOf<{ code: string }>(response, 400)).toEqual({ code: 'UNKNOWN_REFERENCE' })
})

test('an empty title is refused', async ({ page }) => {
  const response = await page.request.post('/api/tasks', { data: { title: '   ' } })

  expect(response.status()).toBe(400)
})

test('nothing is served without a session', async ({ page }) => {
  await page.context().clearCookies()

  for (const path of ['/api/tasks', '/api/people', '/api/projects', '/api/labels', '/api/settings'])
    expect((await page.request.get(path)).status(), path).toBe(401)
})
