---
type: cron
session_type: pc
model: haiku
effort: low
needMemory: 350MB
---
# Log watcher

Watch the app logs for new errors, and record each new one as a task.

- **Every:** 15m
- **Do:** read the last 15 minutes of `WD/.logs/app.log`. For each error not yet in `WD/board/`, call `/board` to record a bug for `developer`.
- **Never:** fix code, restart services, or record the same error twice.
