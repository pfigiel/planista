import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import {
  bodyOf,
  createGroup,
  createTask,
  dayFromToday,
  shownDay,
  taskOf,
  unique,
} from '../support/api'
import { choose } from '../support/choose'
import { openFilters } from '../support/filters'

const table = (page: Page) => page.getByRole('table', { name: 'Lista zadań' })
const row = (page: Page, title: string) => table(page).getByRole('row').filter({ hasText: title })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a row shows the task, its labels, status, priority, deadline and person', async ({
    page,
  }) => {
    const project = await createGroup(page, 'projects', 'Dom')
    const label = await createGroup(page, 'labels', 'Pilne')
    const deadline = dayFromToday(4)
    const task = await createTask(page, {
      title: unique('Odnowić ubezpieczenie'),
      priority: 'high',
      deadline,
      projectId: project.id,
      labelIds: [label.id],
    })

    await page.goto('/list')
    const shown = row(page, task.title)

    await expect(shown).toContainText(project.name)
    await expect(shown).toContainText(label.name)
    await expect(shown).toContainText(shownDay(deadline))
    await expect(shown.getByRole('img', { name: 'Wysoki priorytet' })).toBeVisible()
    await expect(shown.getByRole('img', { name: 'Nieprzypisane' })).toBeVisible()
    await expect(
      shown.getByRole('combobox', {
        name: `Status: Do zrobienia. Zmień status zadania ${task.title}`,
      }),
    ).toHaveValue('Do zrobienia')
  })

  test('subtasks sit under their parent, which turns grey when only a subtask matches', async ({
    page,
  }) => {
    // A name of its own, so the person filter offers exactly one match.
    const name = unique('Basia')
    await signIn(page, name)
    const session = await bodyOf<{ user: { id: string } }>(
      await page.request.get('/api/auth/get-session'),
    )
    const parent = await createTask(page, { title: unique('Wybrać instalatora') })
    const subtask = await createTask(page, {
      parentId: parent.id,
      title: unique('Poprosić o wycenę'),
      assigneeId: session.user.id,
    })

    await page.goto('/list')
    await expect(row(page, subtask.title)).toHaveCount(0)

    await openFilters(page)
    await page.getByLabel('Pokaż podzadania').click()

    await expect(page.getByLabel('Pokaż podzadania')).toBeChecked()
    const titles = await table(page).getByRole('row').allTextContents()
    const parentAt = titles.findIndex((text) => text.includes(parent.title))

    expect(titles[parentAt + 1]).toContain(subtask.title)

    await choose(page, page.getByRole('combobox', { name: 'Osoba' }), name)
    await expect(row(page, parent.title).getByText(parent.title, { exact: true })).toHaveCSS(
      'color',
      'rgb(72, 96, 108)',
    )
  })

  test('finishing a row whose subtasks are open asks first', async ({ page }) => {
    const task = await createTask(page, { title: unique('Przeprowadzka') })
    await createTask(page, { title: unique('Zamówić kartony'), parentId: task.id })

    await page.goto('/list')
    await choose(page, row(page, task.title).first().getByRole('combobox'), 'Gotowe')
    const question = page.getByRole('dialog', { name: 'Zakończyć zadanie?' })

    await expect(question).toBeVisible()
    await question.getByRole('button', { name: 'Anuluj' }).click()
    await expect(question).toHaveCount(0)
    expect((await taskOf(page, task.id)).status).toBe('todo')
  })

  test('the filters stay set when switching between the board and the list', async ({ page }) => {
    const project = await createGroup(page, 'projects', 'Wspólny')
    const inside = await createTask(page, { title: unique('W projekcie'), projectId: project.id })
    const outside = await createTask(page, { title: unique('Poza nim') })

    await page.goto('/board')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Projekt' }), project.name)
    await page
      .getByRole('navigation', { name: 'Widoki' })
      .getByRole('link', { name: 'Lista' })
      .click()

    await expect(row(page, inside.title)).toBeVisible()
    await expect(row(page, outside.title)).toHaveCount(0)
    await expect(page.getByRole('combobox', { name: 'Projekt' })).toHaveValue(project.name)
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('a row changes status through the panel, and shows a repeat as an icon', async ({
    page,
  }) => {
    await signIn(page)
    const task = await createTask(page, {
      title: unique('Wystawić śmieci'),
      deadline: dayFromToday(1),
      repeat: { kind: 'daily' },
    })

    await page.goto('/list')
    const shown = page.getByRole('article').filter({ hasText: task.title })

    await expect(shown.getByRole('img', { name: 'Codziennie' })).toBeAttached()
    await shown
      .getByRole('button', { name: `Status: Do zrobienia. Zmień status zadania ${task.title}` })
      .click()
    await page
      .getByRole('dialog', { name: `Zmień status zadania „${task.title}”` })
      .getByRole('button', { name: 'W toku' })
      .click()

    await expect(shown.getByRole('button', { name: /^Status: W toku/ })).toBeAttached()
    await expect.poll(async () => (await taskOf(page, task.id)).status).toBe('in_progress')
  })
})
