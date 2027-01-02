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
import { openFilters } from '../support/filters'

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const card = (page: Page, title: string) => page.getByRole('article').filter({ hasText: title })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a card shows its project, labels, priority, assignee, deadline and comments', async ({
    page,
  }) => {
    const session = await bodyOf<{ user: { id: string; name: string } }>(
      await page.request.get('/api/auth/get-session'),
    )
    const project = await createGroup(page, 'projects', 'Budowa')
    const labels = await Promise.all(
      ['A', 'B', 'C', 'D', 'E'].map((name) => createGroup(page, 'labels', `Etykieta ${name}`)),
    )
    const deadline = dayFromToday(10)
    const task = await createTask(page, {
      title: unique('Uzyskać pozwolenie'),
      status: 'in_progress',
      priority: 'high',
      assigneeId: session.user.id,
      deadline,
      projectId: project.id,
      labelIds: labels.map(({ id }) => id),
    })
    await page.request.post(`/api/tasks/${task.id}/comments`, { data: { body: 'Uwaga' } })

    await page.goto('/board')
    const shown = column(page, 'W toku').getByRole('article').filter({ hasText: task.title })

    await expect(shown).toContainText(project.name)
    await expect(shown).toContainText(shownDay(deadline))
    await expect(shown.getByRole('img', { name: 'Wysoki priorytet' })).toBeVisible()
    await expect(shown.getByRole('img', { name: `Przypisane: ${session.user.name}` })).toBeVisible()
    await expect(shown.getByLabel('Komentarze: 1')).toBeVisible()
    // Five labels show as three and a count of the other two.
    await expect(shown.getByText(labels[0]?.name ?? '')).toBeVisible()
    await expect(shown.getByText(labels[3]?.name ?? '')).toBeHidden()
    await expect(
      shown.getByRole('img', {
        name: `Pozostałe etykiety: ${labels[3]?.name}, ${labels[4]?.name}`,
      }),
    ).toHaveText('+2')
  })

  test('an overdue deadline is red, and an unassigned task says so', async ({ page }) => {
    const deadline = dayFromToday(-2)
    const task = await createTask(page, { title: unique('Wystawić śmieci'), deadline })

    await page.goto('/board')
    const shown = card(page, task.title)

    await expect(shown.getByText(shownDay(deadline))).toHaveCSS('color', 'rgb(181, 29, 23)')
    await expect(shown.getByRole('img', { name: 'Nieprzypisane' })).toBeVisible()
  })

  test('a deadline within a week is amber, and one further away is not', async ({ page }) => {
    const soon = await createTask(page, {
      title: unique('Odebrać paczkę'),
      deadline: dayFromToday(7),
    })
    const today = await createTask(page, {
      title: unique('Zapłacić czynsz'),
      deadline: dayFromToday(0),
    })
    const later = await createTask(page, {
      title: unique('Umówić dentystę'),
      deadline: dayFromToday(8),
    })
    const amber = 'rgb(154, 98, 0)'

    await page.goto('/board')

    for (const task of [soon, today])
      await expect(card(page, task.title).getByText(shownDay(task.deadline ?? ''))).toHaveCSS(
        'color',
        amber,
      )
    await expect(card(page, later.title).getByText(shownDay(later.deadline ?? ''))).not.toHaveCSS(
      'color',
      amber,
    )
  })

  test('a repeating task says how often it repeats', async ({ page }) => {
    const task = await createTask(page, {
      title: unique('Podlać kwiaty'),
      deadline: dayFromToday(3),
      repeat: { kind: 'weekly', weekdays: [2] },
    })
    const other = await createTask(page, {
      title: unique('Zapłacić za prąd'),
      deadline: dayFromToday(3),
      repeat: { kind: 'interval', unit: 'week', every: 2, anchor: dayFromToday(3) },
    })

    await page.goto('/board')

    await expect(card(page, task.title)).toContainText('We wtorki')
    await expect(card(page, other.title)).toContainText('Co 2 tygodnie')
  })

  test('subtasks show as progress, and as cards of their own when switched on', async ({
    page,
  }) => {
    const parent = await createTask(page, { title: unique('Pomalować przedpokój') })
    const subtask = await createTask(page, {
      parentId: parent.id,
      title: unique('Zagruntować ściany'),
      status: 'done',
    })
    await createTask(page, { parentId: parent.id, title: unique('Położyć farbę') })

    await page.goto('/board')

    await expect(card(page, parent.title).getByLabel('Ukończone podzadania: 1 z 2')).toHaveText(
      '1/2',
    )
    await expect(card(page, subtask.title)).toHaveCount(0)

    await openFilters(page)
    await page.getByLabel('Pokaż podzadania').click()
    await expect(page.getByLabel('Pokaż podzadania')).toBeChecked()

    await expect(
      column(page, 'Gotowe').getByRole('article').filter({ hasText: subtask.title }),
    ).toContainText(parent.title)
  })

  test('by priority, a higher priority comes first in its column', async ({ page }) => {
    const low = await createTask(page, {
      title: unique('Niski'),
      status: 'backlog',
      priority: 'low',
    })
    const high = await createTask(page, {
      title: unique('Wysoki'),
      status: 'backlog',
      priority: 'high',
    })

    await page.goto('/board')
    await expect(card(page, low.title)).toBeVisible()
    const titles = await column(page, 'Backlog')
      .getByRole('heading', { level: 3 })
      .allTextContents()

    expect(titles.indexOf(high.title)).toBeLessThan(titles.indexOf(low.title))
  })

  test('dragging a card to another column changes its status', async ({ page }) => {
    const task = await createTask(page, { title: unique('Zamówić okna') })

    await page.goto('/board')
    await card(page, task.title).dragTo(column(page, 'Zablokowane'))

    await expect(
      column(page, 'Zablokowane').getByRole('article').filter({ hasText: task.title }),
    ).toBeVisible()
    await expect.poll(async () => (await taskOf(page, task.id)).status).toBe('blocked')
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('the board opens on To do and jumps to any column', async ({ page }) => {
    await page.goto('/board')

    await expect(column(page, 'Do zrobienia')).toBeInViewport({ ratio: 0.9 })
    await expect(column(page, 'Gotowe')).not.toBeInViewport()

    await column(page, 'Do zrobienia')
      .getByRole('heading', { level: 2 })
      .getByRole('button')
      .click()
    const panel = page.getByRole('dialog', { name: 'Przejdź do kolumny' })
    await panel.getByRole('button', { name: /Gotowe/ }).click()

    await expect(column(page, 'Gotowe')).toBeInViewport({ ratio: 0.9 })
  })

  test('a card changes status through a panel of columns', async ({ page }) => {
    const task = await createTask(page, { title: unique('Naprawić zmywarkę') })

    await page.goto('/board')
    await card(page, task.title)
      .getByRole('button', { name: `Status: Do zrobienia. Zmień status zadania ${task.title}` })
      .click()
    const panel = page.getByRole('dialog', { name: `Zmień status zadania „${task.title}”` })

    await expect(panel.getByRole('button', { name: /Do zrobienia/ })).toBeDisabled()
    await expect(panel.getByRole('button', { name: /Do zrobienia/ })).toContainText('Obecny status')
    await panel.getByRole('button', { name: 'Zablokowane' }).click()

    await expect(
      column(page, 'Zablokowane').getByRole('article').filter({ hasText: task.title }),
    ).toBeAttached()
    await expect.poll(async () => (await taskOf(page, task.id)).status).toBe('blocked')
  })
})
