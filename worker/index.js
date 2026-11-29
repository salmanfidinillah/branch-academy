import { assess, catalog, dashboard, finishAttempt, targets } from '../server/academy.js';
import {
  account,
  assignTask,
  claimCertificate,
  decideTask,
  initLearner,
  reviewerEntry,
  submitTask,
  updateProfile,
} from '../server/final.js';
import { certificatePdf } from './pdf.js';
import { firestoreStore, verifiedViewer } from './firebase.js';

const fail = (status, message) => {
  throw Object.assign(new Error(message), { status, public: true });
};
export async function readJson(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    fail(415, 'Gunakan format JSON.');
  const reader = request.body?.getReader();
  let size = 0;
  const chunks = [];
  if (reader)
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 65536) {
        await reader.cancel();
        fail(413, 'Ukuran percobaan melebihi 64 KiB.');
      }
      chunks.push(value);
    }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return size ? JSON.parse(new TextDecoder().decode(bytes)) : {};
  } catch {
    fail(400, 'Format permintaan tidak valid.');
  }
}
const json = (data, status = 200) => Response.json(data, { status });

export function createWorker({
  identify = verifiedViewer,
  storage = firestoreStore,
  pdf = certificatePdf,
} = {}) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.hostname === 'www.branchacademy.web.id') {
        url.hostname = 'branchacademy.web.id';
        return Response.redirect(url.href, 308);
      }
      if (url.pathname.startsWith('/__/auth/')) {
        if (!['GET', 'POST'].includes(request.method))
          return new Response('Method not allowed', { status: 405 });
        const upstream = new URL(
          url.pathname + url.search,
          'https://branch-academy-avilab.firebaseapp.com',
        );
        const headers = new Headers(request.headers);
        headers.delete('host');
        headers.delete('cookie');
        headers.delete('authorization');
        const response = await fetch(
          new Request(upstream, {
            method: request.method,
            headers,
            body: request.method === 'POST' ? request.body : undefined,
            redirect: 'manual',
          }),
        );
        const result = new Response(response.body, response);
        result.headers.set('Cache-Control', 'no-store');
        return result;
      }
      if (!url.pathname.startsWith('/api/')) {
        const asset = await env.ASSETS.fetch(request);
        const response = new Response(asset.body, asset);
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('X-Frame-Options', 'DENY');
        response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        return response;
      }
      try {
        const response = await api(request, env, url, identify, storage, pdf);
        response.headers.set('Cache-Control', 'no-store');
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        response.headers.set('X-Frame-Options', 'DENY');
        return response;
      } catch (error) {
        if (!error.public)
          console.error(
            JSON.stringify({
              event: 'api_error',
              path: url.pathname,
              code: error.code ?? error.name,
            }),
          );
        return Response.json(
          {
            error: error.public
              ? error.message
              : 'Server belum bisa memproses permintaan. Coba lagi.',
          },
          {
            status: error.public ? error.status : 500,
            headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
          },
        );
      }
    },
  };
}

