import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createGroup, createTask, taskOf, unique } from '../support/api'
import { choose } from '../support/choose'
import { openFilters } from '../support/filters'

type Group = { id: number; name: string }

const section = (page: Page, title: string) => page.getByRole('region', { name: title })
const row = (page: Page, title: string, name: string) =>
  section(page, title).getByRole('listitem').filter({ hasText: name })

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('projects are listed by name with how many main tasks use them', async ({ page }) => {
  const first = await createGroup(page, 'projects', 'Aaa remont')
  const second = await createGroup(page, 'projects', 'Aab remont')
  const task = await createTask(page, { projectId: first.id })
  await createTask(page, { projectId: first.id })
  await createTask(page, { parentId: task.id })

  await page.goto('/projects-and-labels')

  await expect(row(page, 'Projekty', first.name)).toContainText('2 zadania')
  await expect(row(page, 'Projekty', second.name)).toContainText('0 zadań')
  const names = await section(page, 'Projekty').getByRole('listitem').allTextContents()
  expect(names.findIndex((text) => text.includes(first.name))).toBeLessThan(
    names.findIndex((text) => text.includes(second.name)),
  )
})

test('renaming refuses a taken name and Escape keeps the old one', async ({ page }) => {
  const label = await createGroup(page, 'labels', 'Pilne')
  const other = await createGroup(page, 'labels', 'Ważne')
  const renamed = unique('Na dziś')

  await page.goto('/projects-and-labels')
  await row(page, 'Etykiety', label.name)
    .getByRole('button', { name: `Edytuj: ${label.name}` })
    .click()
  const field = section(page, 'Etykiety').getByRole('textbox', { name: 'Nazwa' })
  await expect(field).toBeFocused()

  await field.fill(other.name.toUpperCase())
  await field.press('Enter')
  await expect(section(page, 'Etykiety').getByRole('alert')).toHaveText(
    'Taka etykieta już istnieje.',
  )

  await field.press('Escape')
  await expect(row(page, 'Etykiety', label.name)).toBeVisible()

  await row(page, 'Etykiety', label.name)
    .getByRole('button', { name: `Edytuj: ${label.name}` })
    .click()
  await field.fill(renamed)
  await field.press('Enter')
  await expect(row(page, 'Etykiety', renamed)).toBeVisible()
  const labels = await bodyOf<Group[]>(await page.request.get('/api/labels'))
  expect(labels.find((saved) => saved.id === label.id)?.name).toBe(renamed)
})

test('deleting a label after confirming keeps its tasks and clears its filter', async ({
  page,
}) => {
  const label = await createGroup(page, 'labels', 'Sezonowe')
  const task = await createTask(page, { labelIds: [label.id] })

  await page.goto('/board')
  await openFilters(page)
  await choose(page, page.getByRole('combobox', { name: 'Etykieta' }), label.name)
  await page
    .getByRole('navigation', { name: 'Widoki' })
    .getByRole('link', { name: 'Projekty i etykiety' })
    .click()

  await row(page, 'Etykiety', label.name)
    .getByRole('button', { name: `Usuń: ${label.name}` })
    .click()
  const dialog = page.getByRole('dialog', { name: `Usunąć etykietę „${label.name}”?` })
  await expect(dialog).toBeInViewport({ ratio: 1 })
  await expect(dialog).toContainText('Zadania z tą etykietą (1) zostaną, ale bez niej.')
  await dialog.getByRole('button', { name: 'Usuń' }).click()

  await expect(row(page, 'Etykiety', label.name)).toHaveCount(0)
  expect((await taskOf(page, task.id)).labelIds).toEqual([])
  await page.getByRole('button', { name: 'Wróć' }).click()
  await expect(page.getByRole('combobox', { name: 'Etykieta' })).not.toHaveValue(label.name)
})
