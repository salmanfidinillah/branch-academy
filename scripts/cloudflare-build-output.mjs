import config from '../cloudflare.config.ts';
import {
  writeRootConfig,
  writeWorkerConfig,
  writeAssets,
  getWorkerBundleDir,
  readBuildOutput,
  cleanBuildOutputDir,
} from '@cloudflare/build-output-utils';
import { mkdir, copyFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const root = process.cwd();
await cleanBuildOutputDir(root);
await writeRootConfig(root, { accountId: config.accountId }, { isPreview: false, mode: undefined });
await writeWorkerConfig({
  root,
  config: config.worker,
  manifest: {
    type: 'complete',
    mainModule: 'worker.js',
    modules: { 'worker.js': { type: 'esm' } },
  },
});
const bundle = getWorkerBundleDir(root);
await mkdir(bundle, { recursive: true });
await copyFile('.cloudflare-build/worker.js', join(bundle, 'worker.js'));
await writeAssets({ root, sourceDirectory: resolve('dist') });
const output = await readBuildOutput(root);
if (!output.workers.default.bundleDir || !output.workers.default.assetsDir)
  throw new Error('Worker build output incomplete');
console.log('Cloudflare CLI build output verified.');
