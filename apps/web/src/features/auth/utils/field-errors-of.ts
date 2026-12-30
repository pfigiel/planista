// The same check as the designs: something, an @, something, a dot, something.
const completeEmail = /^\S+@\S+\.\S+$/

export const fieldErrorsOf = (email: string, password: string) => ({
  email:
    email.trim() === ''
      ? ('auth.errors.emailMissing' as const)
      : completeEmail.test(email.trim())
        ? undefined
        : ('auth.errors.emailIncomplete' as const),
  password: password === '' ? ('auth.errors.passwordMissing' as const) : undefined,
})

export type FieldErrorKey = NonNullable<
  ReturnType<typeof fieldErrorsOf>[keyof ReturnType<typeof fieldErrorsOf>]
>
