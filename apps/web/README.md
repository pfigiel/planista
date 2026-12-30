# @planista/web

The application: Vite, React, TanStack Router and Query, with components from
[`@planista/ui-kit`](../../packages/ui-kit).

Setup and commands are in the [workspace README](../../README.md); where a new file goes is in
[CLAUDE.md](../../CLAUDE.md#domains).

## Layout

| Path                     | What lives there                                                      |
| ------------------------ | --------------------------------------------------------------------- |
| `src/features`           | The product, one folder per domain                                    |
| `src/routes`             | Routing only — a path, its params, what loads before a screen renders |
| `src/locales`            | Merges each domain's catalogs into one per locale                     |
| `src/App.tsx`            | The providers every screen sits inside                                |
| `src/routing/router.tsx` | The router                                                            |

`src/features/auth` signs people in and out; `src/features/shell` frames every screen in ui-kit's
`AppShell`: the header, the bar of views along the bottom on a phone and the account menu. `board`
is the board: on a wide screen five columns that take a dragged card, on a phone one column at a
time. `filters` holds the filters, the sort and the Done range that the board and the list share, as
a bar on a wide screen and a panel opened from Filtry on a phone. `tasks`, `people`, `groups` and
`settings` hold what the API returns and the pieces both views use to show it, such as a task's
deadline, labels and status panel. `list` is the list: one table on a wide screen and shorter rows
on a phone, subtasks under their parent and finished tasks in a section below. `task-details` is an
open task: a window over the view on a wide screen and the page itself on a phone, at a `?zadanie=`
address of the `_signed-in` route, so the back button closes it. `links` adds the tasks one blocks,
is blocked by or relates to, below the subtasks, and `comments` the discussion under them. A new
task opens the same view at `?zadanie=nowe` and keeps everything in the browser until it is created.
`account` holds one screen, which a later task fills in.

Every API call goes through `src/api/requests.ts`, which turns a 401 into a `SignedOutError` that
`main.tsx` answers by sending the person to sign in. The `_signed-in` route loads people, projects,
labels and settings for every screen, and each view's route loads the tasks, all with
`ensureQueryData`, so a screen reads them with `useSuspenseQuery` and has no loading state.

The app installs as a PWA from `public/manifest.webmanifest`. Its icons in `public` are the logo's
five bars on the brand's deep blue, rendered once to PNG; redraw them if the logo changes.

## Routing

`src/routing/routeTree.gen.ts` is generated from `src/routes` and committed, so a fresh clone
typechecks before Vite has run — never edit it. `src/routing/router-register.d.ts` is what makes
`<Link to>` reject a path that does not exist.

Routes under `src/routes/_signed-in/` need a session: the pathless `_signed-in` route sends anyone
without one to `/sign-in`, so a new screen behind sign-in only has to go there.

## Translations

User-facing text comes from `<domain>/locales/<locale>.json` through `t()`. Keys are typed, so a
missing one fails `type:check` instead of rendering itself. Polish is the only locale.

## Calling the API

The app calls the API at `/api` on its own origin, and something in front of it forwards those
requests: Vite's proxy in development, to `API_ORIGIN` or `http://localhost:3000`, and once deployed
the rewrite in `vercel.ts`, which CI points at the API it deployed with the app. Same-origin calls
keep the session cookie first-party, so no setting differs between environments in the app itself.
