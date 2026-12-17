// watch-pr (GitHub only, needs `gh`; for Bitbucket use watch-bb-pr.js): print one line each time a PR gets a new commit or comment. Never ends (persistent watch).
// Written by a Character, saved as WD/.scripts/watchPR-<task>.js, listed in WD/board/watch-list.md.
// Usage: node watchPR-23.js <owner/repo> <pr number> <agent-slug> <task id>      Needs `gh` logged in (or GH_TOKEN in the environment).
// Line style: <date> <LEVEL> [<agent-slug>] message
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const [repo, pr, slug, task] = process.argv.slice(2);
const stateFile = new URL(`./watchPR-${task}.state`, import.meta.url);   // last seen counts, so a restart never repeats a line
const log = (level, text) => console.log(`${new Date().toISOString().slice(0, 19).replace('T', ' ')} ${level} [${slug}] ${text}`);
const count = path => Number(execFileSync('gh', ['api', '--paginate', '--jq', 'length', path], { encoding: 'utf8' }).trim().split('\n').map(Number).reduce((a, b) => a + b, 0));
const read = () => { try { return JSON.parse(readFileSync(stateFile, 'utf8')); } catch { return null; } };

for (let last = read(); ; await sleep(120_000)) {
  try {
    const now = {
      commits: count(`repos/${repo}/pulls/${pr}/commits`),
      comments: count(`repos/${repo}/pulls/${pr}/comments`) + count(`repos/${repo}/issues/${pr}/comments`),
    };
    if (last && (now.commits !== last.commits || now.comments !== last.comments)) log('INFO', `PR changes of task ${task}`);
    if (!last || now.commits !== last.commits || now.comments !== last.comments) writeFileSync(stateFile, JSON.stringify(now));
    last = now;
  } catch (e) {
    log('WARN', `check failed for task ${task}: ${String(e.message).split('\n')[0]}`);
  }
}
