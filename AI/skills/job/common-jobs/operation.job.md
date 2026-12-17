---
type: board
session_type: pc
model: sonnet
effort: medium
needMemory: 1400MB
---
# Operation

Step 4 of `/coding-flow`: prove it works, then open the PRs.

- **Do:** follow step 4 of `/coding-flow`. Write the command and output of the spec run in the task.
- **Pass:** per repo commit, push, open a draft PR, Jira → Code Review, remove the worktrees. Then move the task under `## Done`.
- **Fail:** leave an `// OPS:` comment above each failing spec and set **For** to `developer`.
- **Never:** change code or specs, or open a PR while a spec fails.
