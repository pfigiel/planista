import { expect, test } from '@playwright/test'
import { signIn } from '../../support/accounts'
import { bodyOf } from '../../support/api'

type Person = { id: string; name: string; avatarColour: number; sortKeys?: string[] }

test('everyone is listed, and each person sets their own avatar colour and sort', async ({
  page,
}) => {
  const email = await signIn(page)
  const session = await bodyOf<{ user: Person & { email: string } }>(
    await page.request.get('/api/auth/get-session'),
  )

  expect(session.user).toMatchObject({ email, avatarColour: 0, sortKeys: ['priority', 'deadline'] })

  const people = await bodyOf<Person[]>(await page.request.get('/api/people'))
  expect(people.map(({ id }) => id)).toContain(session.user.id)

  const me = await bodyOf<Person>(
    await page.request.patch('/api/people/me', {
      data: { avatarColour: 7, sortKeys: ['project', 'deadline'] },
    }),
  )
  expect(me).toMatchObject({
    id: session.user.id,
    avatarColour: 7,
    sortKeys: ['project', 'deadline'],
  })

  const refreshed = await bodyOf<{ user: Person }>(await page.request.get('/api/auth/get-session'))
  expect(refreshed.user).toMatchObject({ avatarColour: 7, sortKeys: ['project', 'deadline'] })
})

test('a sort names each key at most once, and only keys that exist', async ({ page }) => {
  await signIn(page)

  for (const sortKeys of [['deadline', 'deadline'], ['labels']]) {
    const response = await page.request.patch('/api/people/me', { data: { sortKeys } })
    expect(response.status()).toBe(400)
  }
})

test('a saved filter must name a project or label that exists', async ({ page }) => {
  await signIn(page)

  const response = await page.request.patch('/api/people/me', {
    data: { filterProjectId: 2147483000 },
  })
  expect(response.status()).toBe(400)
})

test('an avatar colour outside the ten is refused', async ({ page }) => {
  await signIn(page)

  const response = await page.request.patch('/api/people/me', { data: { avatarColour: 10 } })
  expect(response.status()).toBe(400)
})
