import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commitLayout } from '../shared/graph.js';
import { returnPath, withReturn } from '../shared/navigation.js';
import { initialState, replay } from '../shared/simulator.js';
import { labVersion } from '../shared/catalog.js';
import { draftKey, readDraft } from '../src/drafts.js';
import { readStored, writeStored } from '../src/storage.js';

test('grafik commit mengikuti parent meski urutan data terbalik', () => {
  for (const id of ['M07', 'M11', 'M18']) {
    const commits = Object.fromEntries(Object.entries(initialState(id).commits).reverse());
    const { depth } = commitLayout(commits);
    for (const commit of Object.values(commits)) {
      for (const parent of commit.parents) {
        if (commits[parent]) assert.ok(depth.get(parent) < depth.get(commit.id), id);
      }
    }
  }
});

test('login menjaga tujuan dan tahap latihan tanpa mengizinkan redirect eksternal', () => {
  const destination = '/lab/M14#praktik';
  const login = withReturn('/masuk', destination);
  assert.equal(returnPath(new URL(login, 'https://academy.example').search), destination);
  assert.equal(returnPath('', '/lab/M01'), '/lab/M01');
  for (const next of [
    '//example.com',
    'https://example.com',
    '/masuk',
    '/mulai',
    '/verifikasi-email',
    '/lab/M01#other',
    '/%2fexample.com',
    '/lab/../masuk',
    '/lab/M01?x=1',
  ]) {
    assert.equal(returnPath('?lanjut=' + encodeURIComponent(next)), '/dashboard', next);
  }
});

test('draft memulihkan jawaban dan repo serta terpisah per siswa dan materi', (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  });
  t.after(() =>
    old ? Object.defineProperty(globalThis, 'localStorage', old) : delete globalThis.localStorage,
  );
  const lesson = { id: 'M06', questions: [{}, {}] };
  const draft = {
    version: labVersion,
    answers: [null, 1],
    mode: 'simulation',
    actions: [
      { kind: 'terminal', command: 'git add README.md' },
      { kind: 'terminal', command: 'git commit -m "Perbaiki README"' },
    ],
  };
  const key = draftKey('learner-a', lesson.id);
  assert.equal(writeStored(key, JSON.stringify(draft)), true);
  const restored = readDraft('learner-a', lesson);
  assert.deepEqual(restored, draft);
  assert.deepEqual(replay(lesson.id, restored.actions), replay(lesson.id, draft.actions));
  assert.equal(readDraft('learner-b', lesson), null);
  assert.equal(readDraft('learner-a', { ...lesson, id: 'M05' }), null);
  for (const value of [
    'bad-json',
    JSON.stringify({ ...draft, version: labVersion + 1 }),
    JSON.stringify({ ...draft, answers: [true, 1] }),
    JSON.stringify({ ...draft, mode: 'unknown' }),
    JSON.stringify({ ...draft, actions: [{ kind: 'select', key: '__proto__', value: 'test' }] }),
    JSON.stringify({ ...draft, actions: Array(81).fill(draft.actions[0]) }),
  ]) {
    writeStored(key, value);
    assert.equal(readDraft('learner-a', lesson), null);
  }
  writeStored(key, null);
  assert.equal(readStored(key), null);
});

test('penolakan akses storage tidak menjatuhkan aplikasi', (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('Access denied');
    },
  });
  t.after(() =>
    old ? Object.defineProperty(globalThis, 'localStorage', old) : delete globalThis.localStorage,
  );
  assert.equal(readStored('ba.sidebar', 'open'), 'open');
  assert.equal(writeStored('ba.sidebar', 'closed'), false);
  assert.equal(readDraft('learner', { id: 'M01' }), null);
});
