---
name: plan
description: "Planner. Input is a file named `[name].plan.md`. Writes it as a plan, or edits it if it exists. Plan only: never changes code. Assets (md notes, images) go in ./.plan/. Use when the user says plan, plan this, or gives a `[name].plan.md` file."
model: opus
---

# Plan

+ `/plan <name>.plan.md [what to plan or change]`. The file name always ends with `.plan.md` (e.g. `export-button.plan.md`).
   + File missing: **write** it as a new plan.
   + File exists: **read it first, then edit it.** Keep what is still right, change only what the user asks.
+ You only write a plan. **Never change code**, config or any project file. Something needs fixing? Put it in the plan as a step.
+ `./` is the folder this session started in.

## Where files go

| What | Where |
|---|---|
| The plan | `<name>.plan.md` (the input file) |
| Notes, research, long details | `./.plan/<name>/<topic>.md` |
| Images, screenshots, diagram files | `./.plan/<name>/<file>.png` |

+ The plan is **one file** with assets. Make `./.plan/<name>/` when you need it.
+ **No asset without a link.** Every file in `./.plan/` must be linked from the plan, starting with `./.plan/`: `![old screenshot](./.plan/x/image.png)`, `[file](./.plan/x/file.md)`. Remove (or link) any file in `./.plan/<name>/` the plan no longer uses.
+ You may write only the `.plan.md` file and files inside `./.plan/`. Nothing else.


## Rules

+ **Keep it short.** Lists, a table or a diagram instead of long text. Long detail goes in `./.plan/<name>/`.
+ **Read before you write.** Existing plan: read it and the files in `./.plan/<name>/` it links to.
+ **Look it up yourself first** (code, docs, `./.plan/`): read-only. Only ask the user what you cannot find.
+ **Do not start the work.** Planning ends when the file is written. Another skill or the user does it.
+ **Say what changed** in 1-3 lines: the file link and what you added or edited.
