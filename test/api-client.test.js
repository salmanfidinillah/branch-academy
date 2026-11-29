import { test } from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../src/lib/api.js';

test('API client preserves authenticated submission and local runner headers', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ accepted: true }));
  const payload = { mode: 'powershell', command: 'git status' };
  assert.deepEqual(await api('/powershell/command', 'id-token', payload, 'review-key'), {
    accepted: true,
  });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/api/v1/powershell/command');
  assert.equal(options.method, 'POST');
  assert.deepEqual(JSON.parse(options.body), payload);
  assert.equal(options.headers.Authorization, 'Bearer id-token');
  assert.equal(options.headers['X-Branch-PowerShell'], '1');
  assert.equal(options.headers['X-Local-Review-Key'], 'review-key');
  assert.ok(options.signal instanceof AbortSignal);
});

test('API client returns PDF blobs without decoding them as JSON', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('%PDF-example', { headers: { 'Content-Type': 'application/pdf' } }),
  );
  const result = await api('/account/certificate/pdf', 'id-token', undefined, undefined, 'blob');
  assert.equal(result.type, 'application/pdf');
  assert.equal(await result.text(), '%PDF-example');
});

test('API client reports server rejection and survives non-JSON error responses', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ error: 'Akses ditolak.' }, { status: 403 }),
  );
  await assert.rejects(api('/account', 'invalid-token'), /Akses ditolak/);
  fetch.mock.mockImplementation(async () => new Response('Bad gateway', { status: 502 }));
  await assert.rejects(api('/account'), /Permintaan belum berhasil/);
});

test('API client distinguishes a timeout from a disconnected network', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => {
    throw new DOMException('timeout', 'TimeoutError');
  });
  await assert.rejects(api('/account'), /Server belum merespons/);
  fetch.mock.mockImplementation(async () => {
    throw new TypeError('network');
  });
  await assert.rejects(api('/account'), /Koneksi terputus/);
});
