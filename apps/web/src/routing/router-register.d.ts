import type { AppRouter } from './router'

declare module '@tanstack/react-router' {
  interface Register {
    router: AppRouter
  }

  interface HistoryState {
    /** How many task details were opened on top of the screen, so closing goes back past them. */
    taskDepth?: number
  }
}
