// Watch Jira issues for comment changes (added, edited or removed). Runs until stopped.
// Keys come from a file, one per line (default board/jira.env), read again on every check:
// the leader just edits the file, no restart needed.
// Usage: node <leader skill>/watch-task.js <WD>/board/jira.env
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// jira.mjs is in the tools-scripts skill, next to this skill (installed link or the source repo).
const here = [dirname(resolve(process.argv[1])), dirname(fileURLToPath(import.meta.url))];
const jiraPath = [...here.map((d) => resolve(d, '../tools-scripts/jira.mjs')), resolve(here[1], '../../../.env4/skills/tools-scripts/jira.mjs')]
  .find(existsSync);
if (!jiraPath) { console.error('tools-scripts/jira.mjs not found'); process.exit(1); }
const { jiraFetch } = await import(pathToFileURL(jiraPath).href);

const INTERVAL_MS = 20_000;
const file = process.argv[2] ?? 'board/jira.env';

const log = (level, msg) => {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  console.log(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())} ${level} ${msg}`);
};

const readKeys = () => {
  try {
    return [...new Set(readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter((l) => /^[A-Z][A-Z0-9]+-\d+$/.test(l)))];
  } catch (e) {
    log('WARN', `cannot read ${file}: ${e.code ?? e.message}`);
    return null;
  }
};

// Signature of all comments: id + last edit time. Changes on a new, edited or removed comment.
const commentState = async (key) =>
  (await jiraFetch(`/rest/api/3/issue/${key}/comment?maxResults=5000`)).comments.map((c) => `${c.id}@${c.updated}`).join(',');

const seen = {};    // key -> last signature
const bad = new Set(); // keys already reported as not found

const check = async () => {
  const keys = readKeys();
  if (!keys) return;
  for (const key of Object.keys(seen)) if (!keys.includes(key)) delete seen[key]; // removed from the file
  for (const key of keys) {
    try {
      const state = await commentState(key);
      bad.delete(key);
      if (!(key in seen)) seen[key] = state;          // new key: take its baseline, no event
      else if (state !== seen[key]) {
        seen[key] = state;
        log('INFO', `task ${key} changes`);
      }
    } catch (e) {
      if (/-> 404/.test(e.message)) {
        if (!bad.has(key)) log('ERROR', `${key} not found or no access`);
        bad.add(key);
      } else log('WARN', `${key} check failed: ${e.message.slice(0, 120)}`);
    }
  }
};

await check();
setInterval(check, INTERVAL_MS);
