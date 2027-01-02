import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createTask, unique } from '../support/api'

const details = (page: Page, title: string) =>
  page.getByRole('dialog', { name: `Zadanie: ${title}` })

test('a comment is added with its author, day and time, and the card counts it', async ({
  page,
}) => {
  const name = unique('Ola')
  await signIn(page, name)
  const task = await createTask(page, { title: unique('Zaplanować urlop') })

  await page.goto(`/board?task=${task.id}`)
  const window = details(page, task.title)

  await window.getByRole('textbox', { name: 'Nowy komentarz' }).fill('Może w lipcu?')
  await window.getByRole('button', { name: 'Dodaj komentarz' }).click()

  const comment = window.getByRole('article').filter({ hasText: 'Może w lipcu?' })
  await expect(comment).toContainText(name)
  await expect(comment).toContainText(/\d{2}:\d{2}/)
  await expect(window.getByRole('textbox', { name: 'Nowy komentarz' })).toHaveValue('')

  await window.getByRole('button', { name: 'Zamknij' }).click()
  await expect(
    page.getByRole('article').filter({ hasText: task.title }).getByLabel('Komentarze: 1'),
  ).toBeVisible()
})

test('comments read oldest first, and only their author edits or deletes them', async ({
  page,
  browser,
}) => {
  await signIn(page)
  const task = await createTask(page, { title: unique('Wybrać kolor') })
  const other = await browser.newPage()
  await signIn(other, unique('Basia'))

  await bodyOf(
    await other.request.post(`/api/tasks/${task.id}/comments`, { data: { body: 'Zielony' } }),
    201,
  )
  await bodyOf(
    await page.request.post(`/api/tasks/${task.id}/comments`, { data: { body: 'Niebieski' } }),
    201,
  )
  await other.close()

  await page.goto(`/board?task=${task.id}`)
  const window = details(page, task.title)
  const comments = window.getByRole('article')

  await expect(comments.locator('p')).toHaveText(['Zielony', 'Niebieski'])
  await expect(comments.first().getByRole('button', { name: 'Edytuj' })).toHaveCount(0)

  await comments.last().getByRole('button', { name: 'Edytuj' }).click()
  await window.getByRole('textbox', { name: 'Edytuj komentarz' }).fill('Granatowy')
  await window.getByRole('button', { name: 'Zapisz' }).click()
  await expect(comments.locator('p')).toHaveText(['Zielony', 'Granatowy'])

  await comments.last().getByRole('button', { name: 'Usuń' }).click()
  await page
    .getByRole('dialog', { name: 'Usunąć komentarz?' })
    .getByRole('button', { name: 'Usuń' })
    .click()
  await expect(comments.locator('p')).toHaveText(['Zielony'])
})
