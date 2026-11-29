import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { createHash } from 'node:crypto';
const accountId = '735b5e573f2b4e1715f3a4e15703b419';
await mkdir('.cloudflare-build', { recursive: true });
const manifest = {};
async function walk(dir, prefix = '') {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix + file.name;
    if (file.isDirectory()) await walk(join(dir, file.name), relative + '/');
    else {
      const bytes = await readFile(join(dir, file.name));
      manifest['/' + relative] = {
        hash: createHash('sha256')
          .update(bytes.toString('base64') + extname(file.name).slice(1))
          .digest('hex')
          .slice(0, 32),
        size: bytes.length,
      };
    }
  }
}
await walk('dist');
await writeFile('.cloudflare-build/assets-manifest.json', JSON.stringify(manifest));
if (process.argv.includes('--upload')) {
  const session = JSON.parse(await readFile('.cloudflare-secrets/assets-session.json', 'utf8'));
  let completion = session.buckets.length ? undefined : session.jwt;
  const types = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
  };
  for (const bucket of session.buckets) {
    const form = new FormData();
    for (const hash of bucket) {
      const path = Object.keys(manifest).find((path) => manifest[path].hash === hash);
      if (!path) throw new Error('Manifest changed after upload session');
      const bytes = await readFile(join('dist', path.slice(1)));
      form.append(
        hash,
        new Blob([bytes.toString('base64')], {
          type: types[extname(path)] ?? 'application/octet-stream',
        }),
        hash,
      );
    }
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/assets/upload?base64=true`,
      { method: 'POST', headers: { Authorization: 'Bearer ' + session.jwt }, body: form },
    );
    const data = await response.json();
    if (!response.ok || !data.success)
      throw new Error('Asset upload failed: ' + JSON.stringify(data.errors));
    if (data.result.jwt) completion = data.result.jwt;
    console.log('Uploaded ' + bucket.length + ' assets');
  }
  if (!completion) throw new Error('Asset completion token missing');
  await writeFile(
    '.cloudflare-secrets/assets-completion.json',
    JSON.stringify({ jwt: completion }),
    { mode: 0o600 },
  );
  console.log('Asset upload complete');
} else console.log(JSON.stringify(manifest));
