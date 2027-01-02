import { expect, test, type Page } from '@playwright/test'
import { createAccount, password, signIn } from '../support/accounts'
import { appUrl } from '../support/servers'

const emailField = (page: Page) => page.getByLabel('Adres e-mail')
const passwordField = (page: Page) => page.getByLabel('Hasło', { exact: true })
const accountMenu = (page: Page) => page.getByRole('button', { name: 'Menu konta' })
const submit = (page: Page) => page.getByRole('button', { name: 'Zaloguj się' })

test('a person signs in, stays signed in after a reload, and signs out', async ({ page }) => {
  const email = await createAccount()

  await page.goto('/board')
  await expect(page).toHaveURL('/sign-in')

  await emailField(page).fill(email)
  await passwordField(page).fill(password)
  await submit(page).click()

  await expect(page).toHaveURL('/board')
  await page.reload()
  await expect(accountMenu(page)).toBeVisible()

  await accountMenu(page).click()
  await page.getByRole('menuitem', { name: 'Wyloguj się' }).click()
  await expect(page).toHaveURL('/sign-in')
  await page.goto('/board')
  await expect(page).toHaveURL('/sign-in')
})

test('the session lasts until sign-out rather than expiring within the year', async ({ page }) => {
  await signIn(page)

  const cookies = await page.context().cookies()
  const session = cookies.find((cookie) => cookie.name.endsWith('session_token'))
  const yearFromNow = Date.now() / 1000 + 365 * 24 * 60 * 60

  expect(session?.expires).toBeGreaterThan(yearFromNow)
})

test('wrong details show one message, keep the email and clear the password', async ({ page }) => {
  const email = await createAccount()

  await page.goto('/sign-in')
  await emailField(page).fill(email)
  await passwordField(page).fill('not the password')
  await submit(page).click()

  await expect(page.getByRole('alert')).toHaveText('Nieprawidłowy adres e-mail lub hasło.')
  await expect(emailField(page)).toHaveValue(email)
  await expect(passwordField(page)).toHaveValue('')
  await expect(page).toHaveURL('/sign-in')

  await passwordField(page).fill('x')
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('an unknown email gets the same message as a wrong password', async ({ page }) => {
  await page.goto('/sign-in')
  await emailField(page).fill(`nobody-${crypto.randomUUID()}@example.com`)
  await passwordField(page).fill(password)
  await submit(page).click()

  await expect(page.getByRole('alert')).toHaveText('Nieprawidłowy adres e-mail lub hasło.')
})

test('empty and incomplete fields are named under each field once the button is pressed', async ({
  page,
}) => {
  await page.goto('/sign-in')
  await expect(page.getByText('Wpisz adres e-mail.')).toHaveCount(0)

  await submit(page).click()
  await expect(page.getByText('Wpisz adres e-mail.')).toBeVisible()
  await expect(page.getByText('Wpisz hasło.')).toBeVisible()

  await emailField(page).fill('ada@example')
  await expect(page.getByText('Ten adres e-mail jest niepełny.')).toBeVisible()

  await emailField(page).fill('ada@example.com')
  await passwordField(page).fill(password)
  await expect(page.getByText('Ten adres e-mail jest niepełny.')).toHaveCount(0)
  await expect(page.getByText('Wpisz hasło.')).toHaveCount(0)
})

test('the eye shows the password and hides it again', async ({ page }) => {
  await page.goto('/sign-in')
  await passwordField(page).fill(password)
  await expect(passwordField(page)).toHaveAttribute('type', 'password')

  await page.getByRole('button', { name: 'Pokaż hasło' }).click()
  await expect(passwordField(page)).toHaveAttribute('type', 'text')

  await page.getByRole('button', { name: 'Ukryj hasło' }).click()
  await expect(passwordField(page)).toHaveAttribute('type', 'password')
})

test('password managers can fill both fields', async ({ page }) => {
  await page.goto('/sign-in')

  await expect(emailField(page)).toHaveAttribute('autocomplete', 'username')
  await expect(emailField(page)).toHaveAttribute('type', 'email')
  await expect(passwordField(page)).toHaveAttribute('autocomplete', 'current-password')
})

test('the sign-in screen offers no way to create an account or reset a password', async ({
  page,
}) => {
  await page.goto('/sign-in')

  await expect(submit(page)).toBeVisible()
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(0)
  await expect(page.getByText(/rejestr|utwórz konto|nie pamiętasz|zapamiętaj/i)).toHaveCount(0)
})

test('the API refuses to create an account', async ({ page }) => {
  const response = await page.request.post('/api/auth/sign-up/email', {
    data: { name: 'Intruder', email: 'intruder@example.com', password },
    headers: { Origin: appUrl },
  })

  expect(response.ok()).toBe(false)
})

test('a session that ended elsewhere sends the person to sign in', async ({ page }) => {
  await signIn(page)

  await page.goto('/board')
  await expect(accountMenu(page)).toBeVisible()
  // What a password change leaves behind: a page without a session.
  await page.context().clearCookies()
  await page.reload()

  await expect(page).toHaveURL('/sign-in')
})
