import assert from 'node:assert/strict';
const base = process.env.CHECK_ORIGIN || 'https://branchacademy.web.id';
let checks = 0;
async function expect(path, options, status) {
  const r = await fetch(base + path, { signal: AbortSignal.timeout(30000), ...options });
  assert.equal(r.status, status, path);
  checks++;
  return r;
}
for (const path of ['/', '/masuk', '/dashboard']) {
  const r = await expect(path, {}, 200);
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
}
const config = await (await expect('/api/v1/config', {}, 200)).json();
const catalog = await (await expect('/api/v1/catalog', {}, 200)).json();
assert.ok(catalog.lessons.every((l) => l.questions.every((q) => !Object.hasOwn(q, 'correct'))));
await expect('/api/v1/account?uid=another-user', {}, 401);
await expect(
  '/api/v1/reviewer/queue',
  { headers: { Authorization: 'Bearer forged.invalid.token' } },
  401,
);
await expect(
  '/api/v1/account/profile',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname: 'Audit', reviewer: true }),
  },
  401,
);
await expect(
  '/api/v1/attempts/M01',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://untrusted.example' },
    body: '{}',
  },
  403,
);
await expect(
  '/api/v1/attempts/M01',
  { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' },
  415,
);
await expect(
  '/api/v1/attempts/M01',
  { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' },
  400,
);
await expect(
  '/api/v1/attempts/M01',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ padding: 'x'.repeat(66000) }),
  },
  413,
);
await expect('/api/v1/certificates/invalid', {}, 404);
const fallback = await (await expect('/.cloudflare-secrets/service-account.json', {}, 200)).text();
assert.ok(!fallback.includes('BEGIN PRIVATE KEY'));
assert.match(fallback, /id="root"/);
const helper = await expect('/__/auth/iframe?apiKey=' + config.firebase.apiKey, {}, 200);
assert.notEqual(helper.headers.get('x-frame-options'), 'DENY');
console.log(JSON.stringify({ success: true, checks, origin: base }));
