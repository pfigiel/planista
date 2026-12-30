export const tokens = {
  font: {
    family: { body: "'Onest Variable', 'Segoe UI', system-ui, sans-serif" },
    weight: { regular: '400', medium: '500', semibold: '600', bold: '700', heavy: '800' },
  },
  text: {
    color: { default: '#14272F', dimmed: '#48606C' },
    font: { size: { xs: '0.75rem', sm: '0.875rem', label: '0.9375rem', md: '1rem' } },
    line: { height: '1.45' },
  },
  heading: {
    font: { size: { sm: '1.125rem', md: '1.375rem', lg: '1.75rem' } },
    line: { height: '1.2' },
    letter: { spacing: '-0.015em' },
  },
  /** The fill of the main action, with the text that stays readable on it. */
  accent: {
    color: { default: '#7FD6C2', contrast: '#14272F', subtle: 'rgb(127 214 194 / 20%)' },
  },
  danger: {
    color: { default: '#B51D17', strong: '#8E1610', subtle: '#FBE4E2' },
  },
  /** Colours of the logo and the decorative bars around it. */
  brand: {
    color: {
      deep: '#214A5F',
      dark: '#2B5C75',
      muted: '#3A6A82',
      light: '#8EC1D6',
      pink: '#F7A8C1',
      white: '#FFFFFF',
    },
  },
  page: { background: { color: '#F3F7F9' } },
  /** Translucent, so an edge or a divider stays as distinct on every surface it lies on. */
  border: { color: 'rgb(0 0 0 / 12%)' },
  /** The page, then each level of nesting a step further from it; see `data-surface` in globals.css. */
  surface: {
    canvas: { background: { color: 'transparent' } },
    1: { background: { color: '#FFFFFF' } },
    2: { background: { color: 'rgb(0 0 0 / 3%)' } },
    3: { background: { color: 'rgb(0 0 0 / 3%)' } },
  },
  input: {
    height: '3.125rem',
    background: { color: '#FFFFFF' },
    border: { color: { default: '#7F98A4', hover: '#2B5C75' } },
  },
  /** An icon-only button: no background or border until hovered. */
  icon: { button: { size: '2.75rem', hover: { background: { color: '#DFE8EC' } } } },
  focus: { color: '#3897B8', width: '3px', offset: '2px' },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem', xxl: '3.5rem' },
  radius: { sm: '0.375rem', md: '0.625rem', full: '9999px' },
  shell: { header: { height: '3.5rem' } },
  /** A single column of fields, such as sign-in, and the column a screen's content reads in. */
  column: { width: { narrow: '23.75rem', wide: '40rem' } },
  motion: { duration: '200ms', easing: 'ease' },
} as const

/** Resolved tokens, as the `--pl-*` custom properties a stylesheet reads. */
export type CssVariables = Record<string, string>
