import express from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { cloudStore, localStore } from './store.js';
import { assess, catalog, dashboard, finishAttempt, targets } from './academy.js';
import { finalRoutes } from './final-routes.js';
import { createPowerShellLab } from './powershell-lab.js';

const cloud = process.env.ACADEMY_MODE === 'firebase';
const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT ?? 3000);
const origin = new URL(process.env.ACADEMY_PUBLIC_ORIGIN || 'http://127.0.0.1:' + port);
const localReviewKey = !cloud && process.env.ACADEMY_LOCAL_REVIEW_KEY;
if (process.env.K_SERVICE && !cloud)
  throw new Error('Cloud Run membutuhkan ACADEMY_MODE=firebase.');
if (cloud && origin.protocol !== 'https:')
  throw new Error('Mode Firebase membutuhkan ACADEMY_PUBLIC_ORIGIN dengan HTTPS.');
const powershellLab =
  !cloud && process.env.ACADEMY_POWERSHELL === '1' ? await createPowerShellLab() : null;

let auth;
let firebaseConfig = null;
let store;
if (cloud) {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT;
  firebaseConfig = JSON.parse(process.env.FIREBASE_WEB_CONFIG ?? 'null');
  if (
    !projectId ||
    firebaseConfig?.projectId !== projectId ||
    !firebaseConfig.apiKey ||
    !firebaseConfig.authDomain ||
    !firebaseConfig.appId
  ) {
    throw new Error('Isi GOOGLE_CLOUD_PROJECT dan FIREBASE_WEB_CONFIG untuk project yang sama.');
  }
  const firebase = initializeApp({ credential: applicationDefault(), projectId });
  auth = getAuth(firebase);
  store = cloudStore(getFirestore(firebase));
} else {
  const file =
    process.env.ACADEMY_LOCAL_FILE ??
    fileURLToPath(new URL('../.local/learners.json', import.meta.url));
  store = localStore(resolve(file));
}

