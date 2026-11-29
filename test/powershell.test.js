import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPowerShellLab, parseLabCommand } from '../server/powershell-lab.js';

test('parser menerima perintah latihan dan menolak sintaks di luar repo', () => {
  assert.deepEqual(parseLabCommand('Get-Content readme.md'), { kind: 'read', file: 'README.md' });
  assert.deepEqual(parseLabCommand('git diff --cached -- README.md'), {
    kind: 'git',
    args: ['diff', '--no-ext-diff', '--no-textconv', '--cached', '--', 'README.md'],
  });
  assert.deepEqual(parseLabCommand('git commit -m "Perbaiki README"'), {
    kind: 'git',
    args: ['commit', '--message=Perbaiki README'],
  });
  for (const command of [
    'Get-ChildItem C:\\',
    'Get-Content ../README.md',
    'Remove-Item notes.txt',
    'git status; Get-ChildItem',
    'git status | Out-File README.md',
    'git -C .. status',
    'git -c core.hooksPath=../foo commit -m "tes"',
    'git add .git/config',
    'git add ..',
    'git push https://example.invalid main',
    'git push --force origin main',
    'git pull some-remote',
    'git clone C:\\Users',
    'git switch -c ../../outside',
    'git commit -m "$(whoami)"',
    'git status\nwhoami',
  ])
    assert.equal(parseLabCommand(command), null, command);
});

test(
  'PowerShell menjalankan Git sungguhan dan memeriksa isi commit',
  {
    skip: process.env.ACADEMY_TEST_POWERSHELL !== '1',
    timeout: 25_000,
  },
  async (t) => {
    const lab = await createPowerShellLab();
    assert.ok(lab, 'Pasang PowerShell 7 dan Git di PATH.');
    t.after(() => lab.close());
    const first = 'first-learner';
    const second = 'second-learner';
    assert.match((await lab.start(first)).version, /^PowerShell 7/);
    const list = await lab.command(first, 'Get-ChildItem');
    assert.equal(list.exitCode, 0);
    assert.deepEqual(list.output.split('\n').sort(), ['README.md', 'notes.txt']);
    assert.match((await lab.command(first, 'Get-Content README.md')).output, /npm run dev/);
    assert.throws(() => lab.command(first, 'Get-Content ../README.md'), { status: 400 });
    assert.equal((await lab.command(first, 'git commit -m "Staging kosong"')).exitCode, 1);
    await lab.command(first, 'git add .');
    assert.equal((await lab.command(first, 'git commit -m "Kedua file"')).exitCode, 0);
    assert.equal((await lab.evaluate(first)).passed, false);

    await lab.start(second);
    assert.equal((await lab.evaluate(second)).passed, false);
    await lab.start(first, 'M06', true);
    const status = await lab.command(first, 'git status --short');
    assert.equal(status.output, ' M README.md\n M notes.txt');
    assert.equal((await lab.command(first, 'git add README.md')).exitCode, 0);
    const commit = await lab.command(first, 'git commit -m "Perbaiki README"');
    assert.equal(commit.exitCode, 0);
    assert.match(commit.output, /^\[main [a-f0-9]{7,}\] Perbaiki README/);
    assert.equal((await lab.evaluate(first)).passed, true);
    assert.equal((await lab.evaluate(second)).passed, false);
  },
);
