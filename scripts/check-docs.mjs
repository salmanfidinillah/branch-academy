import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve, relative, sep } from 'node:path';

const root = process.cwd();
const files = [
  resolve(root, 'README.md'),
  resolve(root, 'CLOUDFLARE-DEPLOYMENT.md'),
  resolve(root, 'FIREBASE-DEPLOYMENT.md'),
];
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'archive') continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.name.endsWith('.md')) files.push(path);
  }
}
await collect(resolve(root, 'docs'));
const errors = [];
let checked = 0;
for (const file of files) {
  const markdown = await readFile(file, 'utf8');
  for (const match of markdown.matchAll(/!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1].replace(/^<|>$/g, '');
    if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
    const path = resolve(dirname(file), decodeURIComponent(target.split('#')[0]));
    const local = relative(root, path);
    if (local === '..' || local.startsWith(`..${sep}`)) {
      errors.push(`${relative(root, file)}: reference escapes project: ${target}`);
      continue;
    }
    checked++;
    try {
      if (!(await stat(path)).isFile())
        errors.push(`${relative(root, file)}: not a file: ${target}`);
    } catch {
      errors.push(`${relative(root, file)}: missing file: ${target}`);
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`${files.length} documents; ${checked} local references valid.`);