const app = express();
const server = createHttpServer(app);
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('X-Frame-Options', 'DENY');
  next();
});
app.use('/api/v1', express.json({ limit: '64kb' }), (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

async function identity(req, res) {
  if (cloud) {
    const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return null;
    try {
      const decoded = await auth.verifyIdToken(token);
      if (!decoded.email_verified) return null;
      return {
        uid: decoded.uid,
        reviewer: decoded.reviewer === true,
        name: decoded.name,
        email: decoded.email,
        photo: decoded.picture,
      };
    } catch {
      return null;
    }
  }
  const existing = req.headers.cookie?.match(
    /(?:^|;\s*)academy_session=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
  const uid = existing ?? randomBytes(32).toString('hex');
  if (!existing)
    res.cookie('academy_session', uid, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 365 * 86400000,
      path: '/',
    });
  const configured = Buffer.from(localReviewKey || '');
  const supplied = Buffer.from(req.get('x-local-review-key') || '');
  const reviewer = Boolean(
    configured.length &&
    configured.length === supplied.length &&
    timingSafeEqual(configured, supplied),
  );
  return { uid, reviewer };
}

app.get('/api/v1/health', (_req, res) =>
  res.json({ ok: true, mode: cloud ? 'firebase' : 'local' }),
);
app.get('/api/v1/catalog', (_req, res) => res.json(catalog));
app.get('/api/v1/config', (_req, res) =>
  res.json({
    mode: cloud ? 'firebase' : 'local',
    firebase: firebaseConfig,
    localReview: Boolean(localReviewKey),
    powershell: Boolean(powershellLab),
  }),
);
function allowPowerShell(req, res) {
  if (!powershellLab) {
    res.status(404).json({ error: 'Mode PowerShell lokal tidak tersedia.' });
    return false;
  }
  const host = req.get('host') ?? '';
  const requestOrigin = req.get('origin');
  if (
    !/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(host) ||
    (requestOrigin && requestOrigin !== 'http://' + host) ||
    req.get('x-branch-powershell') !== '1'
  ) {
    res.status(403).json({ error: 'Buka lab langsung dari alamat lokal Branch Academy.' });
    return false;
  }
  return true;
}

const powerRoute = (perform) => async (req, res) => {
  if (!allowPowerShell(req, res)) return;
  const id = req.body?.lessonId ?? 'M06';
  if (!targets.has(id))
    return res.status(404).json({ error: 'Latihan PowerShell tidak ditemukan.' });
  const viewer = await identity(req, res);
  res.json(await perform(viewer.uid, id, req.body ?? {}));
};
app.post(
  '/api/v1/powershell/start',
  powerRoute((uid, id, body) => powershellLab.start(uid, id, body.reset === true)),
);
app.post(
  '/api/v1/powershell/command',
  powerRoute((uid, id, body) => powershellLab.command(uid, body.command, id)),
);
app.post(
  '/api/v1/powershell/action',
  powerRoute((uid, id, body) => powershellLab.action(uid, id, body.action)),
);

app.get('/api/v1/progress', async (req, res) => {
  const viewer = await identity(req, res);
  if (!viewer) return res.status(401).json({ error: 'Masuk untuk melihat progres.' });
  res.json(dashboard(await store.get(viewer.uid)));
});
app.post('/api/v1/attempts/:id', async (req, res) => {
  const target = targets.get(req.params.id);
  if (!target) return res.status(404).json({ error: 'Latihan tidak ditemukan.' });
  const phase = req.query.phase ?? 'complete';
  if (!['complete', 'quiz', 'lab'].includes(phase) || (phase !== 'complete' && !target.questions)) {
    return res.status(400).json({ error: 'Tahap penilaian tidak tersedia.' });
  }
  const real = req.body?.mode === 'powershell';
  if (real && !allowPowerShell(req, res)) return;
  if (real && phase === 'quiz')
    return res.status(400).json({ error: 'Gunakan mode PowerShell pada tahap praktik.' });
  const preview = req.query.preview === '1';
  const viewer = await identity(req, res);
  if (!viewer) return res.status(401).json({ error: 'Masuk untuk menyimpan hasil.' });
  if (preview && target.id !== 'M01')
    return res.status(403).json({ error: 'Pratinjau hanya tersedia untuk materi pertama.' });
  const result = assess(target, req.body, phase);
  if (real && result.status === 200) {
    result.lab = await powershellLab.evaluate(viewer.uid, target.id);
    result.passed = result.lab.passed && result.questions.every((question) => question.correct);
  }
  const { status, ...outcome } = result;
  if (status !== 200) return res.status(status).json(outcome);
  if (preview || phase !== 'complete') return res.json({ ...outcome, award: 0, official: false });
  const now = new Date();
  const { record, missing, award } = await store.update(viewer.uid, (previous) =>
    finishAttempt(previous, target, result, now),
  );
  if (missing)
    return res
      .status(409)
      .json({ error: 'Selesaikan materi kelas sebelum membuka misi.', missing });
  res.json({ ...outcome, award, official: true, progress: dashboard(record, now) });
});

app.use('/api/v1', finalRoutes({ store, identity, origin }));
app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));
let vite;
if (dev) {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true, ws: { server } }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  app.use(express.static(dist));
  app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));
}
app.use((error, req, res, _next) => {
  if (error.public) return res.status(error.status).json({ error: error.message });
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({
      error:
        error.status === 413
          ? 'Ukuran percobaan melebihi 64 KiB.'
          : 'Format permintaan tidak valid.',
    });
  }
  console.error(req.method, req.path, error.code ?? error.message);
  res.status(500).json({ error: 'Server belum bisa memproses permintaan. Coba lagi.' });
});
const host = cloud ? '0.0.0.0' : '127.0.0.1';
server.listen(port, host, () => {
  const activePort = server.address().port;
  if (!process.env.ACADEMY_PUBLIC_ORIGIN) origin.port = activePort;
  console.log('Branch Academy berjalan di http://' + host + ':' + activePort);
});
if (powershellLab || vite) {
  const shutdown = () => {
    void vite?.close();
    server.close(() => {
      void powershellLab?.close();
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
