import { queryOptions } from '@tanstack/react-query'
import { send } from '@/api/requests'

export type Person = { id: string; name: string; avatarColour: number }

export const peopleQuery = queryOptions({
  queryKey: ['people'],
  queryFn: async () => (await (await send('/api/people')).json()) as Person[],
})
