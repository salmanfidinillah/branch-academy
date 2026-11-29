import express from 'express';
import {
  account,
  assignTask,
  claimCertificate,
  decideTask,
  initLearner,
  reviewerEntry,
  submitTask,
  updateProfile,
} from './final.js';
import { certificatePdf } from './certificate.js';

export function finalRoutes({ store, identity, origin }) {
  const router = express.Router();

  const requireViewer = async (req, res, next) => {
    req.viewer = await identity(req, res);
    if (!req.viewer)
      return res.status(401).json({ error: 'Masuk dengan akun yang sudah diverifikasi.' });
    next();
  };
  const requireReviewer = (req, res, next) => {
    if (!req.viewer.reviewer) return res.status(403).json({ error: 'Akses ini khusus reviewer.' });
    next();
  };
  const learner = async (viewer) => {
    const existing = await store.get(viewer.uid);
    return existing?.reviewCode
      ? existing
      : (await store.update(viewer.uid, (record) => ({ record: initLearner(record, viewer) })))
          .record;
  };
  const changeAccount = (transform) => async (req, res) => {
    const viewer = req.viewer;
    const result = await store.update(viewer.uid, (previous) => ({
      record: transform(initLearner(previous, viewer), req.body),
    }));
    res.json(account(result.record, viewer));
  };

  router.get('/certificates/:code', async (req, res) => {
    const code = req.params.code.toUpperCase();
    const found = /^BA-[A-F0-9]{24}$/.test(code) && (await store.find('certificate.code', code));
    if (!found) return res.status(404).json({ error: 'Kode sertifikat tidak ditemukan.' });
    const { name, passedAt, issuedAt } = found.record.certificate;
    res.json({ name, code, passedAt, issuedAt, course: 'Git & GitHub dari Nol' });
  });

  router.get('/account', requireViewer, async (req, res) =>
    res.json(account(await learner(req.viewer), req.viewer)),
  );
  router.post('/account/profile', requireViewer, changeAccount(updateProfile));
  router.post('/account/final-submissions', requireViewer, changeAccount(submitTask));
  router.post('/account/certificate', requireViewer, changeAccount(claimCertificate));
  router.get('/account/certificate/pdf', requireViewer, async (req, res) => {
    const certificate = (await store.get(req.viewer.uid))?.certificate;
    if (!certificate) return res.status(404).json({ error: 'Sertifikat belum tersedia.' });
    const file = await certificatePdf(certificate, origin);
    res
      .type('application/pdf')
      .attachment('Branch-Academy-' + certificate.code + '.pdf')
      .send(file);
  });

  router.get('/reviewer/queue', requireViewer, requireReviewer, async (_req, res) => {
    res.json(
      (await store.list('finalTask.status', 'submitted')).map(({ record }) =>
        reviewerEntry(record),
      ),
    );
  });
  const changeLearner = (transform) => async (req, res) => {
    const code = String(req.params.code).toUpperCase();
    const found = /^[A-F0-9]{20}$/.test(code) && (await store.find('reviewCode', code));
    if (!found) return res.status(404).json({ error: 'Kode siswa tidak ditemukan.' });
    const result = await store.update(found.uid, (record) => ({
      record: transform(record, req.body, req.viewer.uid),
    }));
    res.json(reviewerEntry(result.record));
  };
  router.post(
    '/reviewer/learners/:code/assignment',
    requireViewer,
    requireReviewer,
    changeLearner(assignTask),
  );
  router.post(
    '/reviewer/learners/:code/decision',
    requireViewer,
    requireReviewer,
    changeLearner(decideTask),
  );

  return router;
}
