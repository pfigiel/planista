import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, unique } from '../support/api'
import { choose } from '../support/choose'

const createTodo = async (page: Page, data: Record<string, unknown>) =>
  bodyOf<{ id: number; title: string }>(await page.request.post('/api/todos', { data }), 201)

const list = (page: Page) => page.getByRole('list', { name: 'Codzienne' })
const doneList = (page: Page) => page.getByRole('list', { name: 'Zrobione dziś' })
const row = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title })

test.describe('on a wide screen', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page)
  })

  test('a to-do added in its window moves to the done group when ticked, even after a reload', async ({
    page,
  }) => {
    const title = unique('Witaminy')

    await page.goto('/board')
    await page.getByRole('navigation').getByRole('link', { name: 'Codzienne' }).first().click()
    await expect(page).toHaveURL('/todo')
    await expect(page.getByRole('link', { name: 'Nowe zadanie' })).toHaveCount(0)
    await expect(page.getByText('Nie ma jeszcze codziennych zadań.')).toBeVisible()

    await page.getByRole('button', { name: 'Nowe zadanie' }).click()
    const window = page.getByRole('dialog', { name: 'Nowe codzienne zadanie' })
    await expect(window.getByRole('button', { name: 'Usuń' })).toHaveCount(0)
    await window.getByRole('button', { name: 'Zapisz' }).click()
    await expect(window).toContainText('Tytuł nie może być pusty.')
    await window.getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await window.getByRole('textbox', { name: 'Opis' }).fill('Po śniadaniu')
    await window.getByRole('button', { name: 'Zapisz' }).click()
    await expect(window).toBeHidden()
    await expect(row(page, title)).toContainText('Po śniadaniu')

    await page.getByRole('button', { name: 'Nowe zadanie' }).click()
    await expect(window.getByRole('textbox', { name: 'Tytuł' })).toHaveValue('')
    await expect(window.getByRole('textbox', { name: 'Tytuł' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(window).toBeHidden()
    const done = row(page, title).getByRole('checkbox', { name: `Zrobione dziś: ${title}` })
    await done.click()
    await expect(done).toBeChecked()
    await expect(doneList(page).getByRole('listitem').filter({ hasText: title })).toBeVisible()
    await expect(page.getByText('Wszystko na dziś zrobione.')).toBeVisible()

    await page.reload()
    await expect(done).toBeChecked()

    await done.click()
    await expect(done).not.toBeChecked()
    await expect(list(page).getByRole('listitem').filter({ hasText: title })).toBeVisible()
    await expect(doneList(page)).toHaveCount(0)
    await page.goto('/list')
    await expect(page.getByText(title)).toHaveCount(0)
  })

  test('to-dos go highest priority first, and their window edits or deletes them', async ({
    page,
  }) => {
    const low = await createTodo(page, { title: unique('Rozciąganie'), priority: 'low' })
    const high = await createTodo(page, { title: unique('Leki'), priority: 'high' })

    await page.goto('/todo')
    await expect(list(page).getByRole('listitem').first()).toContainText(high.title)

    await row(page, low.title)
      .getByRole('button', { name: `Otwórz: ${low.title}` })
      .click()
    const window = page.getByRole('dialog', { name: 'Codzienne zadanie' })
    const renamed = unique('Joga')
    await window.getByRole('textbox', { name: 'Tytuł' }).fill(renamed)
    await window.getByRole('textbox', { name: 'Opis' }).fill('Dziesięć minut rano')
    await choose(page, window.getByRole('combobox', { name: 'Priorytet' }), 'Wysoki')
    await window.getByRole('button', { name: 'Zapisz' }).click()

    await expect(window).toBeHidden()
    await expect(row(page, renamed)).toContainText('Dziesięć minut rano')
    await expect(row(page, renamed).getByRole('img', { name: 'Wysoki priorytet' })).toBeVisible()

    await row(page, renamed)
      .getByRole('button', { name: `Otwórz: ${renamed}` })
      .click()
    await window.getByRole('button', { name: 'Usuń' }).click()
    await page
      .getByRole('dialog', { name: `Usunąć „${renamed}”?` })
      .getByRole('button', { name: 'Usuń' })
      .click()

    await expect(row(page, renamed)).toHaveCount(0)
    await expect(row(page, high.title)).toBeVisible()
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('the to-dos are added from the bar, which has no filters, and edited in a panel', async ({
    page,
  }) => {
    await signIn(page)
    const todo = await createTodo(page, { title: unique('Spacer') })
    const bar = page.getByRole('toolbar', { name: 'Działania' })

    await page.goto('/todo')
    await expect(bar.getByRole('button', { name: 'Filtry' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Nowe zadanie' })).toHaveCount(0)

    const title = unique('Rozciąganie')
    await bar.getByRole('button', { name: 'Dodaj' }).click()
    const newTodo = page.getByRole('dialog', { name: 'Nowe codzienne zadanie' })
    await newTodo.getByRole('textbox', { name: 'Tytuł' }).fill(title)
    await newTodo.getByRole('button', { name: 'Zapisz' }).click()
    await expect(row(page, title)).toBeVisible()

    await row(page, todo.title)
      .getByRole('button', { name: `Otwórz: ${todo.title}` })
      .click()
    const panel = page.getByRole('dialog', { name: 'Codzienne zadanie' })
    await panel.getByRole('combobox', { name: 'Priorytet' }).selectOption({ label: 'Niski' })
    await panel.getByRole('button', { name: 'Zapisz' }).click()

    await expect(row(page, todo.title).getByRole('img', { name: 'Niski priorytet' })).toBeVisible()
  })
})
