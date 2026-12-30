# @planista/backend

The API: [Hono](https://hono.dev) over Postgres through [Drizzle](https://orm.drizzle.team), run on
Node locally and as a [Neon](https://neon.com) Function in production.

`src/app.ts` is the app. `src/main.ts` serves it with `@hono/node-server` on `PORT`, 3000 unless
set; `src/function.ts` hands it to Neon, configured in `neon.ts`. Every route sits under `/api`:
`GET http://localhost:3000/api/health` answers `{ "status": "ok" }` once the database does.

`src/db` connects to `DATABASE_URL`, and each domain declares its tables in `db/*-table.ts`. Locally
`pnpm dev` starts Postgres from `compose.yaml`, on port 5442 (the e2e suite's on 5443), and reads
`.env.development`; Neon supplies `DATABASE_URL` in production.

## Auth

[Better Auth](https://better-auth.com), run inside this API rather than as a hosted service, so
users live in our own Postgres. It offers email and password only. `src/auth/auth-server.ts`
configures it, `src/auth/db` holds its tables, and every route under `/api/auth` is its own.

Sign-up is turned off in Better Auth itself, so `/api/auth/sign-up/email` refuses everyone. The app
sends no email, so there is no email confirmation or password reset either.

People stay signed in until they sign out: a session lasts 400 days, the longest a browser keeps a
cookie, and every day of use pushes its expiry forward.

### Accounts

Accounts are made in advance, and passwords changed, by the developer with one script:

```sh
pnpm account:set --email ada@example.com --password '…' --name Ada   # creates the account
pnpm account:set --email ada@example.com --password '…'              # changes its password
```

It reads `.env.development`, so it works on the local database as it is. For a deployed database,
pass that database's `DATABASE_URL` in front of it. Changing a password signs that person out
everywhere.

### Origins

The browser never calls this API across origins. The web app proxies `/api` to it — Vite in
development, a rewrite in `apps/web/vercel.ts` once deployed — so the session cookie belongs to the
web app's origin and is first-party, which Safari insists on. That is also why the API has no CORS,
and why `WEB_ORIGIN`, the web app's address, is the base URL Better Auth signs in on.

| Variable             | What it is                                                        |
| -------------------- | ----------------------------------------------------------------- |
| `WEB_ORIGIN`         | The web app's address, through which the browser reaches this API |
| `BETTER_AUTH_SECRET` | Signs sessions; changing it signs everyone out                    |

Locally `.env.development` holds a secret of its own; `pnpm setup:auth` sets the deployed one.

## API

Every route sits behind `signedIn`, which answers 401 without a session. Requests are checked with
[zod](https://zod.dev) through `validate` in `src/validation`, which answers 400 with
`{ code: 'INVALID', issues }`. A rule a request breaks answers with its own `code`, such as
`NAME_TAKEN` or `LOOP`, so the web app can say what went wrong.

| Domain         | Routes                    | What it holds                                                                |
| -------------- | ------------------------- | ---------------------------------------------------------------------------- |
| `src/people`   | `/people`, `/people/me`   | Everyone's name and avatar colour; each person's own colour and sort         |
| `src/settings` | `/settings`               | The shared Done setting, one row for everyone                                |
| `src/groups`   | `/projects`, `/labels`    | Named groups with a colour the app assigns, unique whatever the case         |
| `src/tasks`    | `/tasks`                  | Tasks and subtasks, their labels and repeat schedule                         |
| `src/comments` | `/tasks/:taskId/comments` | Comments, which only their author changes                                    |
| `src/links`    | `/tasks/:taskId/links`    | "Blocks" and "relates to" links, read from either task, never forming a loop |

`GET /tasks` returns every task and subtask at once, with label ids and comment counts: two people's
tasks are few, and the web app filters and sorts them. A subtask leaves its project, labels and
repeat empty, since it takes them from its parent.

## Migrations

1. Change a table, then run `pnpm db:generate --name <what-changes>` here to write the SQL into
   `drizzle/`, and commit it.
2. `pnpm dev` applies it locally; CI applies it to Neon before deploying the API.

Generated SQL can be edited before it is committed.
