import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf, createTask } from '../../support/api'

type Comment = { id: number; authorId: string; body: string }

test('comments are listed oldest first, and only their author edits or deletes them', async ({
  page,
  browser,
}) => {
  await signIn(page)
  const task = await createTask(page)
  const first = await bodyOf<Comment>(
    await page.request.post(`/api/tasks/${task.id}/comments`, {
      data: { body: 'Czekamy na dostawę' },
    }),
    201,
  )

  const other = await browser.newPage()
  await signIn(other)
  const second = await bodyOf<Comment>(
    await other.request.post(`/api/tasks/${task.id}/comments`, {
      data: { body: 'Dostawa w piątek' },
    }),
    201,
  )

  const listed = await bodyOf<Comment[]>(await page.request.get(`/api/tasks/${task.id}/comments`))
  expect(listed.map(({ id }) => id)).toEqual([first.id, second.id])
  expect(
    (await bodyOf<{ commentCount: number }>(await page.request.get(`/api/tasks/${task.id}`)))
      .commentCount,
  ).toBe(2)

  const edit = await page.request.patch(`/api/tasks/${task.id}/comments/${second.id}`, {
    data: { body: 'Nie moje' },
  })
  expect(await bodyOf<{ code: string }>(edit, 403)).toEqual({ code: 'NOT_AUTHOR' })
  const remove = await page.request.delete(`/api/tasks/${task.id}/comments/${second.id}`)
  expect(remove.status()).toBe(403)

  const edited = await bodyOf<Comment>(
    await page.request.patch(`/api/tasks/${task.id}/comments/${first.id}`, {
      data: { body: 'Czekamy na dostawę od tygodnia' },
    }),
  )
  expect(edited.body).toBe('Czekamy na dostawę od tygodnia')
  await bodyOf(await other.request.delete(`/api/tasks/${task.id}/comments/${second.id}`), 204)

  await other.close()
})
