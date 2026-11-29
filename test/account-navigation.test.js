import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  accessRedirect,
  learningEntry,
  postLoginDestination,
  returnPath,
} from '../shared/navigation.js';
import { initLearner, updateProfile, account } from '../server/final.js';

test('materi membutuhkan login, menunggu sesi selesai dimuat, dan menjaga tujuan pengguna lama', () => {
  const context = {
    ready: true,
    cloud: true,
    signed: false,
    session: null,
    publicPage: false,
    path: '/lab/M01',
    hash: '#praktik',
  };
  assert.equal(accessRedirect({ ...context, ready: false }), null);
  const login = accessRedirect(context);
  assert.ok(login.startsWith('/masuk?'));
  assert.equal(returnPath(new URL(login, 'https://example.com').search), '/lab/M01#praktik');
  assert.ok(accessRedirect({ ...context, session: {} }).startsWith('/verifikasi-email?'));
  assert.equal(accessRedirect({ ...context, publicPage: true }), null);
  assert.equal(accessRedirect({ ...context, signed: true, onboarded: true }), null);
  assert.equal(accessRedirect({ ...context, signed: true, onboarded: false }), '/mulai');
  assert.equal(postLoginDestination({ onboarded: false }, '?lanjut=%2Flab%2FM01'), '/mulai');
  assert.equal(postLoginDestination({ onboarded: true }, '?lanjut=%2Flab%2FM01'), '/lab/M01');
  assert.equal(learningEntry(true), '/dashboard');
  assert.equal(
    returnPath(new URL(learningEntry(false), 'https://example.com').search),
    '/dashboard',
  );
});

test('bio tersimpan pada akun lama dan onboarding tidak menghapus bio maupun pengalaman', () => {
  const old = initLearner(undefined, { name: 'Rani' });
  const onboarded = updateProfile(old, { nickname: 'Rani', experience: 'dasar' });
  const saved = updateProfile(onboarded, {
    nickname: 'Rani',
    bio: '  Mahasiswa IT.\nBelajar kolaborasi Git.  ',
  });
  assert.equal(saved.profile.experience, 'dasar');
  assert.equal(saved.profile.bio, 'Mahasiswa IT.\nBelajar kolaborasi Git.');
  assert.equal(saved.profile.onboarded, true);
  assert.equal(
    updateProfile(saved, { nickname: 'Rani', experience: 'baru' }).profile.bio,
    saved.profile.bio,
  );
  assert.equal(
    account({ ...old, profile: { nickname: 'Akun lama', experience: 'baru' } }, {}).profile.bio,
    '',
  );
  assert.throws(() => updateProfile(saved, { bio: 'a'.repeat(301) }), /300/);
  assert.throws(() => updateProfile(saved, { bio: 123 }), /300/);
});
