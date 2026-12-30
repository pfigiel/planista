import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { authClient } from '@/features/auth/api/auth-client'
import { forgetSession } from '@/features/auth/utils/forget-session'

export const useSignOut = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => authClient.signOut(),
    onSuccess: async () => {
      forgetSession(queryClient)
      await navigate({ to: '/sign-in' })
    },
  })
}
