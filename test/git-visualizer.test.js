import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createGitDemo,
  editGitFile,
  gitScenarios,
  goalReached,
  runGitCommand,
} from '../shared/git-visualizer.js';
const run = (s, c) => {
  const r = runGitCommand(s, c);
  assert.equal(r.ok, true, r.output);
  return r.state;
};
test('typed add snapshots the file and commit preserves later unstaged edits', () => {
  const initial = createGitDemo('commit');
  assert.equal(runGitCommand(initial, 'git commit -m "Awal"').ok, false);
  const staged = run(initial, 'git add index.html');
  const edited = editGitFile(staged, 'Versi baru');
  const committed = run(edited, "git commit -m 'Pesan bebas'");
  assert.equal(committed.commits[0].content, initial.working);
  assert.equal(committed.working, 'Versi baru');
  assert.equal(committed.staged, null);
  assert.equal(initial.commits.length, 0);
  assert.match(runGitCommand(committed, 'git status').output, /Changes not staged/);
});
test('typed branch, edit, switch and fast-forward merge follow real state', () => {
  let s = createGitDemo('branch');
  s = run(s, 'git switch -c fitur');
  s = editGitFile(s, 'Judul baru');
  assert.equal(runGitCommand(s, 'git switch main').ok, false);
  s = run(s, 'git add .');
  s = run(s, 'git commit -m "Judul"');
  const featureContent = s.working;
  s = run(s, 'git switch main');
  assert.notEqual(s.working, featureContent);
  s = run(s, 'git merge fitur');
  assert.equal(s.working, featureContent);
  assert.equal(s.branches.main, s.branches.fitur);
  assert.equal(s.commits.length, 2);
});
test('remote changes only on explicit push; malformed commands cannot change state', () => {
  const s = createGitDemo('push');
  assert.equal(s.remote, 'C1');
  assert.equal(run(s, 'git push origin main').remote, 'C2');
  for (const command of [
    'git add missing.txt',
    'git switch missing',
    'git commit -m "unterminated',
    'rm -rf /',
    'git status; whoami',
    'git push https://example.com main',
  ]) {
    const result = runGitCommand(s, command);
    assert.equal(result.ok, false, command);
    assert.equal(result.state, s);
  }
  assert.equal(s.remote, 'C1');
});
test('guidance accepts custom commit messages and does not advance on typos or help', () => {
  const s = run(createGitDemo('commit'), 'git add index.html');
  const step = gitScenarios[0].steps[2];
  assert.equal(goalReached(step, runGitCommand(s, 'git commit -m "Pesanku sendiri"')), true);
  assert.equal(goalReached(step, runGitCommand(s, 'help')), false);
  assert.equal(goalReached(step, runGitCommand(s, 'git commmit')), false);
  assert.throws(() => editGitFile(s, ''));
  assert.throws(() => editGitFile(s, 'x'.repeat(2001)));
});
