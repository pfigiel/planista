import { createAuthClient } from 'better-auth/client'
import { inferAdditionalFields } from 'better-auth/client/plugins'

// Calls /api/auth on the page's own origin, and throws on an error instead of returning it.
export const authClient = createAuthClient({
  fetchOptions: { throw: true },
  // The API's extra user fields, which the session then carries with the name and email.
  plugins: [
    inferAdditionalFields({
      user: {
        avatarColour: { type: 'number', input: false },
        boardSort: { type: 'string', input: false },
      },
    }),
  ],
})
