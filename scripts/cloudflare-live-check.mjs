import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { initializeApp, deleteApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { initializeFirestore } from 'firebase-admin/firestore';
import { targets, catalog } from '../server/academy.js';
import { scenarios } from '../test/fixtures/scenarios.js';
import { learningSequence } from '../shared/catalog.js';

const require = createRequire(import.meta.url),
  projectId = 'branch-academy-avilab';
const cliAuth = require(process.env.FIREBASE_CLI_ROOT + '/lib/auth.js');
const signed = cliAuth.getGlobalDefaultAccount();
if (signed?.user.email !== 'avilabdigital@gmail.com') throw new Error('Use project owner');
const credential = {
  async getAccessToken() {
    const token = await cliAuth.getAccessToken(signed.tokens.refresh_token, [
      'https://www.googleapis.com/auth/cloud-platform',
    ]);
    return { access_token: token.access_token, expires_in: 3000 };
  },
};
const app = initializeApp({ projectId, credential }, 'cloudflare-live-check');
const dbApp = initializeApp(
  {
    projectId,
    credential: cert(
      JSON.parse(await readFile('.cloudflare-secrets/service-account.json', 'utf8')),
    ),
  },
  'cloudflare-firestore-check',
);
const auth = getAuth(app),
  db = initializeFirestore(dbApp, { preferRest: true });
const origin = process.env.CHECK_ORIGIN ?? 'https://branch-academy.salmansegaf52.workers.dev';
let uid, token;
const logs = [];
async function send(path, data, status = 200, binary = false) {
  const r = await fetch(origin + '/api/v1' + path, {
    method: data === undefined ? 'GET' : 'POST',
    headers: {
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(data === undefined ? {} : { 'Content-Type': 'application/json', Origin: origin }),
    },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  const out = binary ? Buffer.from(await r.arrayBuffer()) : await r.json();
  assert.equal(
    r.status,
    status,
    path + ': ' + (binary ? out.toString().slice(0, 80) : JSON.stringify(out).slice(0, 180)),
  );
  logs.push({ path, status });
  return out;
}
try {
  const cfg = await send('/config');
  assert.equal(cfg.firebase.projectId, projectId);
  assert.equal((await send('/catalog')).lessons.length, 18);
  await send('/progress', undefined, 401);
  await send('/attempts/M01?preview=1', {}, 401);
  const email = 'cloudflare-check-' + randomUUID() + '@example.invalid',
    password = randomUUID() + 'Aa9!';
  const user = await auth.createUser({
    email,
    password,
    emailVerified: false,
    displayName: 'Uji Deployment Cloudflare',
  });
  uid = user.uid;
  async function login() {
    const r = await fetch(
      'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' +
        cfg.firebase.apiKey,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    const out = await r.json();
    assert.equal(r.status, 200, out.error?.message);
    token = out.idToken;
  }
  await login();
  await send('/account', undefined, 401);
  await auth.updateUser(uid, { emailVerified: true });
  await login();
  const first = await send('/account');
  assert.equal(first.eligible, false);
  await send('/account/profile', { nickname: 'Uji Deployment', experience: 'baru' });
  const bio = 'Belajar Git dan kolaborasi dari Cloudflare.';
  await send('/account/profile', { nickname: 'Uji Deployment', bio });
  const savedProfile = (await send('/account')).profile;
  assert.equal(savedProfile.bio, bio);
  assert.equal(savedProfile.experience, 'baru');
  await send('/account/profile', { nickname: 'Uji Deployment', bio: 'a'.repeat(301) }, 400);
  await send('/reviewer/queue', undefined, 403);
  await send('/account/certificate', { name: 'Uji Deployment' }, 409);
  const m1 = {
    version: catalog.labVersion,
    answers: targets.get('M01').questions.map((q) => q.correct),
    actions: scenarios.M01,
  };
  const results = await Promise.all([send('/attempts/M01', m1), send('/attempts/M01', m1)]);
  assert.equal(
    results.reduce((sum, r) => sum + r.award, 0),
    25,
  );
  assert.equal((await send('/progress')).xp, 25);
  for (const item of learningSequence(catalog)) {
    const target = targets.get(item.id);
    const result = await send('/attempts/' + item.id, {
      version: catalog.labVersion,
      answers: (target.questions ?? []).map((q) => q.correct),
      actions: scenarios[item.id],
    });
    assert.equal(result.passed, true, item.id);
  }
  assert.equal((await send('/progress')).xp, 700);
  await auth.setCustomUserClaims(uid, { reviewer: true });
  await login();
  await send('/reviewer/queue');
  const prefix = '/reviewer/learners/' + first.reviewCode;
  await send(prefix + '/assignment', {
    issue: 'https://github.com/academy/web-klub/issues/3',
    title: 'Uji deployment',
    base: 'main',
    criteria: 'Verifikasi alur reviewer',
  });
  const submissionId = randomUUID();
  await send('/account/final-submissions', {
    url: 'https://github.com/academy/web-klub/pull/7',
    username: 'deployment-check',
    attemptId: submissionId,
  });
  await send(prefix + '/decision', {
    decision: 'revision',
    submissionId,
    notes: 'Uji alur revisi',
    checks: {},
  });
  const revised = randomUUID();
  await send('/account/final-submissions', {
    url: 'https://github.com/academy/web-klub/pull/8',
    username: 'deployment-check',
    attemptId: revised,
  });
  await send(prefix + '/decision', {
    decision: 'approved',
    submissionId: revised,
    notes: '',
    checks: { repository: true, author: true, merged: true, base: true, criteria: true },
  });
  assert.equal((await send('/progress')).xp, 800);
  const claimed = await send('/account/certificate', { name: 'Uji Deployment Cloudflare' });
  const pdf = await send('/account/certificate/pdf', undefined, 200, true);
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  await mkdir('.cloudflare-build', { recursive: true });
  await writeFile('.cloudflare-build/certificate-runtime-check.pdf', pdf);
  token = undefined;
  const publicCert = await send('/certificates/' + claimed.certificate.code);
  assert.equal(publicCert.name, 'Uji Deployment Cloudflare');
  assert.equal(publicCert.proof, undefined);
  await send('/account/certificate/pdf', undefined, 401);
  console.log(
    JSON.stringify({ success: true, checks: logs.length, xp: 800, pdfBytes: pdf.length, origin }),
  );
} finally {
  if (uid) {
    await db.collection('academyLearners').doc(uid).delete();
    await auth.deleteUser(uid);
    console.log('Temporary Firebase test user and learner data removed.');
  }
  await db.terminate();
  await deleteApp(app);
  await deleteApp(dbApp);
}
