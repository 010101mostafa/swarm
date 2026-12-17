---
name: job
description: "Create or update a job file in Workspace/[env-name]/jobs/[job].job.md: a short, job-specific brief (what to take, which skill to call, how to hand on, limits) that a Character runs with /character-mode. Use when the user says job or job file. Only creates job files; it does not start anything."
model: sonnet
---

# Job

- You write **job files**: one short file per job, at `Workspace/<env-name>/jobs/<job>.job.md`, through the Microsoft 365 connector (`sharepoint_*` tools).
- **Links:** name a cloud file with its clean OneDrive web link: `https://efileecm-my.sharepoint.com/personal/mostafa_safwat_contellect_com/Documents/Workspace/<env-name>/<path>?web=1` (spaces as `%20`). The `?web=1` opens the file in the browser. Never use a download link (`download=1`, `/_layouts/15/download.aspx`) or a link with the `onedrive.aspx?id=` form.
  - `WD/` is the folder this session started in (`./`), not a real folder. Never create one named `WD`.
- A Character runs a job with [character-mode](../character-mode/SKILL.md).
  - Char-mode already says how to start (the leader gives the task), work and hand on a task.
  - **So a job file says only what is special about this job.**
- Never:
  - do the job yourself
  - change project code
  - start a Character (that is the leader's work)

## Write a job

- Follow [example.reviewer.job.md](example.reviewer.job.md).
- A job file has:
  - front matter: `type`, `session_type`, `model`, `effort`, and `needMemory` only when `session_type: pc`
  - a title
  - one line on what the job is for
  - only the bullets that apply:
    - **Take:** only for a special order or limit. A Character already takes open tasks whose **For** is its job.
    - **Do:** which skill to call (`/skill-name`), plus what this job adds.
    - **Hand on:** when to move the task to `done.table.md`, and when to set **For** to the next job. The next jobs must be the arrows out of this job in `Workspace/<env-name>/jobs/workflow.mermaid.md`.
    - **Never:** what this job must not do.

## Front matter

- Pick the **cheapest row that can do the job**.
- Example:
  ```
  ---
  type: board
  session_type: pc
  model: haiku
  effort: low
  needMemory: 350MB
  ---
  ```
- **`type`:**
  - `board`: takes tasks from `WD/board/` (default).
  - `cron`: repeats on a timer, takes no tasks (see Cron jobs).
- **Model and effort:**

| Kind | Examples | Model | Effort |
|---|---|---|---|
| simple | greetings, notes, copying, small edits | `haiku` | `low` |
| simple, needs thought | short plans, simple checks | `haiku` | `medium` |
| normal | code, tests, QC, review | `sonnet` | `medium` |
| normal, needs thought | tricky bugs, bigger changes, careful review | `sonnet` | `high` |
| hard (~1% of tasks) | only when no smaller model can: big design, or a task `sonnet` failed twice | `opus` | `low` |

  - Opus almost never.
  - The leader moves one Character up for a hard task, never the whole job.
- **`session_type`:** where a Character of this job runs.
  - `pc`: a Claude session on a PC. Needed for code: clones, worktrees, builds, tests. The default.
  - `cloud`: a Claude cloud session. No local disk: it works only through OneDrive and the connectors (Jira, Bitbucket). Use it for jobs that only read, write `.md` results or update Jira.
- **`needMemory`:** only for `session_type: pc`; **leave it out for `cloud`** (a cloud agent uses no memory on our machines). What one Character of this job uses on this machine (the model runs elsewhere).
  - `350MB`: only `claude`
  - `1400MB`: + builds, tests, `pnpm`
  - `2400MB`: + a browser (Playwright, `/e2e`)
  - The leader raises it when it measures more.

## Cron jobs

- Work that repeats on a timer, with no task in `WD/board/` (watch logs, check PRs).
- Follow [example.cron.job.md](example.cron.job.md):
  - `type: cron`
  - **Every:** time between rounds (`5m`, `1h`).
  - **Do:** what one round does. New work goes to `/board`.
  - **Never:** limits. No **Take**, no **Hand on**.
- The leader keeps **exactly one** Character Active for it.

## Rules

- **Short.** Usually 5–10 lines.
  - Never repeat character-mode (no "Each run", check-in or check-out).
- **Call skills, don't copy them.** Write `call /review-task`.
- **Job, not person.** Name the file after the job (`reviewer.job.md`).
  - Many Characters can share one job.
- **Update, don't duplicate.** If the file exists, update it.
- **Fit the team.** Read `Workspace/<env-name>/jobs/` and `Workspace/<env-name>/jobs/workflow.mermaid.md` first so handoffs match. A new job or a new handoff: add its box and arrows to the workflow file too (example: [example.workflow.mermaid.md](../board/example.workflow.mermaid.md)). Missing: create it.
  - If the next job has no file yet, say so.
- **Don't ask for small details.** Decide and say so in one line.
- **Use `pnpm`, not `npm`/`npx`.** Any install, build, test or run command a job names uses `pnpm` (`pnpm dlx` for one-off tools, `pnpm exec` for installed ones). Never install in a worktree.
- If the user gives a task ("make a job to fix the login bug"):
  - write the job for that kind of work
  - suggest `/board` for the task

## Reply

- 1–2 lines: the file path, and what the job takes and hands on.
