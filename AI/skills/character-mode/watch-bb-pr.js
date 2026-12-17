// watch-bb-pr: print one line each time a Bitbucket PR changes: new head commit, new comment, approval change, pipeline result, conflict state, merged or declined. Never ends (persistent watch).
// Written for a Character waiting on a PR; copy it to Workspace/<env-name>/scripts/watch-bb-pr-<task>.js and report it under WATCH. The leader runs it.
// Usage: node watch-bb-pr-23.js <workspace/repo | repo> <pr number> <agent-slug> <task id>
// Needs AI_BITBUCKET_USER_EMAIL, AI_BITBUCKET_API_TOKEN (and AI_BITBUCKET_DEFAULT_WORKSPACE when the repo has no workspace) in the environment. Standalone: it does not import tools-scripts.
// Line style: <date> <LEVEL> [<agent-slug>] message
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const [repoArg, pr, slug, task] = process.argv.slice(2);
const repo = repoArg.includes('/') ? repoArg : `${process.env.AI_BITBUCKET_DEFAULT_WORKSPACE}/${repoArg}`;
const base = `https://api.bitbucket.org/2.0/repositories/${repo}`;
const auth = `Basic ${Buffer.from(`${process.env.AI_BITBUCKET_USER_EMAIL}:${process.env.AI_BITBUCKET_API_TOKEN}`).toString('base64')}`;
const stateFile = new URL(`./watch-bb-pr-${task}.state`, import.meta.url);   // last seen state, so a restart never repeats a line
const log = (level, text) => console.log(`${new Date().toISOString().slice(0, 19).replace('T', ' ')} ${level} [${slug}] ${text}`);
const get = async url => {
  const res = await fetch(url, { headers: { Authorization: auth, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return res.json();
};
const read = () => { try { return JSON.parse(readFileSync(stateFile, 'utf8')); } catch { return null; } };

const snapshot = async () => {
  const pull = await get(`${base}/pullrequests/${pr}`);
  const comments = await get(`${base}/pullrequests/${pr}/comments?pagelen=1&fields=size`);
  const head = pull.source.commit.hash;
  let pipeline = null;
  try {
    const list = await get(`${base}/pipelines/?pagelen=1&sort=-created_on&target.commit.hash=${head}`);
    const p = list.values?.[0];
    pipeline = p ? `${p.state.name}${p.state.result ? `:${p.state.result.name}` : ''}` : null;
  } catch { /* pipelines may be off for the repo: no pipeline line */ }
  return {
    state: pull.state,
    head,
    destination: pull.destination.branch.name,
    comments: comments.size ?? 0,
    approvals: pull.participants.map(p => `${p.user.display_name}=${p.state ?? (p.approved ? 'approved' : '-')}`).sort().join(','),
    pipeline,
    conflicts: (await get(`${base}/pullrequests/${pr}/diffstat?pagelen=100&fields=values.status`)).values?.some(v => v.status === 'merge conflict') ?? false,
  };
};

for (let last = read(); ; await sleep(120_000)) {
  try {
    const now = await snapshot();
    if (last) {
      const changed = Object.keys(now).filter(k => now[k] !== last[k]).map(k => `${k}: ${last[k]} -> ${now[k]}`);
      if (changed.length) log('INFO', `PR ${pr} changes for task ${task}: ${changed.join('; ')}`);
    }
    writeFileSync(stateFile, JSON.stringify(now));
    last = now;
  } catch (e) {
    log('WARN', `check failed for task ${task}: ${String(e.message).split('\n')[0]}`);
  }
}