async function api(request, env, url, identify, storage, pdf) {
  const path = url.pathname,
    method = request.method;
  if (method === 'GET' && path === '/api/v1/health')
    return json({ ok: true, mode: 'firebase', platform: 'cloudflare' });
  if (method === 'GET' && path === '/api/v1/config') {
    const firebase = JSON.parse(env.FIREBASE_WEB_CONFIG);
    if (url.hostname === 'branchacademy.web.id') firebase.authDomain = 'branchacademy.web.id';
    return json({ mode: 'firebase', firebase, localReview: false, powershell: false });
  }
  if (method === 'GET' && path === '/api/v1/catalog') return json(catalog);
  if (path.startsWith('/api/v1/powershell/')) fail(404, 'Mode PowerShell lokal tidak tersedia.');
  if (method === 'POST') {
    const origin = request.headers.get('origin');
    const allowedOrigins = new Set([
      env.ACADEMY_PUBLIC_ORIGIN,
      'https://branchacademy.web.id',
      'https://branch-academy.salmansegaf52.workers.dev',
    ]);
    if (origin && !allowedOrigins.has(origin)) fail(403, 'Asal permintaan tidak diizinkan.');
  }
  let viewer;
  const requireViewer = async () => {
    viewer ??= await identify(request, env.GOOGLE_CLOUD_PROJECT);
    if (!viewer) fail(401, 'Masuk dengan akun yang sudah diverifikasi.');
    return viewer;
  };
  const store = storage(env);
  const attempt = /^\/api\/v1\/attempts\/([^/]+)$/.exec(path);
  if (method === 'POST' && attempt) {
    const target = targets.get(attempt[1]);
    if (!target) fail(404, 'Latihan tidak ditemukan.');
    const phase = url.searchParams.get('phase') ?? 'complete';
    if (!['complete', 'quiz', 'lab'].includes(phase) || (phase !== 'complete' && !target.questions))
      fail(400, 'Tahap penilaian tidak tersedia.');
    const body = await readJson(request);
    if (body?.mode === 'powershell') fail(404, 'Mode PowerShell lokal tidak tersedia.');
    const preview = url.searchParams.get('preview') === '1';
    await requireViewer();
    if (preview && target.id !== 'M01') fail(403, 'Pratinjau hanya tersedia untuk materi pertama.');
    const { status, ...outcome } = assess(target, body, phase);
    if (status !== 200) return json(outcome, status);
    if (preview || phase !== 'complete') return json({ ...outcome, award: 0, official: false });
    const now = new Date();
    const { record, missing, award } = await store.update(viewer.uid, (previous) =>
      finishAttempt(previous, target, outcome, now),
    );
    if (missing)
      return json({ error: 'Selesaikan materi kelas sebelum membuka misi.', missing }, 409);
    return json({ ...outcome, award, official: true, progress: dashboard(record, now) });
  }
  const verification = /^\/api\/v1\/certificates\/([^/]+)$/.exec(path);
  if (method === 'GET' && verification) {
    const code = verification[1].toUpperCase();
    const found = /^BA-[A-F0-9]{24}$/.test(code) && (await store.find('certificate.code', code));
    if (!found) fail(404, 'Kode sertifikat tidak ditemukan.');
    const { name, passedAt, issuedAt } = found.record.certificate;
    return json({ name, code, passedAt, issuedAt, course: 'Git & GitHub dari Nol' });
  }
  if (method === 'GET' && path === '/api/v1/progress') {
    await requireViewer();
    return json(dashboard(await store.get(viewer.uid)));
  }
  const changes = {
    '/api/v1/account/profile': updateProfile,
    '/api/v1/account/final-submissions': submitTask,
    '/api/v1/account/certificate': claimCertificate,
  };
  if (method === 'GET' && path === '/api/v1/account') {
    await requireViewer();
    let record = await store.get(viewer.uid);
    if (!record?.reviewCode)
      record = (
        await store.update(viewer.uid, (previous) => ({ record: initLearner(previous, viewer) }))
      ).record;
    return json(account(record, viewer));
  }
  if (method === 'POST' && Object.hasOwn(changes, path)) {
    await requireViewer();
    const input = await readJson(request);
    const { record } = await store.update(viewer.uid, (previous) => ({
      record: changes[path](initLearner(previous, viewer), input),
    }));
    return json(account(record, viewer));
  }
  if (method === 'GET' && path === '/api/v1/account/certificate/pdf') {
    await requireViewer();
    const certificate = (await store.get(viewer.uid))?.certificate;
    if (!certificate) fail(404, 'Sertifikat belum tersedia.');
    return new Response(await pdf(certificate, new URL(env.ACADEMY_PUBLIC_ORIGIN)), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Branch-Academy-${certificate.code}.pdf"`,
      },
    });
  }
  if (path.startsWith('/api/v1/reviewer/')) {
    await requireViewer();
    if (!viewer.reviewer) fail(403, 'Akses ini khusus reviewer.');
    if (method === 'GET' && path === '/api/v1/reviewer/queue')
      return json(
        (await store.list('finalTask.status', 'submitted')).map(({ record }) =>
          reviewerEntry(record),
        ),
      );
    const task = /^\/api\/v1\/reviewer\/learners\/([^/]+)\/(assignment|decision)$/.exec(path);
    if (method === 'POST' && task) {
      const code = task[1].toUpperCase();
      const found = /^[A-F0-9]{20}$/.test(code) && (await store.find('reviewCode', code));
      if (!found) fail(404, 'Kode siswa tidak ditemukan.');
      const input = await readJson(request),
        change = task[2] === 'assignment' ? assignTask : decideTask;
      const { record } = await store.update(found.uid, (previous) => ({
        record: change(previous, input, viewer.uid),
      }));
      return json(reviewerEntry(record));
    }
  }
  fail(404, 'Endpoint tidak ditemukan.');
}
export default createWorker();
