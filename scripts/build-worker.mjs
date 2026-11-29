import { build } from 'esbuild';
import { readFile, mkdir } from 'node:fs/promises';
import { builtinModules } from 'node:module';

const index = JSON.parse(await readFile('server/lessons.json', 'utf8'));
const lessons = await Promise.all(
  index.map(async (lesson) => ({
    ...lesson,
    body: (await readFile(`server/content/${lesson.id}.md`, 'utf8')).trim(),
  })),
);
await mkdir('.cloudflare-build', { recursive: true });
const runtimeTest = process.argv.includes('--runtime-test');
await build({
  ...(runtimeTest
    ? {
        stdin: {
          contents: `import { createWorker } from './worker/index.js'; import {certificatePdf} from './worker/pdf.js'; export default createWorker({ pdf:async(...args)=>{try{return await certificatePdf(...args)}catch(e){console.error(e.stack);throw e}}, identify: async()=>({uid:'test'}), storage:()=>({get:async()=>({certificate:{name:'Uji Sertifikat',code:'BA-0123456789ABCDEF01234567',passedAt:'2026-11-29T00:00:00Z',issuedAt:'2026-11-29T00:00:00Z',proof:'https://github.com/academy/test/pull/1'}})}) });`,
          resolveDir: process.cwd(),
          loader: 'js',
        },
      }
    : { entryPoints: ['worker/index.js'] }),
  outfile: runtimeTest ? '.cloudflare-build/worker-test.js' : '.cloudflare-build/worker.js',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  conditions: ['browser', 'import', 'default'],
  mainFields: ['browser', 'module', 'main'],
  external: ['node:*', 'cloudflare:*'],
  minify: true,
  target: 'es2022',
  define: { 'import.meta.url': "'file:///worker.js'" },
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire('/worker.js');",
  },
  plugins: [
    {
      name: 'bundled-lessons',
      setup(builder) {
        builder.onResolve({ filter: /^[a-z][a-z0-9_\/]*$/i }, (args) =>
          builtinModules.includes(args.path) ? { path: 'node:' + args.path, external: true } : null,
        );
        builder.onLoad({ filter: /[\\/]server[\\/]lesson-data\.js$/ }, () => ({
          contents: `export const lessons = ${JSON.stringify(lessons)};`,
          loader: 'js',
        }));
      },
    },
  ],
});
console.log('Worker bundle built; lesson answer keys remain in server code.');
