import type { Locator, Page } from '@playwright/test'

/** Picks an option of a desktop dropdown, whose list opens portalled to the end of the page. */
export const choose = async (page: Page, field: Locator, option: string) => {
  await field.click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
