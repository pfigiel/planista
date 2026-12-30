import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Heading, Notice, PasswordInput, TextInput } from '@planista/ui-kit'
import { authClient } from '@/features/auth/api/auth-client'
import { sessionQuery } from '@/features/auth/api/session-query'
import { errorMessageKeyOf } from '@/features/auth/utils/error-message-key-of'
import classes from '../auth-screen.module.css'

export const SignInScreen = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const signIn = useMutation({
    mutationFn: () => authClient.signIn.email({ email, password }),
    onSuccess: async () => {
      await queryClient.invalidateQueries(sessionQuery)
      await navigate({ to: '/' })
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    signIn.mutate()
  }

  return (
    <div className={classes.root}>
      <Heading order={1}>{t('auth.signIn.title')}</Heading>
      <form className={classes.form} onSubmit={submit}>
        <TextInput
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <PasswordInput
          label={t('auth.password')}
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        {signIn.error ? <Notice tone="danger">{t(errorMessageKeyOf(signIn.error))}</Notice> : null}
        <Button type="submit">{t('auth.signIn.submit')}</Button>
      </form>
    </div>
  )
}
