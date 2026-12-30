import { expect, test } from '@playwright/test'
import { createAccount, password, signIn } from '../support/accounts'
import { appUrl } from '../support/servers'

test('a person signs in, stays signed in after a reload, and signs out', async ({ page }) => {
  const email = await createAccount()

  await page.goto('/')
  await expect(page).toHaveURL('/sign-in')

  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Hasło', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()

  await expect(page).toHaveURL('/')
  await page.reload()
  await expect(page.getByRole('banner')).toContainText(email)

  await page.getByRole('button', { name: 'Wyloguj się' }).click()
  await expect(page).toHaveURL('/sign-in')
  await expect(page.getByRole('banner')).not.toContainText(email)
  await page.goto('/')
  await expect(page).toHaveURL('/sign-in')
})

test('a wrong password is turned away without saying which field was wrong', async ({ page }) => {
  const email = await createAccount()

  await page.goto('/sign-in')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Hasło', { exact: true }).fill('not the password')
  await page.getByRole('button', { name: 'Zaloguj się' }).click()

  await expect(page.getByRole('alert')).toHaveText('Nieprawidłowy adres e-mail lub hasło.')
  await expect(page).toHaveURL('/sign-in')
})

test('the sign-in screen offers no way to create an account', async ({ page }) => {
  await page.goto('/sign-in')

  await expect(page.getByRole('button', { name: 'Zaloguj się' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(0)
  await expect(page.getByText(/rejestr|utwórz konto|nie pamiętasz/i)).toHaveCount(0)
})

test('the API refuses to create an account', async ({ page }) => {
  const response = await page.request.post('/api/auth/sign-up/email', {
    data: { name: 'Intruder', email: 'intruder@example.com', password },
    headers: { Origin: appUrl },
  })

  expect(response.ok()).toBe(false)
})

test('a session that ended elsewhere sends the person to sign in', async ({ page }) => {
  const email = await signIn(page)

  await page.goto('/')
  await expect(page.getByRole('banner')).toContainText(email)
  // What expiry or a password change leaves behind: a page without a session.
  await page.context().clearCookies()
  await page.reload()

  await expect(page).toHaveURL('/sign-in')
})
