import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '../db'
import { accountsTable } from './db/accounts-table'
import { sessionsTable } from './db/sessions-table'
import { usersTable } from './db/users-table'
import { verificationsTable } from './db/verifications-table'

export const authServer = betterAuth({
  // The web app proxies /api to this server, so its origin is the one the browser sees and signs in on.
  baseURL: process.env.WEB_ORIGIN,
  // BETTER_AUTH_SECRET is read from the environment.
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
    schema: {
      users: usersTable,
      sessions: sessionsTable,
      accounts: accountsTable,
      verifications: verificationsTable,
    },
  }),
  emailAndPassword: {
    enabled: true,
    // Accounts are made in advance with scripts/set-account.ts, which is also how passwords change.
    disableSignUp: true,
  },
})
