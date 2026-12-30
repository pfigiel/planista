import { expect, test } from '@playwright/test'
import { signIn } from '../support/accounts'
import { bodyOf, unique } from '../support/api'

type Person = { name: string; avatarColour: number }

test('the account page shows who is signed in and saves a picked colour at once', async ({
  page,
}) => {
  const name = unique('Ada')
  const email = await signIn(page, name)

  await page.goto('/account')
  const card = page.getByRole('region', { name: 'Szczegóły konta' })
  await expect(card).toContainText(name)
  await expect(card).toContainText(email)
  await expect(card.getByRole('textbox')).toHaveCount(0)

  const colours = card.getByRole('group', { name: 'Kolor awatara' })
  await expect(colours.getByRole('button')).toHaveCount(10)
  await expect(colours.getByRole('button', { pressed: true })).toHaveAccessibleName('Fioletowy')

  await colours.getByRole('button', { name: 'Zielony' }).click()
  await expect(colours.getByRole('button', { pressed: true })).toHaveAccessibleName('Zielony')
  await expect
    .poll(async () =>
      (await bodyOf<Person[]>(await page.request.get('/api/people'))).find(
        (person) => person.name === name,
      ),
    )
    .toMatchObject({ avatarColour: 5 })

  await page.reload()
  await expect(colours.getByRole('button', { pressed: true })).toHaveAccessibleName('Zielony')
})
