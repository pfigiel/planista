import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf } from '../../support/api'

type Person = { id: string; name: string; avatarColour: number; boardSort?: string }

test('everyone is listed, and each person sets their own avatar colour and sort', async ({
  page,
}) => {
  const email = await signIn(page)
  const session = await bodyOf<{ user: Person & { email: string } }>(
    await page.request.get('/api/auth/get-session'),
  )

  expect(session.user).toMatchObject({ email, avatarColour: 0, boardSort: 'priority' })

  const people = await bodyOf<Person[]>(await page.request.get('/api/people'))
  expect(people.map(({ id }) => id)).toContain(session.user.id)

  const me = await bodyOf<Person>(
    await page.request.patch('/api/people/me', {
      data: { avatarColour: 7, boardSort: 'deadline' },
    }),
  )
  expect(me).toMatchObject({ id: session.user.id, avatarColour: 7, boardSort: 'deadline' })

  const refreshed = await bodyOf<{ user: Person }>(await page.request.get('/api/auth/get-session'))
  expect(refreshed.user).toMatchObject({ avatarColour: 7, boardSort: 'deadline' })
})

test('an avatar colour outside the ten is refused', async ({ page }) => {
  await signIn(page)

  const response = await page.request.patch('/api/people/me', { data: { avatarColour: 10 } })
  expect(response.status()).toBe(400)
})

test('the Done setting is shared: a change by one person applies to everyone', async ({
  page,
  browser,
}) => {
  await signIn(page)
  const other = await browser.newPage()
  await signIn(other)

  await bodyOf(await page.request.patch('/api/settings', { data: { doneWindow: '30' } }))
  expect(await bodyOf(await other.request.get('/api/settings'))).toEqual({ doneWindow: '30' })

  await bodyOf(await other.request.patch('/api/settings', { data: { doneWindow: '7' } }))
  expect(await bodyOf(await page.request.get('/api/settings'))).toEqual({ doneWindow: '7' })

  await other.close()
})
