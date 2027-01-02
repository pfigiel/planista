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
  /** Something done as it should be, such as a to-do ticked today: a tint of the accent, and a
   * green dark enough to read as text and to carry a white check. */
  success: { color: { default: '#1A7A61', subtle: 'rgb(127 214 194 / 22%)' } },
  /** Something close to going wrong, such as a deadline days away; dark enough to read as text. */
  warning: { color: { default: '#9A6200' } },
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
    /** Every single-line field's height, so fields side by side line up. */
    height: '2.75rem',
    /** The room an icon before the text takes, the text starting after it. */
    icon: { section: { width: '2.625rem' } },
    background: { color: '#FFFFFF' },
    border: { color: { default: '#7F98A4', hover: '#2B5C75' } },
  },
  /** An icon-only button: no background or border until hovered. */
  icon: { button: { size: '2.75rem', hover: { background: { color: '#DFE8EC' } } } },
  focus: { color: '#3897B8', width: '3px', offset: '2px' },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem', xxl: '3.5rem' },
  radius: { sm: '0.375rem', md: '0.625rem', lg: '0.75rem', full: '9999px' },
  /** The dark band across the top, and the bar of views along the bottom on a phone. */
  shell: {
    header: {
      height: { mobile: '3.75rem', desktop: '4.25rem' },
      background: { color: '#214A5F' },
      text: { color: '#FFFFFF' },
      active: { background: { color: '#3A6A82' } },
    },
    /** The navigation down the side, and the tint of the screen it is on. */
    navbar: { width: '15rem', active: { background: { color: '#DDE7EC' } } },
    footer: {
      /** Its items, then the room the home indicator's line needs, or a gap where there is none. */
      height: 'calc(3.875rem + max(0.875rem, env(safe-area-inset-bottom) - 0.875rem))',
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
    current: { background: { color: '#DDE7EC' } },
  },
  /** A window over the page, and the smaller one asking to confirm an action. */
  modal: {
    width: '70rem',
    overlay: { color: 'rgb(20 39 47 / 55%)' },
    shadow: '0 18px 48px rgb(20 39 47 / 35%)',
  },
  confirm: { width: '25rem' },
  // A small window holding a short form, such as a daily to-do's.
  dialog: { width: '32rem' },
  checkbox: { checked: { color: '#2B5C75' }, check: { color: '#FFFFFF' } },
  segmented: {
    track: { color: '#D5E0E6' },
    selected: { color: '#2B5C75', text: { color: '#FFFFFF' } },
  },
  /** The tint a filter takes while it narrows what the views show. */
  filter: {
    active: { border: { color: '#2B5C75' }, background: { color: '#DDEBF1' } },
  },
  link: { color: '#2B5C75' },
  /** A single column of fields, such as sign-in, and the column a screen's content reads in. */
  column: { width: { narrow: '23.75rem', wide: '40rem' } },
  /** A column of the board: its least width side by side, its width one at a time on a phone, and
   * the colour it turns while a card is dragged over it. */
  board: {
    column: {
      width: { desktop: '14rem', mobile: '20.625rem' },
      background: { color: { default: '#DDE7EC', over: '#BCD2DC' } },
    },
  },
  /** The list on a wide screen: its fixed columns after the title, its rows, and a subtask's tint. */
  list: {
    column: {
      width: {
        labels: '15.625rem',
        status: '10rem',
        priority: '4.25rem',
        day: '10.625rem',
        person: '2.5rem',
      },
    },
    row: { height: { task: '3.875rem', subtask: '3.25rem' } },
    subtask: { background: { color: '#EAF1F4' } },
  },
  /** A task's details: the panel of fields beside it, each field's caption, a link's kind. */
  task: {
    aside: { width: '24.5rem' },
    caption: { width: '6rem' },
    link: { kind: { width: '11.875rem' } },
  },
  card: { shadow: '0 1px 2px rgb(20 39 47 / 12%), 0 3px 8px rgb(20 39 47 / 12%)' },
  /** Three bars, lit up to the task's priority; red only for an open task of high priority. */
  priority: { color: { on: '#4A7186', high: '#C2211B', off: '#D5E0E6' } },
  progress: { color: { done: '#2B5C75', open: '#CBD9E0' } },
  /** The empty circle standing in for an avatar when nobody is assigned. */
  unassigned: { border: { color: '#6F8894' } },
  /** The spec's palettes, in the order the API hands them out; a group stores which one it has. */
  project: {
    0: '#B87400',
    1: '#5F8A35',
    2: '#7A5BB5',
    3: '#C2527A',
    4: '#2E8C86',
    5: '#3B78B8',
    6: '#A4622F',
    7: '#2B4C9B',
    8: '#7B3B63',
    9: '#4A5A63',
  },
  label: {
    0: { background: '#D3EBD9', text: '#1D4A2B' },
    1: { background: '#D6E4FA', text: '#1F3F73' },
    2: { background: '#E6DCF5', text: '#47307A' },
    3: { background: '#CBEAE8', text: '#134E4A' },
    4: { background: '#E4EFC0', text: '#41520F' },
    5: { background: '#D9E0E4', text: '#2E3F48' },
    6: { background: '#FBDDC8', text: '#6B3410' },
    7: { background: '#F9D6E3', text: '#74203F' },
    8: { background: '#F6E3A8', text: '#54400A' },
    9: { background: '#D2E6F2', text: '#1C4358' },
    10: { background: '#F3D3C9', text: '#6A2A1A' },
    11: { background: '#DAD7F2', text: '#37307A' },
  },
  motion: { duration: '200ms', easing: 'ease' },
} as const

/** Resolved tokens, as the `--pl-*` custom properties a stylesheet reads. */
export type CssVariables = Record<string, string>
