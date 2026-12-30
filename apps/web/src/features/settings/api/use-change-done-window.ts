import { useMutation, useQueryClient } from '@tanstack/react-query'
import { json, send } from '@/api/requests'
import { settingsQuery, type DoneWindow } from './settings'

export const useChangeDoneWindow = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (doneWindow: DoneWindow) => send('/api/settings', json('PATCH', { doneWindow })),
    onMutate: (doneWindow) => queryClient.setQueryData(settingsQuery.queryKey, { doneWindow }),
    onSettled: () => queryClient.invalidateQueries(settingsQuery),
  })
}
