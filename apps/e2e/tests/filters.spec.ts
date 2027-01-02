import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createGroup, createTask, dayFromToday, unique } from '../support/api'
import { choose } from '../support/choose'
import { openFilters } from '../support/filters'

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const card = (page: Page, title: string) => page.getByRole('article').filter({ hasText: title })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a project filter narrows the board and its counts, until cleared', async ({ page }) => {
    const project = await createGroup(page, 'projects', 'Remont')
    const inside = await createTask(page, {
      title: unique('W projekcie'),
      projectId: project.id,
      status: 'in_progress',
    })
    await createTask(page, {
      title: unique('Drugie w projekcie'),
      projectId: project.id,
      status: 'in_progress',
    })
    const outside = await createTask(page, {
      title: unique('Poza projektem'),
      status: 'in_progress',
    })

    await page.goto('/board')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Projekt' }), project.name)

    await expect(card(page, inside.title)).toBeVisible()
    await expect(card(page, outside.title)).toHaveCount(0)
    await expect(column(page, 'W toku').getByRole('heading', { level: 2 })).toHaveText('W toku')
    await expect(column(page, 'W toku')).toContainText('W toku2')

    await page.getByRole('button', { name: 'Wyczyść filtry' }).click()

    await expect(card(page, outside.title)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Wyczyść filtry' })).toBeHidden()
  })

  test('a closed panel still shows each filter in effect, cleared on its own', async ({ page }) => {
    const project = await createGroup(page, 'projects', 'Balkon')
    const inside = await createTask(page, {
      title: unique('Posadzić zioła'),
      projectId: project.id,
    })
    const outside = await createTask(page, { title: unique('Wynieść karton') })

    await page.goto('/board')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Projekt' }), project.name)
    await choose(page, page.getByRole('combobox', { name: 'Osoba' }), 'Nieprzypisane')
    await page.getByRole('button', { name: 'Filtry i sortowanie' }).click()

    await expect(page.getByRole('combobox', { name: 'Projekt' })).toBeHidden()
    await expect(page.getByText(`Projekt: ${project.name}`)).toBeVisible()
    await expect(page.getByText('Osoba: Nieprzypisane')).toBeVisible()
    await expect(card(page, outside.title)).toHaveCount(0)

    await page.getByRole('button', { name: 'Wyczyść filtr: Projekt' }).click()

    await expect(page.getByText(`Projekt: ${project.name}`)).toHaveCount(0)
    await expect(page.getByText('Osoba: Nieprzypisane')).toBeVisible()
    await expect(card(page, inside.title)).toBeVisible()
    await expect(card(page, outside.title)).toBeVisible()
  })

  test('a label filter takes subtasks by their parent, and puts that label first', async ({
    page,
  }) => {
    const labels = await Promise.all(
      ['A', 'B', 'C', 'D', 'E'].map((name) => createGroup(page, 'labels', `Filtr ${name}`)),
    )
    const last = labels[4]
    const parent = await createTask(page, {
      title: unique('Z etykietami'),
      labelIds: labels.map(({ id }) => id),
    })
    const subtask = await createTask(page, { parentId: parent.id, title: unique('Podzadanie') })
    const other = await createTask(page, { title: unique('Bez etykiet') })

    await page.goto('/board')
    await openFilters(page)
    await page.getByLabel('Pokaż podzadania').click()
    await expect(page.getByLabel('Pokaż podzadania')).toBeChecked()
    await choose(page, page.getByRole('combobox', { name: 'Etykieta' }), last?.name ?? '')

    await expect(card(page, subtask.title)).toBeVisible()
    await expect(card(page, other.title)).toHaveCount(0)
    await expect(card(page, parent.title).getByText(last?.name ?? '')).toBeVisible()
  })

  test('the person filter can show only unassigned tasks', async ({ page }) => {
    const session = await bodyOf<{ user: { id: string } }>(
      await page.request.get('/api/auth/get-session'),
    )
    const mine = await createTask(page, { title: unique('Moje'), assigneeId: session.user.id })
    const nobodys = await createTask(page, { title: unique('Niczyje') })

    await page.goto('/board')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Osoba' }), 'Nieprzypisane')

    await expect(card(page, nobodys.title)).toBeVisible()
    await expect(card(page, mine.title)).toHaveCount(0)
  })

  test('sorting by deadline is saved for the person', async ({ page }) => {
    const later = await createTask(page, {
      title: unique('Później, pilne'),
      status: 'backlog',
      priority: 'high',
      deadline: dayFromToday(20),
    })
    const sooner = await createTask(page, {
      title: unique('Wcześniej, zwykłe'),
      status: 'backlog',
      priority: 'low',
      deadline: dayFromToday(5),
    })
    const order = async () => {
      await expect(card(page, later.title)).toBeVisible()
      const titles = await column(page, 'Backlog')
        .getByRole('heading', { level: 3 })
        .allTextContents()

      return titles.indexOf(sooner.title) < titles.indexOf(later.title) ? 'deadline' : 'priority'
    }

    await page.goto('/board')
    expect(await order()).toBe('priority')

    await openFilters(page)
    await page.getByRole('radiogroup', { name: 'Sortowanie' }).getByText('Termin').click()
    await expect.poll(order).toBe('deadline')

    await page.reload()
    await openFilters(page)
    await expect(page.getByRole('radio', { name: 'Termin' })).toBeChecked()
    expect(await order()).toBe('deadline')
  })

  test('the filters and subtasks are saved for the person, and survive a reload', async ({
    page,
  }) => {
    const project = await createGroup(page, 'projects', 'Ogród')
    const inside = await createTask(page, { title: unique('Skosić trawę'), projectId: project.id })
    const outside = await createTask(page, { title: unique('Umyć okna') })

    await page.goto('/list')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Projekt', exact: true }), project.name)
    await page.getByRole('checkbox', { name: 'Pokaż podzadania' }).click()
    await expect(page.getByRole('checkbox', { name: 'Pokaż podzadania' })).toBeChecked()
    await expect(page.getByRole('link', { name: outside.title })).toHaveCount(0)

    await page.reload()
    await openFilters(page)

    await expect(page.getByRole('combobox', { name: 'Projekt', exact: true })).toHaveValue(
      project.name,
    )
    await expect(page.getByRole('checkbox', { name: 'Pokaż podzadania' })).toBeChecked()
    await expect(page.getByRole('link', { name: inside.title })).toBeVisible()
    await expect(page.getByRole('link', { name: outside.title })).toHaveCount(0)
  })

  test("deleting a project takes it out of everyone's saved filter", async ({ page }) => {
    const project = await createGroup(page, 'projects', 'Strych')
    await page.request.patch('/api/people/me', { data: { filterProjectId: project.id } })

    await page.request.delete(`/api/projects/${project.id}`)

    const session = await bodyOf<{ user: { filterProjectId: number | null } }>(
      await page.request.get('/api/auth/get-session'),
    )
    expect(session.user.filterProjectId).toBeNull()
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('the filters sit in a panel, and the bar counts them', async ({ page }) => {
    await signIn(page)
    const project = await createGroup(page, 'projects', 'Ogród')
    const inside = await createTask(page, {
      title: unique('Przyciąć żywopłot'),
      projectId: project.id,
    })
    const outside = await createTask(page, { title: unique('Umyć okna') })
    const bar = page.getByRole('contentinfo')

    await page.goto('/board')
    await bar.getByRole('button', { name: 'Filtry' }).click()
    const panel = page.getByRole('dialog', { name: 'Filtry i sortowanie' })
    await panel.getByRole('combobox', { name: 'Projekt' }).selectOption({ label: project.name })
    await panel.getByRole('button', { name: 'Pokaż zadania' }).click()

    await expect(panel).toBeHidden()
    await expect(bar.getByRole('button', { name: 'Filtry (1)' })).toBeVisible()
    await expect(card(page, inside.title)).toBeAttached()
    await expect(card(page, outside.title)).toHaveCount(0)
  })
})
