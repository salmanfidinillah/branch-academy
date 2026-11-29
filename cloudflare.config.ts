import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  accountId: '735b5e573f2b4e1715f3a4e15703b419',
  worker: {
    name: 'branch-academy',
    entrypoint: './.cloudflare-build/worker.js',
    compatibilityDate: '2026-11-29',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    placement: { region: 'gcp:asia-southeast2' },
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: true },
    observability: {
      enabled: true,
      logs: { enabled: true, invocationLogs: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
    unsafe: { metadata: { keep_bindings: ['secret_text'] } },
    env: {
      ASSETS: bindings.assets(),
      GOOGLE_CLOUD_PROJECT: bindings.text('branch-academy-avilab'),
      ACADEMY_PUBLIC_ORIGIN: bindings.text('https://branchacademy.web.id'),
      FIREBASE_WEB_CONFIG: bindings.secret(),
      FIREBASE_SERVICE_ACCOUNT: bindings.secret(),
    },
  },
});
