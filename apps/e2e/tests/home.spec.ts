import { expect, test } from '@playwright/test'
import { signIn } from '../support/accounts'

test('the home screen shows the app name and that the API is up', async ({ page }) => {
  await signIn(page)
  await page.goto('/')

  await expect(page.getByRole('banner')).toContainText('Planista')
  await expect(page.getByText('API działa')).toBeVisible()
})
