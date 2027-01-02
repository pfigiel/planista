import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createGroup, createTask, unique } from '../support/api'
import { choose } from '../support/choose'
import { openFilters } from '../support/filters'

type Task = { id: number; title: string; parentId: number | null; projectId: number | null }

const taskNamed = async (page: Page, title: string) =>
  (await bodyOf<Task[]>(await page.request.get('/api/tasks'))).find((task) => task.title === title)

const newTask = (page: Page) => page.getByRole('dialog', { name: 'Nowe zadanie' })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a new task is saved only when created, with text still being typed', async ({ page }) => {
    const title = unique('Zrobić zakupy')
    const blocker = await createTask(page, { title: unique('Dostać wypłatę') })

    await page.goto('/board')
    await page.getByRole('link', { name: 'Nowe zadanie' }).click()
    const window = newTask(page)

    await expect(window).toBeInViewport({ ratio: 1 })

    await expect(window.getByRole('textbox', { name: 'Tytuł' })).toBeFocused()
    await window.getByRole('button', { name: 'Utwórz zadanie' }).click()
    await expect(window.getByRole('alert')).toHaveText('Wpisz tytuł.')

    await window.getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await choose(page, window.getByRole('combobox', { name: 'Priorytet' }), 'Wysoki')
    await window.getByRole('textbox', { name: 'Dodaj podzadanie' }).fill('Mleko')
    await window.getByRole('textbox', { name: 'Dodaj podzadanie' }).press('Enter')
    await window.getByRole('textbox', { name: 'Dodaj podzadanie' }).fill('Chleb')
    await window.getByRole('button', { name: 'Dodaj powiązanie' }).click()
    await window.getByRole('button', { name: 'Powiązane zadanie', exact: true }).click()
    await page.getByRole('textbox', { name: 'Szukaj zadania' }).fill(blocker.title)
    await page.getByRole('option', { name: new RegExp(blocker.title) }).click()
    await window.getByRole('textbox', { name: 'Nowy komentarz' }).fill('Lista na lodówce')
    expect(await taskNamed(page, title)).toBeUndefined()

    await window.getByRole('button', { name: 'Utwórz zadanie' }).click()
    await expect(window).toHaveCount(0)

    await expect.poll(() => taskNamed(page, title)).toMatchObject({ priority: 'high' })
    const task = await taskNamed(page, title)
    const all = await bodyOf<Task[]>(await page.request.get('/api/tasks'))

    expect(all.filter((other) => other.parentId === task?.id).map((other) => other.title)).toEqual(
      expect.arrayContaining(['Mleko', 'Chleb']),
    )
    expect(
      await bodyOf<{ body: string }[]>(await page.request.get(`/api/tasks/${task?.id}/comments`)),
    ).toMatchObject([{ body: 'Lista na lodówce' }])
    expect(
      await bodyOf<{ kind: string; taskId: number }[]>(
        await page.request.get(`/api/tasks/${task?.id}/links`),
      ),
    ).toMatchObject([{ kind: 'blocked_by', taskId: blocker.id }])
  })

  test('a new task starts from the filters in use', async ({ page }) => {
    const project = await createGroup(page, 'projects', 'Działka')
    const title = unique('Skosić trawę')

    await page.goto('/board')
    await openFilters(page)
    await choose(page, page.getByRole('combobox', { name: 'Projekt' }), project.name)
    await page.getByRole('link', { name: 'Nowe zadanie' }).click()

    await expect(newTask(page).getByRole('combobox', { name: 'Projekt' })).toHaveValue(project.name)
    await newTask(page).getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await newTask(page).getByRole('button', { name: 'Utwórz zadanie' }).click()

    await expect.poll(() => taskNamed(page, title)).toMatchObject({ projectId: project.id })
  })

  test('closing a new task throws it away without asking', async ({ page }) => {
    const title = unique('Niepotrzebne')

    await page.goto('/list')
    await page.getByRole('link', { name: 'Nowe zadanie' }).click()
    await newTask(page).getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await newTask(page).getByRole('button', { name: 'Anuluj' }).click()

    await expect(newTask(page)).toHaveCount(0)
    await expect(page).toHaveURL(/\/list$/)
    expect(await taskNamed(page, title)).toBeUndefined()
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('Dodaj opens a new task as a page, created from its button', async ({ page }) => {
    await signIn(page)
    const title = unique('Odebrać paczkę')

    await page.goto('/board')
    await page
      .getByRole('toolbar', { name: 'Działania' })
      .getByRole('button', { name: 'Dodaj' })
      .click()
    const view = page.getByRole('main', { name: 'Nowe zadanie' })

    await view.getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await view.getByRole('button', { name: 'Utwórz zadanie' }).click()

    await expect(view).toHaveCount(0)
    await expect.poll(() => taskNamed(page, title)).toBeDefined()
  })
})
