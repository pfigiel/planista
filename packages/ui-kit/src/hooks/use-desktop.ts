import { useMediaQuery } from '@mantine/hooks'

// The `desktop` mixin's width, which a stylesheet cannot hand to script.
const desktopQuery = '(min-width: 48em)'

/** Whether the screen is wide enough for the desktop layout, as the `desktop` mixin decides in CSS. */
export const useDesktop = () =>
  useMediaQuery(desktopQuery, true, { getInitialValueInEffect: false })
