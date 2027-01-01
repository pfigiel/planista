import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Heading, Notice, PasswordInput, TextInput } from '@planista/ui-kit'
import { authClient } from '@/features/auth/api/auth-client'
import { sessionQuery } from '@/features/auth/api/session-query'
import { SignInArt } from '@/features/auth/components/SignInArt'
import { errorMessageKeyOf } from '@/features/auth/utils/error-message-key-of'
import { fieldErrorsOf, type FieldErrorKey } from '@/features/auth/utils/field-errors-of'
import { Logo } from '@/features/shell/components/Logo'
import classes from './SignInScreen.module.css'

export const SignInScreen = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // Field messages wait for the first press of the button, then follow every keystroke.
  const [submitted, setSubmitted] = useState(false)
  const fieldErrors = fieldErrorsOf(email, password)

  const signIn = useMutation({
    mutationFn: () => authClient.signIn.email({ email: email.trim(), password }),
    onSuccess: async () => {
      // Refetched rather than invalidated: nothing on this screen watches the session, and invalidating
      // refetches only watched queries, so the signed-in route would read the stale "signed out".
      await queryClient.refetchQueries(sessionQuery)
      await navigate({ to: '/' })
    },
    // The email stays for another try; the password does not.
    onError: () => {
      setPassword('')
      setSubmitted(false)
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)

    if (fieldErrors.email === undefined && fieldErrors.password === undefined) signIn.mutate()
  }

  const changeEmail = (value: string) => {
    signIn.reset()
    setEmail(value)
  }

  const changePassword = (value: string) => {
    signIn.reset()
    setPassword(value)
  }

  const errorOf = (key: FieldErrorKey | undefined) =>
    submitted && key !== undefined ? t(key) : undefined

  return (
    <div className={classes.root}>
      <div aria-hidden="true" className={classes.statusBar} />
      <header className={classes.band}>
        <SignInArt layout="mobile" className={classes.mobileOnly} />
        <Logo className={classes.logo} />
      </header>
      <main className={classes.main}>
        <form noValidate className={classes.form} onSubmit={submit}>
          <Heading order={1}>{t('auth.signIn.title')}</Heading>
          {signIn.error ? (
            <Notice tone="danger">{t(errorMessageKeyOf(signIn.error))}</Notice>
          ) : null}
          <TextInput
            label={t('auth.email')}
            type="email"
            autoComplete="username"
            error={errorOf(fieldErrors.email)}
            value={email}
            onChange={changeEmail}
          />
          <PasswordInput
            label={t('auth.password')}
            showLabel={t('auth.showPassword')}
            hideLabel={t('auth.hidePassword')}
            autoComplete="current-password"
            error={errorOf(fieldErrors.password)}
            value={password}
            onChange={changePassword}
          />
          <Button type="submit">{t('auth.signIn.submit')}</Button>
        </form>
      </main>
      <div className={classes.art}>
        <SignInArt layout="desktop" />
      </div>
    </div>
  )
}
