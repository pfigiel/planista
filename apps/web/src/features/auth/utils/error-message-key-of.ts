const messageKeys = {
  // Also what Better Auth answers for a malformed email, so the message never says which field was wrong.
  INVALID_EMAIL_OR_PASSWORD: 'auth.errors.invalidCredentials',
  INVALID_EMAIL: 'auth.errors.invalidCredentials',
} as const

// The auth client throws with Better Auth's response body, which carries the code, as the cause.
export const errorMessageKeyOf = (error: Error) => {
  const code =
    typeof error.cause === 'object' && error.cause !== null && 'code' in error.cause
      ? error.cause.code
      : undefined

  return messageKeys[code as keyof typeof messageKeys] ?? 'auth.errors.unknown'
}
