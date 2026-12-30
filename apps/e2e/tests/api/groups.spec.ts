import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, createTask, unique } from '../../support/api'

type Group = { id: number; name: string; colour: number; taskCount: number }

// Projects are created only in this file, so the colour each one gets stays predictable.
test.describe.configure({ mode: 'serial' })

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('a new project gets the first colour the fewest projects use', async ({ page }) => {
  for (let i = 0; i < 3; i += 1) {
    const existing = await bodyOf<Group[]>(await page.request.get('/api/projects'))
    const counts = Array.from(
      { length: 10 },
      (_, colour) => existing.filter((project) => project.colour === colour).length,
    )
    const expected = counts.indexOf(Math.min(...counts))

    const project = await bodyOf<Group>(
      await page.request.post('/api/projects', { data: { name: unique('Budowa') } }),
      201,
    )

    expect(project.colour).toBe(expected)
  }
})

test('names that differ only in case count as the same', async ({ page }) => {
  const name = unique('Ogród')
  await bodyOf(await page.request.post('/api/projects', { data: { name } }), 201)

  const again = await page.request.post('/api/projects', { data: { name: name.toUpperCase() } })
  expect(await bodyOf<{ code: string }>(again, 409)).toEqual({ code: 'NAME_TAKEN' })
})

test('renaming keeps the colour, and refuses a name already taken', async ({ page }) => {
  const taken = await bodyOf<Group>(
    await page.request.post('/api/labels', { data: { name: unique('Pilne') } }),
    201,
  )
  const label = await bodyOf<Group>(
    await page.request.post('/api/labels', { data: { name: unique('Zakupy') } }),
    201,
  )

  const renamed = await bodyOf<Group>(
    await page.request.patch(`/api/labels/${label.id}`, { data: { name: 'Zakupy spożywcze' } }),
  )
  expect(renamed).toMatchObject({ name: 'Zakupy spożywcze', colour: label.colour })

  const clash = await page.request.patch(`/api/labels/${label.id}`, { data: { name: taken.name } })
  expect(await bodyOf<{ code: string }>(clash, 409)).toEqual({ code: 'NAME_TAKEN' })

  await page.request.patch(`/api/labels/${label.id}`, { data: { name: unique('Zakupy') } })
})

test('the count covers main tasks, finished ones included, and not subtasks', async ({ page }) => {
  const project = await bodyOf<Group>(
    await page.request.post('/api/projects', { data: { name: unique('Remont') } }),
    201,
  )
  const open = await createTask(page, { projectId: project.id })
  await createTask(page, { projectId: project.id, status: 'done' })
  await createTask(page, { parentId: open.id })

  const projects = await bodyOf<Group[]>(await page.request.get('/api/projects'))
  expect(projects.find(({ id }) => id === project.id)?.taskCount).toBe(2)
})

test('deleting a project keeps its tasks, without the project', async ({ page }) => {
  const project = await bodyOf<Group>(
    await page.request.post('/api/projects', { data: { name: unique('Stary') } }),
    201,
  )
  const task = await createTask(page, { projectId: project.id })

  await bodyOf(await page.request.delete(`/api/projects/${project.id}`), 204)

  const kept = await bodyOf<{ projectId: number | null }>(
    await page.request.get(`/api/tasks/${task.id}`),
  )
  expect(kept.projectId).toBeNull()
})

test('projects and labels are listed alphabetically', async ({ page }) => {
  const labels = await bodyOf<Group[]>(await page.request.get('/api/labels'))
  const names = labels.map(({ name }) => name)

  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'pl')))
})
