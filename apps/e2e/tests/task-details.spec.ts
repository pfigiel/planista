import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { createTask, dayFromToday, shownDay, taskOf, unique } from '../support/api'
import { choose } from '../support/choose'

const details = (page: Page, title: string) =>
  page.getByRole('dialog', { name: `Zadanie: ${title}` })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a card opens its task at an address of its own, which back closes', async ({ page }) => {
    const task = await createTask(page, { title: unique('Umyć okna') })

    await page.goto('/board')
    await page.getByRole('link', { name: task.title, exact: true }).click()

    await expect(details(page, task.title)).toBeVisible()
    // Over the screen, not laid out somewhere below the board.
    await expect(details(page, task.title)).toBeInViewport({ ratio: 1 })
    await expect(page).toHaveURL(new RegExp(`task=${task.id}`))

    await page.goBack()
    await expect(details(page, task.title)).toHaveCount(0)
    await expect(page.getByRole('link', { name: task.title, exact: true })).toBeVisible()
  })

  test('Escape closes the task, keeping a description still being typed', async ({ page }) => {
    const task = await createTask(page, { title: unique('Zamówić tort') })

    await page.goto(`/board?task=${task.id}`)
    await details(page, task.title).getByRole('textbox', { name: 'Opis' }).fill('Czekoladowy')
    await page.keyboard.press('Escape')

    await expect(details(page, task.title)).toHaveCount(0)
    await expect.poll(async () => (await taskOf(page, task.id)).description).toBe('Czekoladowy')
  })

  test('the board stays in place while an opening task loads', async ({ page }) => {
    const task = await createTask(page, { title: unique('Odkurzyć') })

    await page.goto('/board')
    const link = page.getByRole('link', { name: task.title, exact: true })
    await expect(link).toBeVisible()
    await page.route(new RegExp(`/api/tasks/${task.id}/(links|comments)$`), async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      await route.continue()
    })

    await link.click()
    await page.waitForTimeout(1500)
    // Checked once, mid-load: a retrying assertion would wait for the board to come back.
    expect(await link.isVisible()).toBe(true)

    await expect(details(page, task.title).getByRole('textbox', { name: 'Tytuł' })).toBeVisible()
  })

  test('the title is always editable: leaving it or Enter saves, Escape or emptying restores', async ({
    page,
  }) => {
    const task = await createTask(page, { title: unique('Kupić farbę') })
    const renamed = unique('Kupić białą farbę')
    const again = unique('Kupić szarą farbę')

    await page.goto(`/board?task=${task.id}`)
    const title = details(page, task.title).getByRole('textbox', { name: 'Tytuł' })
    await expect(details(page, task.title).getByRole('button', { name: /tytuł/ })).toHaveCount(0)

    await title.fill(renamed)
    await title.press('Enter')
    await expect.poll(async () => (await taskOf(page, task.id)).title).toBe(renamed)

    const window = details(page, renamed)
    const field = window.getByRole('textbox', { name: 'Tytuł' })
    await field.fill('Coś innego')
    await field.press('Escape')
    await expect(field).toHaveValue(renamed)
    await expect(field).not.toBeFocused()
    await expect(window).toBeVisible()

    await field.fill('  ')
    await field.press('Enter')
    await expect(field).toHaveValue(renamed)

    await field.fill(again)
    await window.getByRole('textbox', { name: 'Opis' }).click()
    await expect.poll(async () => (await taskOf(page, task.id)).title).toBe(again)
  })

  test('each field saves as it changes', async ({ page }) => {
    const task = await createTask(page, { title: unique('Zarezerwować stolik') })
    const deadline = dayFromToday(10)

    await page.goto(`/board?task=${task.id}`)
    const window = details(page, task.title)

    await window.getByRole('textbox', { name: 'Opis' }).fill('Na sobotę, dla czterech osób')
    await window.getByRole('textbox', { name: 'Opis' }).blur()
    await choose(page, window.getByRole('combobox', { name: 'Priorytet' }), 'Wysoki')
    await window.getByLabel('Termin').fill(deadline)

    await expect
      .poll(async () => {
        const { description, priority, deadline: saved } = await taskOf(page, task.id)

        return { description, priority, deadline: saved }
      })
      .toEqual({ description: 'Na sobotę, dla czterech osób', priority: 'high', deadline })
    await expect(window).toContainText(shownDay(deadline))

    await window.getByRole('button', { name: 'Usuń termin' }).click()
    await expect.poll(async () => (await taskOf(page, task.id)).deadline).toBeNull()
  })

  test('typing a new project or label name offers to create it', async ({ page }) => {
    const task = await createTask(page, { title: unique('Posadzić tulipany') })
    const project = unique('Ogród')
    const label = unique('Wiosna')

    await page.goto(`/board?task=${task.id}`)
    const window = details(page, task.title)

    await window.getByRole('combobox', { name: 'Projekt' }).fill(project)
    await page.getByRole('option', { name: `Utwórz „${project}”` }).click()
    await expect(window.getByRole('combobox', { name: 'Projekt' })).toHaveValue(project)

    await window.getByRole('combobox', { name: 'Etykiety' }).fill(label)
    await page.getByRole('option', { name: `Utwórz „${label}”` }).click()
    await expect(window.getByRole('button', { name: `Usuń etykietę ${label}` })).toBeVisible()

    await expect
      .poll(async () => {
        const saved = await taskOf(page, task.id)

        return [saved.projectId !== null, saved.labelIds.length]
      })
      .toEqual([true, 1])

    await window.getByRole('button', { name: `Usuń etykietę ${label}` }).click()
    await expect.poll(async () => (await taskOf(page, task.id)).labelIds).toEqual([])
  })

  test('a subtask is added with Enter or the button, and its details lead back to the parent', async ({
    page,
  }) => {
    const task = await createTask(page, { title: unique('Przygotować przyjęcie') })
    const subtask = unique('Kupić napoje')
    const another = unique('Zamówić tort')

    await page.goto(`/board?task=${task.id}`)
    const field = details(page, task.title).getByRole('textbox', { name: 'Dodaj podzadanie' })
    await field.fill(subtask)
    await field.press('Enter')
    await expect(field).toHaveValue('')
    await field.fill(another)
    await details(page, task.title).getByRole('button', { name: 'Dodaj', exact: true }).click()
    await expect(details(page, task.title).getByRole('link', { name: another })).toBeVisible()

    await details(page, task.title).getByRole('link', { name: subtask }).click()
    const window = page.getByRole('dialog', { name: `Podzadanie: ${subtask}` })

    await expect(window).toContainText('Projekt i etykiety pochodzą z zadania nadrzędnego.')
    await window.getByRole('link', { name: task.title }).click()
    await expect(details(page, task.title)).toBeVisible()
  })

  test('finishing a task with open subtasks asks first', async ({ page }) => {
    const task = await createTask(page, { title: unique('Spakować się') })
    await createTask(page, { title: unique('Spakować buty'), parentId: task.id })

    await page.goto(`/board?task=${task.id}`)
    const status = details(page, task.title).getByRole('combobox', { name: 'Status', exact: true })
    const question = page.getByRole('dialog', { name: 'Zakończyć zadanie?' })

    await choose(page, status, 'Gotowe')
    await expect(question).toContainText('1 podzadanie jest nadal otwarte i takie zostanie.')
    await question.getByRole('button', { name: 'Anuluj' }).click()
    expect((await taskOf(page, task.id)).status).toBe('todo')

    await choose(page, status, 'Gotowe')
    await question.getByRole('button', { name: 'Zakończ mimo to' }).click()
    await expect.poll(async () => (await taskOf(page, task.id)).status).toBe('done')
  })

  test('deleting a task asks first, and takes its subtasks with it', async ({ page }) => {
    const task = await createTask(page, { title: unique('Stare zadanie') })
    const subtask = await createTask(page, { title: unique('Stare podzadanie'), parentId: task.id })

    await page.goto(`/board?task=${task.id}`)
    await details(page, task.title).getByRole('button', { name: 'Usuń zadanie' }).click()
    const question = page.getByRole('dialog', { name: 'Usunąć zadanie?' })

    await expect(question).toContainText('Razem z nim zniknie jego podzadanie.')
    await question.getByRole('button', { name: 'Usuń' }).click()

    await expect(details(page, task.title)).toHaveCount(0)
    expect((await page.request.get(`/api/tasks/${task.id}`)).status()).toBe(404)
    expect((await page.request.get(`/api/tasks/${subtask.id}`)).status()).toBe(404)
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('a task opens as a page of its own, and Wróć goes back to the board', async ({ page }) => {
    await signIn(page)
    const task = await createTask(page, { title: unique('Podlać kwiaty') })

    await page.goto(`/board?task=${task.id}`)
    const view = page.getByRole('main', { name: `Zadanie: ${task.title}` })

    await expect(view).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Widoki' })).toHaveCount(0)

    await view.getByRole('button', { name: 'Wróć' }).click()
    await expect(view).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Widoki' })).toBeVisible()
  })
})
