import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { learningSequence } from '../shared/catalog.js';
import { practice } from '../shared/practice.js';
import { powerChecks } from '../shared/powershell.js';
import { assess, catalog, dashboard, finishAttempt, targets } from '../server/academy.js';
import { createPowerShellLab } from '../server/powershell-lab.js';
import { evaluateLab, initialState, replay } from '../shared/simulator.js';

import { scenarios, term, edit, open, merge } from './fixtures/scenarios.js';

test('katalog hanya mengirim soal dan pilihan, dengan 18 materi dan lima misi', () => {
  assert.equal(catalog.lessons.length, 18);
  assert.equal(catalog.missions.length, 5);
  assert.ok(catalog.lessons.every((lesson) => lesson.questions.length === 2));
  assert.ok(
    catalog.lessons.every((lesson) =>
      lesson.questions.every((question) => !Object.hasOwn(question, 'correct')),
    ),
  );
});

test('setiap bacaan punya pengantar dan bagian yang dapat dinavigasi', () => {
  for (const { id, body } of catalog.lessons) {
    assert.ok(body.split(/\s+/).length >= 220, id);
    const [intro, ...sections] = body.split(/\r?\n(?=## )/);
    assert.ok(intro.trim() && sections.length >= 4, id);
    assert.ok(
      sections.every((section) => /^## [^\n]+\n\s*\S/.test(section)),
      id,
    );
  }
});

test('silabus menempatkan misi setelah materi bab dan setiap latihan punya instruksi', () => {
  const sequence = learningSequence(catalog).map((item) => item.id);
  assert.deepEqual(sequence.slice(0, 5), ['M01', 'M02', 'M03', 'MC01', 'M04']);
  assert.equal(sequence.at(-1), 'MC05');
  assert.equal(sequence.length, 23);
  for (const { id } of catalog.lessons) {
    const item = practice[id];
    assert.ok(item.title && item.context && item.takeaway, id);
    assert.ok(item.instructions.length >= 2 && item.instructions.length <= 3, id);
  }
});

for (const [id, target] of targets) {
  test(id + ' lulus dengan aksi dan jawaban yang tepat', () => {
    const answers = (target.questions ?? []).map((question) => question.correct);
    assert.equal(evaluateLab(initialState(id)).passed, false);
    const result = assess(target, { version: catalog.labVersion, answers, actions: scenarios[id] });
    assert.equal(result.passed, true, result.error ?? result.lab?.feedback);
  });
}

test(
  'semua materi dan misi dapat diselesaikan dengan PowerShell dan Git asli',
  {
    skip: process.env.ACADEMY_TEST_POWERSHELL !== '1',
    timeout: 180_000,
  },
  async (t) => {
    const lab = await createPowerShellLab();
    assert.ok(lab, 'Pasang PowerShell 7 dan Git di PATH.');
    t.after(() => lab.close());
    const learner = 'curriculum-check';

    for (const [id, actions] of Object.entries(scenarios)) {
      await t.test(id, async () => {
        let { state } = await lab.start(learner, id);
        assert.equal((await lab.evaluate(learner, id)).passed, false);
        const run = async (command) => {
          const result = await lab.command(learner, command, id);
          assert.equal(result.exitCode, 0, command + '\n' + result.output);
          state = result.state;
        };
        const extra = powerChecks[id]?.command;
        if (extra && id !== 'M15') await run(extra);
        for (const action of actions) {
          if (action.kind === 'terminal') {
            await run(action.command);
            continue;
          }
          const value =
            state.fixtureIds?.[action.value] ??
            (action.value === 'ba00001' ? state.refs[state.branch] : action.value);
          ({ state } = await lab.action(
            learner,
            id,
            action.kind === 'select' ? { ...action, value } : action,
          ));
          if (id === 'M15' && action.kind === 'merge') await run(extra);
        }
        const result = await lab.evaluate(learner, id);
        assert.equal(result.passed, true, result.feedback);
      });
    }
  },
);

test('perintah shell ditolak dan commit dengan dua file gagal memenuhi target L06', () => {
  const injected = replay('M06', term('git status; echo keliru'));
  assert.equal(injected.output.at(-1).error, true);
  const extraFile = replay('M06', term('git add .', 'git commit -m "Semua file"'));
  assert.equal(evaluateLab(extraFile).passed, false);
});

test('merge conflict tetap butuh staging meski siswa memilih isi HEAD', () => {
  const state = replay('M18', [
    edit('README.md', initialState('M18').index['README.md']),
    ...term('git commit'),
  ]);
  assert.ok(state.mergeParent);
  assert.equal(evaluateLab(state).passed, false);
});

test('membaca README sebelum merge tidak menjadi bukti hasil merge', () => {
  assert.equal(evaluateLab(replay('M15', [open('README.md'), merge])).passed, false);
});

test('misi terkunci, XP hanya sekali, dan pergantian hari memakai WIB', () => {
  const now = new Date('2026-11-29T16:59:00.000Z');
  const tomorrowWib = new Date('2026-11-29T17:01:00.000Z');
  const result = { passed: true };
  const mission = targets.get('MC01');
  assert.deepEqual(finishAttempt(undefined, mission, result, now).missing, ['M01', 'M02', 'M03']);
  const first = finishAttempt(undefined, targets.get('M01'), result, now);
  assert.equal(first.award, 25);
  const retry = finishAttempt(first.record, targets.get('M01'), result, tomorrowWib);
  assert.equal(retry.award, 0);
  assert.deepEqual(retry.record.studyDays, ['2026-11-29']);
  const second = finishAttempt(retry.record, targets.get('M02'), result, tomorrowWib);
  const third = finishAttempt(second.record, targets.get('M03'), result, tomorrowWib);
  const cleared = finishAttempt(third.record, mission, result, tomorrowWib);
  assert.equal(cleared.award, 50);
  assert.deepEqual(dashboard(cleared.record, tomorrowWib), {
    completed: ['M01', 'M02', 'M03', 'MC01'],
    badges: ['C01'],
    streak: 2,
    xp: 125,
    lastTarget: 'MC01',
  });
});

test(
  'API lokal menjalankan perjalanan lengkap sampai verifikasi sertifikat',
  { timeout: 25_000 },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), 'branch-academy-test-'));
    const reviewKey = randomUUID();
    const usePowerShell = process.env.ACADEMY_TEST_POWERSHELL === '1';
    const child = spawn(process.execPath, ['server/index.js'], {
      env: {
        ...process.env,
        PORT: '0',
        ACADEMY_MODE: 'local',
        K_SERVICE: '',
        ACADEMY_PUBLIC_ORIGIN: '',
        ACADEMY_LOCAL_FILE: join(dir, 'learners.json'),
        ACADEMY_LOCAL_REVIEW_KEY: reviewKey,
        ACADEMY_POWERSHELL: usePowerShell ? '1' : '',
        TEMP: dir,
        TMP: dir,
        TMPDIR: dir,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const closed = once(child, 'close');
    let stderr = '';
    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    t.after(async () => {
      child.kill();
      await closed;
      await rm(dir, { recursive: true, force: true });
    });
    const origin = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', () => reject(new Error(stderr || 'Server tes berhenti.')));
      let output = '';
      child.stdout.on('data', (data) => {
        output += data.toString();
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url) resolve(url);
      });
    });
    let cookie;
    async function send(
      path,
      {
        data,
        learner = true,
        reviewer = false,
        status = 200,
        binary = false,
        powershell = false,
        requestOrigin,
      } = {},
    ) {
      const response = await fetch(origin + '/api/v1' + path, {
        method: data ? 'POST' : 'GET',
        headers: {
          ...(cookie && learner ? { Cookie: cookie } : {}),
          ...(data ? { 'Content-Type': 'application/json' } : {}),
          ...(reviewer ? { 'X-Local-Review-Key': reviewKey } : {}),
          ...(powershell ? { 'X-Branch-PowerShell': '1' } : {}),
          ...(requestOrigin ? { Origin: requestOrigin } : {}),
        },
        body: data ? JSON.stringify(data) : undefined,
      });
      if (learner && response.headers.has('set-cookie'))
        cookie = response.headers.get('set-cookie').split(';')[0];
      const value = binary ? Buffer.from(await response.arrayBuffer()) : await response.json();
      assert.equal(response.status, status, path + (value?.error ? ': ' + value.error : ''));
      return value;
    }
    const first = await send('/account');
    assert.equal(first.eligible, false);
    assert.notEqual((await send('/account', { learner: false })).reviewCode, first.reviewCode);
    const profile = await send('/account/profile', {
      data: { nickname: 'Rani Pratama', experience: 'baru' },
    });
    assert.equal(profile.profile.onboarded, true);
    await send('/reviewer/queue', { status: 403 });
    await send('/account/certificate', { data: { name: 'Rani Pratama' }, status: 409 });

    const quizAnswers = targets.get('M01').questions.map((question) => question.correct);
    const previewData = {
      version: catalog.labVersion,
      answers: quizAnswers,
      actions: scenarios.M01,
    };
    const preview = await send('/attempts/M01?preview=1', { data: previewData, learner: false });
    assert.equal(preview.passed, true);
    assert.equal(preview.official, false);
    assert.equal(preview.award, 0);
    await send('/attempts/M02?preview=1', { data: previewData, learner: false, status: 403 });
    await send('/attempts/M01', {
      data: { ...previewData, version: catalog.labVersion + 1 },
      status: 409,
    });
    await send('/attempts/M01', {
      data: { ...previewData, actions: [{ kind: 'select', key: '__proto__', value: 'test' }] },
      status: 400,
    });
    const lockedMission = await send('/attempts/MC01', {
      data: { version: catalog.labVersion, answers: [], actions: scenarios.MC01 },
      status: 409,
    });
    assert.deepEqual(lockedMission.missing, ['M01', 'M02', 'M03']);
    const quiz = await send('/attempts/M01?phase=quiz', {
      data: { answers: quizAnswers, version: catalog.labVersion },
    });
    assert.equal(quiz.passed, true);
    assert.equal(quiz.official, false);
    assert.equal(quiz.lab, null);
    const lab = await send('/attempts/M01?phase=lab', {
      data: { actions: scenarios.M01, version: catalog.labVersion },
    });
    assert.equal(lab.lab.passed, true);
    assert.equal(lab.official, false);
    assert.deepEqual(lab.questions, []);
    assert.equal((await send('/progress')).xp, 0);

    if (usePowerShell) {
      await send('/powershell/start', { data: {}, status: 403 });
      await send('/powershell/start', {
        data: {},
        powershell: true,
        requestOrigin: 'https://example.invalid',
        status: 403,
      });
      const started = await send('/powershell/start', {
        data: {},
        powershell: true,
        requestOrigin: origin,
      });
      assert.match(started.version, /^PowerShell 7/);
      const run = (command) => send('/powershell/command', { data: { command }, powershell: true });
      await run('git add README.md');
      assert.equal((await run('git commit -m "Perbaiki README"')).exitCode, 0);
      const answers = targets.get('M06').questions.map((item) => item.correct);
      const data = { version: catalog.labVersion, answers, actions: [], mode: 'powershell' };
      assert.equal((await send('/attempts/M06', { data, powershell: true })).award, 25);
      assert.equal((await send('/attempts/M06', { data, powershell: true })).award, 0);
    } else {
      await send('/powershell/start', { data: {}, powershell: true, status: 404 });
    }

    for (const [id, target] of targets) {
      const data = {
        version: catalog.labVersion,
        answers: (target.questions ?? []).map((item) => item.correct),
        actions: scenarios[id],
      };
      const outcome = await send('/attempts/' + id, { data });
      assert.equal(outcome.passed, true, id);
      if (id === 'M01') assert.equal((await send('/attempts/' + id, { data })).award, 0);
    }
    const eligible = await send('/account');
    assert.equal(eligible.eligible, true);
    assert.equal((await send('/progress')).xp, 700);
    const reviewerRoute = '/reviewer/learners/' + eligible.reviewCode;
    await send(reviewerRoute + '/assignment', {
      learner: false,
      reviewer: true,
      data: {
        issue: 'https://github.com/academy/web-klub/issues/4',
        title: 'Lengkapi README',
        base: 'main',
        criteria: 'Tambahkan petunjuk instalasi.',
      },
    });
    const submit = (attemptId, url = 'https://github.com/academy/web-klub/pull/6', status = 200) =>
      send('/account/final-submissions', { data: { attemptId, url, username: 'rani' }, status });
    await submit(randomUUID(), 'https://github.com/other/project/pull/6', 400);
    const firstId = randomUUID();
    await submit(firstId);
    assert.equal((await submit(firstId)).finalTask.submissions.length, 1);
    await submit(firstId, 'https://github.com/academy/web-klub/pull/7', 409);
    const queue = await send('/reviewer/queue', { learner: false, reviewer: true });
    assert.equal(queue.length, 1);
    assert.equal(queue[0].code, eligible.reviewCode);
    const decide = (data, status = 200) =>
      send(reviewerRoute + '/decision', { learner: false, reviewer: true, data, status });
    await decide({ submissionId: firstId, decision: 'approved' }, 400);
    await decide({
      submissionId: firstId,
      decision: 'revision',
      notes: 'Tambah npm install di README.',
    });
    assert.equal((await send('/account')).finalTask.status, 'revision');
    const nextId = randomUUID();
    await submit(nextId);
    await decide({
      submissionId: nextId,
      decision: 'approved',
      checks: { repository: true, author: true, merged: true, base: true, criteria: true },
    });
    assert.equal((await send('/progress')).xp, 800);

    const [a, b] = await Promise.all([
      send('/account/certificate', { data: { name: 'Rani Pratama' } }),
      send('/account/certificate', { data: { name: 'Rani Pratama' } }),
    ]);
    assert.equal(a.certificate.code, b.certificate.code);
    const verification = await send('/certificates/' + a.certificate.code, { learner: false });
    assert.equal(verification.name, 'Rani Pratama');
    assert.equal(Object.hasOwn(verification, 'proof'), false);
    await send('/account/certificate/pdf', { learner: false, status: 404 });
    const pdf = await send('/account/certificate/pdf', { binary: true });
    assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
    if (process.env.ACADEMY_TEST_PDF) await writeFile(process.env.ACADEMY_TEST_PDF, pdf);
  },
);
