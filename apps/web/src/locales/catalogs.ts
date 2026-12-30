import authPl from '@/features/auth/locales/pl.json'
import homePl from '@/features/home/locales/pl.json'
import shellPl from '@/features/shell/locales/pl.json'

export const defaultLocale = 'pl'

const pl = {
  auth: authPl,
  home: homePl,
  shell: shellPl,
}

export const catalogs = { pl }

export type Messages = (typeof catalogs)[typeof defaultLocale]
