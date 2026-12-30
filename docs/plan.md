# Planista plan

Planista is a private task planning app for two people: one shared kanban board and a task list
beside it, with the whole interface in Polish. This file lists where the product is defined and
splits building it into high-level tasks. The requirements and designs stay where they are; this
file only points to them.

## Resources

| Resource                                                                                | What it holds                                                                                                                     |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [Planista requirements, version one](https://claude.ai/artifact/LBYrJ3t6n19vxmaxLEvrja) | The spec (a Claude Doc). Everything in it is settled and is the source of truth for behaviour.                                    |
| [Planista board](https://claude.ai/artifact/P7BP725Q7bFKjw1mXqVNMZ)                     | The designs (a Claude Design artifact): 38 artboards, desktop and mobile. The people, tasks, projects and labels are sample data. |
| [anacrusis](https://github.com/pfigiel/anacrusis)                                       | The bootstrap project Planista starts from: workspace, tooling, coding standards, CI and deploys.                                 |

Both claude.ai links open only for the account that owns them.

### Stack inherited from anacrusis

- `apps/web`: Vite, React, TanStack, Mantine through `packages/ui-kit`
- `apps/backend`: Hono, Drizzle, Better Auth, on Neon Postgres
- `apps/e2e`: Playwright, the only kind of test (see anacrusis `CLAUDE.md`)
- Deploys: the web app on Vercel, the API on Neon. Every pull request gets a preview on its own
  database branch.

## Conventions for every task

- Each task covers desktop and mobile, matching the artboards listed with it.
- Each task ships with the Playwright specs for what it adds, as anacrusis requires.
- When the spec and the designs disagree, the spec wins. Raise the conflict instead of guessing.

## Tasks

The order below follows dependencies. Tasks 4 to 15 can be reordered where they don't depend on each
other.

### 1. Bootstrap from anacrusis

Bring in the anacrusis workspace and rename it to Planista. Run the setup scripts for GitHub,
Vercel, Neon and auth.

Remove what the spec rules out: Google sign-in, sign-up, email sending (Brevo, Mailpit, the mailer
page and `setup:email`), and the sample todo list.

Adapt the localisation rule: anacrusis assumes an English product, but Planista's interface is
Polish only.

### 2. Sign-in and accounts

- Better Auth with email and password only, with sign-up turned off in the auth settings
- A login screen matching the designs: field validation, one shared error message, password manager
  support, the eye icon
- Sessions that last until sign-out
- A developer script that creates accounts and sets passwords, since the app has no registration or
  password reset

Artboards: `LoginDesktop`, `LoginMobile`

### 3. Data model and API foundation

The schema and migrations for:

- users, with their avatar colour and sort setting
- tasks and subtasks: status, assignee, deadline, priority, project, labels, repeat schedule
- projects and labels, with their assigned colours
- comments and links between tasks
- shared settings, such as the Done column window

Plus the base API for reading and changing them. Nothing may assume exactly two people.

### 4. App shell and PWA

- Header with the logo, the views and the avatar; the avatar menu (popup on desktop, bottom panel on
  mobile)
- The mobile footer with Tablica and Lista
- Routes for the board, the list, account details and projects and labels
- PWA manifest, icons and installability. Offline mode is not in version one.

Each of the rest moved to the task that first uses it: Polish date formatting to 5, the Filtry
button to 6, a web address for each task to 8, and “Nowe zadanie” and Dodaj to 11.

Artboards: `Main`, `MenuDesktop`, `MenuMobile`

### 5. Board view

- Five columns. Cards show project, labels, priority bars, subtask progress, assignee and deadline,
  including the overdue and Done variants.
- Dragging a card to another column changes its status on desktop. On mobile, a status dropdown on
  each card opens a “Zmień status” panel.
- The mobile board shows one column at a time and swipes between columns. Tapping a column's name
  jumps to any column.
- The “Pokaż podzadania” toggle shows subtask cards.
- Polish date formatting, such as “pon. 28 gru”, never relative words

Artboards: `Main`, `BoardMobile`, `BoardMobileSubs`

### 6. Filters, sorting and the Done setting

- Project, label and assignee filters (the assignee filter includes unassigned), combined, with
  “clear all”
- Sorting by priority or by deadline, saved per person
- The shared Done window: none, 7, 14 or 30 days, or all
- Column counts that cover only the cards shown
- All of these shared between the board and the list. On mobile they sit in the Filtry panel, which
  shows how many filters are active, opened from Filtry in the mobile footer. The “Pokaż podzadania”
  toggle sits there too on mobile.

### 7. List view

- All tasks in one list, each row with a status dropdown
- Subtasks under their parent on a tinted background, with parents shown in grey when only a subtask
  matches a filter
- The “Gotowe” section at the bottom
- Shorter rows on mobile

Artboards: `ListDesktop`, `ListMobile`, `ListMobileFiltered`, `ListMobileSubs`

### 8. Task details

- Opens as a window over the view on desktop and as a full page on mobile, at a web address of its
  own, where the back button closes the task
- Every field edits in place and saves on change. Title editing has the pencil and check icons and
  Escape restores the old title.
- Pickers for labels (many) and a project (one). Typing a new name offers “Utwórz”, which is where
  labels and projects are created.
- The subtask list, adding a subtask with Enter, and subtask details with a link to the parent
- A warning when finishing a task that has open subtasks, wherever its status changes
- Deleting with confirmation, which also deletes the task's subtasks, comments and links

Artboards: `TaskDesktop`, `TaskMobile`, `TaskMobileFull`, `TitleDesktop`, `TitleMobile`,
`SubtaskDesktop`, `SubtaskMobile`, `NewProjectDesktop`, `NewProjectMobile`

### 9. Links between tasks

- “Blocks / is blocked by” and “relates to” links, as rows with two dropdowns
- A task search that leaves out ineligible tasks
- Refusing any link that would create a blocking loop, with a message under the row
- Removing a link from both tasks at once

Artboards: `LinkDesktop`, `LinkMobile`

### 10. Comments

- Oldest first, with date and time
- People can edit and delete only their own comments; deleting asks for confirmation

### 11. New task

- Opened from “Nowe zadanie” in the desktop header and Dodaj in the mobile footer
- The same view as task details, with “Utwórz zadanie” (and “Anuluj” on desktop)
- Starting values come from the active filters
- Nothing is saved until the task is created. The task is then saved with its subtasks, links and
  comments, including text still being typed.
- Closing discards the draft without asking

Artboards: `NewDesktop`, `NewFilledDesktop`, `NewMobile`, `NewFilledMobile`

### 12. Repeating tasks

- The repeat editor: daily, weekly on chosen days, monthly on a date, yearly, or every X days, weeks
  or months
- Creating the next copy when a task is finished, following the spec's rules: dates follow the
  schedule, one open copy, missed dates skipped, early finishes, short months, subtask deadlines
  shifted, reopening a finished copy
- The repeat icon on cards and rows

### 13. Account details

- A page with the person's name and email, read only
- Choosing an avatar colour from the ten in the design, which saves at once
- New accounts start with a colour

Artboards: `AccountDesktop`, `AccountMobile`

### 14. Projects and labels page

- All projects and labels in alphabetical order, with how many tasks use each
- Renaming, which refuses a name already taken
- Deleting with confirmation, which also clears any filter set to the deleted item
- Automatic colour assignment from the fixed palettes in the spec

Artboards: `GroupsDesktop`, `GroupsMobile`, `GroupsEditDesktop`, `GroupsEditMobile`,
`GroupsErrorMobile`, `GroupsDeleteDesktop`, `GroupsDeleteMobile`, `LabelsDesktop`, `LabelsMobile`

### 15. Launch

- Create the real accounts in production
- Check that the PWA installs on both people's phones and desktops
- Do a final pass of the spec against the running app
