import { parseArgs } from 'node:util'
import { authServer } from '../src/auth/auth-server'

const usage = 'Usage: pnpm account:set --email <email> --password <password> [--name <name>]'

const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    password: { type: 'string' },
    name: { type: 'string' },
  },
})

if (values.email === undefined || values.password === undefined) {
  console.error(usage)
  process.exit(1)
}

const email = values.email.trim().toLowerCase()
const context = await authServer.$context
const { minPasswordLength } = context.password.config

if (values.password.length < minPasswordLength) {
  console.error(`The password needs at least ${minPasswordLength} characters`)
  process.exit(1)
}

const hash = await context.password.hash(values.password)
const existing = await context.internalAdapter.findUserByEmail(email)

if (existing === null) {
  if (values.name === undefined) {
    console.error(`${email} has no account yet, so it needs --name\n${usage}`)
    process.exit(1)
  }

  // What Better Auth's own sign-up does, which disableSignUp turns off even for server calls.
  const user = await context.internalAdapter.createUser(
    { email, name: values.name, emailVerified: true },
    { method: 'email-password' },
  )
  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: 'credential',
    accountId: user.id,
    password: hash,
  })
  console.log(`Created ${email}`)
} else {
  await context.internalAdapter.updatePassword(existing.user.id, hash)
  // A changed password ends every session, as a reset would.
  await context.internalAdapter.deleteUserSessions(existing.user.id)
  console.log(`Changed the password of ${email}`)
}

process.exit(0)
