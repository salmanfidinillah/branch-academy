// Uses the production renderer without changing learner data or issuing a credential.
import { mkdir, writeFile } from 'node:fs/promises';
import { certificatePdf } from '../server/certificate.js';
const directory = new URL('../output/pdf/', import.meta.url);
await mkdir(directory, { recursive: true });
const certificate = {
  name: 'Salman Fidinillah',
  code: 'BA-PRATINJAU-SALMAN-2026',
  passedAt: '2026-11-29T12:00:00+07:00',
  issuedAt: '2026-11-29T12:00:00+07:00',
  proof: 'https://branchacademy.web.id/verifikasi/BA-PRATINJAU-SALMAN-2026',
};
await writeFile(
  new URL('sertifikat-salman-fidinillah-preview.pdf', directory),
  await certificatePdf(certificate, new URL('https://branchacademy.web.id'), { vectorQr: true }),
);
console.log('Production certificate design rendered locally; preview code is not issued.');
