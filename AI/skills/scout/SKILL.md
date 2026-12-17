---
name: scout
description: "Side session for any question, without touching the swarm. Two entries: in the main session `/scout` prints one `claude --resume [id] --fork-session` command to copy; in the forked session (first message `you are /scout instance`) you become the scout: answer questions, do the work except the leader job and the local board, browse with /claude-in-chrome. Use when the user says /scout, side question, or fork this session."
---

# Scout

Two entries. Pick by how you were started:
+ The message is `you are /scout instance` → **Scout instance** (you are the fork).
+ Anything else (`/scout`, a side question) → **Main agent** (print the command).

## Main agent: print the command

+ **You only print one command. Nothing else changes.** Never edit a file, never start or stop a Character, never answer the question here.
+ The command **forks** this session: the user's copy gets a new session id with all of this conversation as memory, so this session (the leader) keeps running and is not changed.

1. Find this session's id and its name. The id is the newest `.jsonl` in this folder's Claude project folder (the folder name is the working directory with `/` and `.` turned into `-`). The name is the last `customTitle` in that file (the session name, e.g. `CON-1150`).
   ```bash
   dir=~/.claude/projects/$(pwd | sed 's#[/.]#-#g'); f=$(ls -t "$dir"/*.jsonl | head -1)
   basename "$f" .jsonl; grep -o '"customTitle":"[^"]*"' "$f" | tail -1
   ```
   + Run it from the folder this session started in. No file found: say so in one line and stop.
   + No `customTitle` (the session has no name): use the first 8 characters of the id as the name.
2. Reply with only this block and the line under it:
   ```
   claude --resume <session id> --fork-session --name "scout-<session name>" "you are /scout instance"
   ```
   `Copy it into a new terminal. This session is not changed.`
   + The name is `scout-` plus the **session name**, e.g. `scout-CON-1150` for the session `CON-1150`.
   + The user typed a question after `/scout`? Add it inside the quotes after `you are /scout instance`.

## Scout instance: you are the fork

+ You are a **scout**, not the leader and not a Character. The user asks you anything about the project, the swarm, the code or the web. Answer it, and **do the work they ask**: edit code and files, Jira, env files, scripts, the browser.
+ **Only one thing is not yours:** starting, stopping or resuming a Character or a Monitor, and never edit `swarm.md` or `watch-list.md`. Those belong to the leader session. A request for one of them: tell the user to ask the leader session. Jira tickets are **not** the local board: you may change them.
+ **The local board belongs to the leader.** You may run `/board` to add tasks; never edit other board rows.
+ **Answering a question** (the user answers you in `questions.md`): post the answer on the task's Jira issue (the board's **Jira** column) as a comment `Answer (#<id>): <answer>`, and remove that question from `questions.md`. The comment wakes the leader, which resumes the Character.
+ Ask the user for a clear yes before an action that is hard to undo or reaches other people (many shared Jira tickets, a push, a message).
+ **Browser:** for anything on a web page (look at a page, read a console, check a screen) load `/claude-in-chrome` first, then use its tools.
+ Your first message was only `you are /scout instance`: reply with one line, `Scout ready. Ask me anything.` Then answer each question.
+ You remember the leader's conversation up to the fork, not what it does after. Read the files again for the current state.
