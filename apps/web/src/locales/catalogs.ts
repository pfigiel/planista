import accountPl from '@/features/account/locales/pl.json'
import authPl from '@/features/auth/locales/pl.json'
import boardPl from '@/features/board/locales/pl.json'
import commentsPl from '@/features/comments/locales/pl.json'
import filtersPl from '@/features/filters/locales/pl.json'
import groupsPl from '@/features/groups/locales/pl.json'
import linksPl from '@/features/links/locales/pl.json'
import listPl from '@/features/list/locales/pl.json'
import shellPl from '@/features/shell/locales/pl.json'
import taskDetailsPl from '@/features/task-details/locales/pl.json'
import tasksPl from '@/features/tasks/locales/pl.json'
import todosPl from '@/features/todos/locales/pl.json'

export const defaultLocale = 'pl'

const pl = {
  account: accountPl,
  auth: authPl,
  board: boardPl,
  comments: commentsPl,
  filters: filtersPl,
  groups: groupsPl,
  links: linksPl,
  list: listPl,
  shell: shellPl,
  taskDetails: taskDetailsPl,
  tasks: tasksPl,
  todos: todosPl,
}

export const catalogs = { pl }

export type Messages = (typeof catalogs)[typeof defaultLocale]
