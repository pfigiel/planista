import { expect, type Page } from '@playwright/test'

/** Opens the wide screen's panel of filters and sorting, which starts closed after a reload. */
export const openFilters = async (page: Page) => {
  const toggle = page.getByRole('button', { name: 'Filtry i sortowanie' })

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
}
