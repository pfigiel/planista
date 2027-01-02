import { expect, test, type Page } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, createTask, unique } from '../support/api'

const details = (page: Page, title: string) =>
  page.getByRole('dialog', { name: `Zadanie: ${title}` })

/** Adds a link from the open task's details, choosing the kind and finding the task by title. */
const addLink = async (
  page: Page,
  window: ReturnType<typeof details>,
  kind: string,
  title: string,
) => {
  await window.getByRole('button', { name: 'Dodaj powiązanie' }).click()
  await window.getByRole('combobox', { name: 'Rodzaj powiązania' }).last().click()
  await page.getByRole('option', { name: kind, exact: true }).click()
  await window.getByRole('button', { name: 'Powiązane zadanie', exact: true }).click()
  await page.getByRole('textbox', { name: 'Szukaj zadania' }).fill(title)
  await page.getByRole('option', { name: new RegExp(title) }).click()
}

test.beforeEach(async ({ page }) => {
  await signIn(page)
})

test('a link reads from both tasks, one blocking and the other blocked', async ({ page }) => {
  const blocked = await createTask(page, { title: unique('Pomalować ściany') })
  const blocker = await createTask(page, { title: unique('Kupić farbę') })

  await page.goto(`/board?task=${blocked.id}`)
  await addLink(page, details(page, blocked.title), 'Zablokowane przez', blocker.title)
  await expect(
    details(page, blocked.title).getByRole('button', {
      name: `Powiązane zadanie: ${blocker.title}`,
    }),
  ).toBeVisible()

  await page.goto(`/board?task=${blocker.id}`)
  const other = details(page, blocker.title)

  await expect(other.getByRole('combobox', { name: 'Rodzaj powiązania' })).toHaveValue('Blokuje')
  await expect(
    other.getByRole('button', { name: `Powiązane zadanie: ${blocked.title}` }),
  ).toBeVisible()
})

test('the search leaves out the task itself, its subtasks and tasks already linked', async ({
  page,
}) => {
  const name = unique('Remont')
  const task = await createTask(page, { title: `${name} kuchni` })
  await createTask(page, { title: `${name} – podzadanie`, parentId: task.id })
  const linked = await createTask(page, { title: `${name} łazienki` })
  const free = await createTask(page, { title: `${name} salonu` })
  await page.request.post(`/api/tasks/${task.id}/links`, {
    data: { kind: 'relates', taskId: linked.id },
  })

  await page.goto(`/board?task=${task.id}`)
  const window = details(page, task.title)

  await window.getByRole('button', { name: 'Dodaj powiązanie' }).click()
  await window.getByRole('button', { name: 'Powiązane zadanie', exact: true }).click()
  await page.getByRole('textbox', { name: 'Szukaj zadania' }).fill(name)

  await expect(page.getByRole('option')).toHaveText([new RegExp(free.title)])

  await page.getByRole('textbox', { name: 'Szukaj zadania' }).fill(unique('Nic takiego'))
  await expect(page.getByText('Nie ma takiego zadania.')).toBeVisible()
})

test('a link that would make tasks block each other is refused under its row', async ({ page }) => {
  const first = await createTask(page, { title: unique('Pierwsze') })
  const second = await createTask(page, { title: unique('Drugie') })
  await bodyOf(
    await page.request.post(`/api/tasks/${first.id}/links`, {
      data: { kind: 'blocks', taskId: second.id },
    }),
    201,
  )
  const third = await createTask(page, { title: unique('Trzecie') })
  await bodyOf(
    await page.request.post(`/api/tasks/${second.id}/links`, {
      data: { kind: 'blocks', taskId: third.id },
    }),
    201,
  )

  await page.goto(`/board?task=${first.id}`)
  await addLink(page, details(page, first.title), 'Zablokowane przez', third.title)

  await expect(details(page, first.title).getByRole('alert')).toHaveText(
    'Tak się nie da, bo zadania blokowałyby się nawzajem.',
  )
})

test('changing and removing a link changes it for both tasks', async ({ page }) => {
  const task = await createTask(page, { title: unique('Zamówić meble') })
  const other = await createTask(page, { title: unique('Zmierzyć pokój') })
  await page.request.post(`/api/tasks/${task.id}/links`, {
    data: { kind: 'relates', taskId: other.id },
  })

  await page.goto(`/board?task=${task.id}`)
  const window = details(page, task.title)

  await window.getByRole('combobox', { name: 'Rodzaj powiązania' }).click()
  await page.getByRole('option', { name: 'Blokuje', exact: true }).click()
  await expect
    .poll(async () =>
      (
        await bodyOf<{ kind: string }[]>(await page.request.get(`/api/tasks/${other.id}/links`))
      ).map(({ kind }) => kind),
    )
    .toEqual(['blocked_by'])

  await window.getByRole('button', { name: `Usuń powiązanie z zadaniem ${other.title}` }).click()
  await expect
    .poll(async () => bodyOf<unknown[]>(await page.request.get(`/api/tasks/${other.id}/links`)))
    .toEqual([])
})
