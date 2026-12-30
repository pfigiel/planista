import { useLocation, useNavigate, useRouter } from '@tanstack/react-router'

/** Closes the details, going back past every task opened on top of the screen. */
export const useCloseTask = () => {
  const router = useRouter()
  const navigate = useNavigate()
  const depth = useLocation({ select: (location) => location.state.taskDepth ?? 0 })

  return () => {
    if (depth > 0) router.history.go(-depth)
    else
      void navigate({
        to: '.',
        search: ({ zadanie: _closed, ...rest }) => rest,
        replace: true,
      })
  }
}
