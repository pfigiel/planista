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
  user: {
    // Read back with the session, so the web app knows them without asking; changed only through
    // /api/people/me, never through Better Auth's own endpoints.
    additionalFields: {
      avatarColour: { type: 'number', input: false, defaultValue: 0 },
      sortKeys: { type: 'string[]', input: false, defaultValue: ['priority', 'deadline'] },
      filterProjectId: { type: 'number', input: false, required: false },
      filterLabelId: { type: 'number', input: false, required: false },
      filterAssignee: { type: 'string', input: false, required: false },
      showSubtasks: { type: 'boolean', input: false, defaultValue: false },
      sidebarCollapsed: { type: 'boolean', input: false, defaultValue: false },
    },
  },
  session: {
    // People stay signed in until they sign out. 400 days is the longest a browser keeps a cookie,
    // and every day of use pushes the expiry forward again.
    expiresIn: 60 * 60 * 24 * 400,
    updateAge: 60 * 60 * 24,
  },
  emailAndPassword: {
    enabled: true,
    // Accounts are made in advance with scripts/set-account.ts, which is also how passwords change.
    disableSignUp: true,
  },
})
