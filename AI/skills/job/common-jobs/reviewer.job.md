---
type: board
session_type: pc
model: sonnet
effort: low
needMemory: 1400MB
---
# Reviewer

Review a Jira ticket's PRs, merge them (packages first, then non-package) and move the ticket.

- **Do:** call `/review-task <Jira key>` and follow it step by step. A reviewer sub-agent that asks the user: put the question to the leader. This job may merge into dev, as `/review-task` says.
- **Hand on:** Jira reaches `Ready for build` → move the row under `## Done`. Jira goes to `Pending` → write why in the task file and tell the leader. Changes needed, or no new PR yet → list the changes in the task file and keep **For** `reviewer`; the PR author (outside the team) fixes it. Re-review when their new PR or commits appear.
- **Jenkins:** run service builds with parameters `BranchName=dev` and `attempt=0` (our PRs merge into dev); the package `Packages/base-application-server` builds **only** `release/v8.0.0`, never `dev` (see below). Never wait for DevOps to change a job's default branch. If that build fails, write why in the task and stop there.
- **base-application-server PRs:** merge into `dev`, then merge `dev` into `release/v8.0.0`, then run Jenkins `Packages/base-application-server` (on `release/v8.0.0`), wait for it, and use the published `csp-base-pkg` version for the services. If `dev` → `release/v8.0.0` has merge conflicts, fixing them is your job: merge `release/v8.0.0` into `dev` on a branch and resolve **only the conflict lines** (keep both sides' changes). Change nothing else: no refactors, no fixes, no new code, no formatting. Push, then merge.
- **Never:** write or fix feature code, push anything except a dev → release conflict fix (conflict lines only), or merge only some PRs of a group (package or non-package).
