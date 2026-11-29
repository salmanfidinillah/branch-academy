import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import assert from 'node:assert/strict';
const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: '.cloudflare-build/worker.js',
    // Installed workerd may lag behind the production compatibility date.
    compatibilityDate: '2026-09-30',
    compatibilityFlags: ['nodejs_compat'],
    serviceBindings: {
      ASSETS: async () =>
        new Response('<main>Branch Academy</main>', {
          headers: { 'Content-Type': 'text/html', ETag: 'asset-v1' },
        }),
    },
    bindings: {
      GOOGLE_CLOUD_PROJECT: 'branch-academy-avilab',
      FIREBASE_WEB_CONFIG: '{}',
      ACADEMY_PUBLIC_ORIGIN: 'https://branch-academy.salmansegaf52.workers.dev',
    },
  }),
);
try {
  const asset = await mf.dispatchFetch('https://branchacademy.web.id/');
  assert.equal(asset.status, 200);
  assert.equal(asset.headers.get('x-frame-options'), 'DENY');
  assert.equal(asset.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(asset.headers.get('etag'), 'asset-v1');
  assert.match(await asset.text(), /Branch Academy/);
  console.log('Static asset security headers preserve content and caching metadata: passed');
  const customConfig = await mf.dispatchFetch('https://branchacademy.web.id/api/v1/config');
  assert.equal((await customConfig.json()).firebase.authDomain, 'branchacademy.web.id');
  const www = await mf.dispatchFetch('https://www.branchacademy.web.id/masuk?lanjut=%2Fdashboard', {
    redirect: 'manual',
  });
  assert.equal(www.status, 308);
  assert.equal(
    www.headers.get('location'),
    'https://branchacademy.web.id/masuk?lanjut=%2Fdashboard',
  );
  const invalidAuthMethod = await mf.dispatchFetch('https://branchacademy.web.id/__/auth/handler', {
    method: 'DELETE',
  });
  assert.equal(invalidAuthMethod.status, 405);
  console.log('Custom auth domain, canonical redirect, auth proxy method guard: passed');
  for (const [path, status] of [
    ['/api/v1/health', 200],
    ['/api/v1/catalog', 200],
    ['/api/v1/progress', 401],
    ['/api/v1/reviewer/queue', 401],
    ['/api/unknown', 404],
  ]) {
    const r = await mf.dispatchFetch('https://test.example' + path);
    assert.equal(r.status, status, path);
    const data = await r.json();
    if (path.endsWith('/catalog')) {
      assert.equal(data.lessons.length, 18);
      assert.equal(data.lessons[0].questions[0].correct, undefined);
    }
    console.log(path + ': ' + status);
  }
  for (const suffix of ['', '?preview=1']) {
    const r = await mf.dispatchFetch('https://test.example/api/v1/attempts/M01' + suffix, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(r.status, 401, 'guest attempt ' + suffix);
    console.log('Guest attempt blocked: ' + suffix);
  }
} finally {
  await mf.dispose();
}

const pdfTest = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: '.cloudflare-build/worker-test.js',
    compatibilityDate: '2026-09-30',
    compatibilityFlags: ['nodejs_compat'],
    bindings: {
      GOOGLE_CLOUD_PROJECT: 'branch-academy-avilab',
      ACADEMY_PUBLIC_ORIGIN: 'https://branch-academy.salmansegaf52.workers.dev',
    },
  }),
);
try {
  const r = await pdfTest.dispatchFetch('https://test.example/api/v1/account/certificate/pdf');
  const file = Buffer.from(await r.arrayBuffer());
  assert.equal(r.status, 200, file.toString().slice(0, 150));
  assert.equal(file.subarray(0, 5).toString(), '%PDF-');
  assert.ok(file.length > 4000);
  console.log('Worker certificate PDF: ' + file.length + ' bytes');
} finally {
  await pdfTest.dispose();
}
