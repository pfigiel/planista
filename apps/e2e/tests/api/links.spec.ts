import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, createTask } from '../../support/api'

type Link = { id: number; kind: string; taskId: number }
type ListedLink = Link & { task: { id: number; title: string; status: string } }

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('a link reads from each side: one task blocks, the other is blocked by it', async ({
  page,
}) => {
  const blocker = await createTask(page, { title: 'Wylać fundamenty' })
  const blocked = await createTask(page, { title: 'Postawić ściany' })

  const link = await bodyOf<Link>(
    await page.request.post(`/api/tasks/${blocked.id}/links`, {
      data: { kind: 'blocked_by', taskId: blocker.id },
    }),
    201,
  )
  expect(link).toMatchObject({ kind: 'blocked_by', taskId: blocker.id })

  const fromBlocker = await bodyOf<ListedLink[]>(
    await page.request.get(`/api/tasks/${blocker.id}/links`),
  )
  expect(fromBlocker).toEqual([
    {
      id: link.id,
      kind: 'blocks',
      taskId: blocked.id,
      task: { id: blocked.id, title: 'Postawić ściany', status: 'todo' },
    },
  ])
})

test('a link that would close a loop is refused, even through other tasks', async ({ page }) => {
  const a = await createTask(page)
  const b = await createTask(page)
  const c = await createTask(page)

  await bodyOf(
    await page.request.post(`/api/tasks/${a.id}/links`, { data: { kind: 'blocks', taskId: b.id } }),
    201,
  )
  await bodyOf(
    await page.request.post(`/api/tasks/${b.id}/links`, { data: { kind: 'blocks', taskId: c.id } }),
    201,
  )

  const loop = await page.request.post(`/api/tasks/${c.id}/links`, {
    data: { kind: 'blocks', taskId: a.id },
  })
  expect(await bodyOf<{ code: string }>(loop, 409)).toEqual({ code: 'LOOP' })

  const related = await page.request.post(`/api/tasks/${c.id}/links`, {
    data: { kind: 'relates', taskId: a.id },
  })
  expect(related.status()).toBe(201)
})

test('changing a link is checked for loops as well', async ({ page }) => {
  const a = await createTask(page)
  const b = await createTask(page)
  const c = await createTask(page)

  await page.request.post(`/api/tasks/${a.id}/links`, { data: { kind: 'blocks', taskId: b.id } })
  const relates = await bodyOf<Link>(
    await page.request.post(`/api/tasks/${b.id}/links`, {
      data: { kind: 'relates', taskId: c.id },
    }),
    201,
  )
  await page.request.post(`/api/tasks/${c.id}/links`, { data: { kind: 'blocks', taskId: a.id } })

  const change = await page.request.patch(`/api/tasks/${b.id}/links/${relates.id}`, {
    data: { kind: 'blocks' },
  })
  expect(await bodyOf<{ code: string }>(change, 409)).toEqual({ code: 'LOOP' })

  const flipped = await bodyOf<Link>(
    await page.request.patch(`/api/tasks/${b.id}/links/${relates.id}`, {
      data: { kind: 'blocked_by' },
    }),
  )
  expect(flipped.kind).toBe('blocked_by')
})

test('a task cannot link to itself, its parent, its subtasks, or a task it is linked to already', async ({
  page,
}) => {
  const task = await createTask(page)
  const subtask = await createTask(page, { parentId: task.id })
  const other = await createTask(page)

  const cases = [
    [task.id, task.id, 'SAME_TASK'],
    [task.id, subtask.id, 'PARENT_AND_SUBTASK'],
    [subtask.id, task.id, 'PARENT_AND_SUBTASK'],
  ] as const

  for (const [from, to, code] of cases) {
    const response = await page.request.post(`/api/tasks/${from}/links`, {
      data: { kind: 'relates', taskId: to },
    })
    expect(await bodyOf<{ code: string }>(response, 409)).toEqual({ code })
  }

  await page.request.post(`/api/tasks/${task.id}/links`, {
    data: { kind: 'relates', taskId: other.id },
  })
  const twice = await page.request.post(`/api/tasks/${other.id}/links`, {
    data: { kind: 'blocks', taskId: task.id },
  })
  expect(await bodyOf<{ code: string }>(twice, 409)).toEqual({ code: 'ALREADY_LINKED' })
})

test('removing a link removes it from both tasks', async ({ page }) => {
  const a = await createTask(page)
  const b = await createTask(page)
  const link = await bodyOf<Link>(
    await page.request.post(`/api/tasks/${a.id}/links`, {
      data: { kind: 'relates', taskId: b.id },
    }),
    201,
  )

  await bodyOf(await page.request.delete(`/api/tasks/${b.id}/links/${link.id}`), 204)

  expect(await bodyOf<Link[]>(await page.request.get(`/api/tasks/${a.id}/links`))).toEqual([])
  expect(await bodyOf<Link[]>(await page.request.get(`/api/tasks/${b.id}/links`))).toEqual([])
})
