import { createTheme, Input, InputWrapper } from '@mantine/core'
import inputClasses from './input.module.css'
import { tokens } from './tokens'

export const theme = createTheme({
  fontFamily: tokens.font.family.body,
  headings: { fontFamily: tokens.font.family.body },
  // globals.css draws one focus ring for every control, Mantine's included.
  focusRing: 'never',
  components: {
    // Every field shares the base input, so one stylesheet gives them all the same look.
    Input: Input.extend({
      classNames: { input: inputClasses.input, section: inputClasses.section },
    }),
    InputWrapper: InputWrapper.extend({
      classNames: {
        root: inputClasses.wrapper,
        label: inputClasses.label,
        error: inputClasses.error,
      },
    }),
  },
})
