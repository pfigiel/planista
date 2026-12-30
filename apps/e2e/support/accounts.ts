import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { Page } from '@playwright/test'
import { appUrl, databaseUrl } from './servers'

const repoRoot = new URL('../../..', import.meta.url).pathname

export const password = 'correct horse battery'

// The e2e database lives as long as its container, so every account needs an address of its own.
const newEmail = () => `user-${crypto.randomUUID()}@example.com`

// Through the same script the developer uses, since the app itself cannot create accounts.
export const createAccount = async (name = 'Ada') => {
  const email = newEmail()

  await promisify(execFile)(
    'pnpm',
    [
      '--filter',
      '@planista/backend',
      'account:set',
      '--email',
      email,
      '--password',
      password,
      '--name',
      name,
    ],
    { cwd: repoRoot, env: { ...process.env, DATABASE_URL: databaseUrl } },
  )

  return email
}

// Signed in through the API, for tests about something other than signing in.
export const signIn = async (page: Page, name?: string) => {
  const email = await createAccount(name)
  const response = await page.request.post('/api/auth/sign-in/email', {
    data: { email, password },
    // Better Auth rejects a request without the origin it trusts, which a browser always sends.
    headers: { Origin: appUrl },
  })

  if (!response.ok()) throw new Error(`Sign-in failed with ${response.status()}`)

  return email
}
