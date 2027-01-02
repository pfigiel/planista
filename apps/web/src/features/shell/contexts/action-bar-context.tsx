import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type ActionBarContextValue = {
  /** Where a screen's actions are drawn, while the bar is shown. */
  target: HTMLElement | null
  /** Asks for the bar while a screen is mounted, handing back how to let it go. */
  claim: () => () => void
  shown: boolean
  setTarget: (target: HTMLElement | null) => void
}

const ActionBarContext = createContext<ActionBarContextValue | null>(null)

type Props = {
  children: ReactNode
}

// The phone's bar along the bottom is empty until a screen fills it with its own actions.
export const ActionBarProvider = ({ children }: Props) => {
  const [claims, setClaims] = useState(0)
  const [target, setTarget] = useState<HTMLElement | null>(null)

  const claim = useCallback(() => {
    setClaims((count) => count + 1)

    return () => setClaims((count) => count - 1)
  }, [])

  return (
    <ActionBarContext value={{ target, claim, shown: claims > 0, setTarget }}>
      {children}
    </ActionBarContext>
  )
}

export const useActionBar = () => {
  const context = useContext(ActionBarContext)

  if (context === null) throw new Error('useActionBar needs an ActionBarProvider above it')

  return context
}
