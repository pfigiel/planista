export const tokens = {
  font: {
    family: { body: "'Onest Variable', 'Segoe UI', system-ui, sans-serif" },
    weight: { regular: '400', medium: '500', semibold: '600', bold: '700', heavy: '800' },
  },
  text: {
    color: { default: '#14272F', dimmed: '#48606C' },
    font: { size: { sm: '0.875rem', label: '0.9375rem', md: '1rem' } },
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
  /** The dark band across the top, and the bar of views along the bottom on a phone. */
  shell: {
    header: {
      height: { mobile: '3.75rem', desktop: '4.25rem' },
      background: { color: '#214A5F' },
      text: { color: '#FFFFFF' },
      active: { background: { color: '#3A6A82' } },
    },
    footer: {
      height: 'calc(4.75rem + env(safe-area-inset-bottom))',
      active: { background: { color: '#DDE7EC' } },
    },
  },
  /** A person's colour, chosen by them from these ten; the text stays readable on its fill. */
  avatar: {
    size: '2.75rem',
    ring: { color: '#8FB4C5' },
    0: { background: '#6B4796', text: '#FFFFFF' },
    1: { background: '#8C2F4B', text: '#FFFFFF' },
    2: { background: '#F7A8C1', text: '#4A1128' },
    3: { background: '#F0935A', text: '#451B00' },
    4: { background: '#F2C84B', text: '#3D2E00' },
    5: { background: '#4B7A2B', text: '#FFFFFF' },
    6: { background: '#1F7A74', text: '#FFFFFF' },
    7: { background: '#A5D8F3', text: '#0F3A50' },
    8: { background: '#2F6FB5', text: '#FFFFFF' },
    9: { background: '#4A5A63', text: '#FFFFFF' },
  },
  /** A popup or bottom panel holding a short list of actions. */
  menu: {
    width: '14.5rem',
    item: { height: { desktop: '2.75rem', mobile: '3rem' } },
    border: { color: '#AFC1CB' },
    shadow: '0 0 0 1px #AFC1CB, 0 10px 28px rgb(20 39 47 / 25%)',
    overlay: { color: 'rgb(20 39 47 / 55%)' },
  },
  /** A single column of fields, such as sign-in, and the column a screen's content reads in. */
  column: { width: { narrow: '23.75rem', wide: '40rem' } },
  motion: { duration: '200ms', easing: 'ease' },
} as const

/** Resolved tokens, as the `--pl-*` custom properties a stylesheet reads. */
export type CssVariables = Record<string, string>
