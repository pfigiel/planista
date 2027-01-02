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
        sortKeys: { type: 'string[]', input: false },
        filterProjectId: { type: 'number', input: false, required: false },
        filterLabelId: { type: 'number', input: false, required: false },
        filterAssignee: { type: 'string', input: false, required: false },
        showSubtasks: { type: 'boolean', input: false },
        sidebarCollapsed: { type: 'boolean', input: false },
      },
    }),
  ],
})
