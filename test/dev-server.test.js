import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

test('dua preview memakai WebSocket di port HTTP masing-masing', { timeout: 20_000 }, async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'branch-academy-dev-test-'));
  const children = [];
  const sockets = [];
  t.after(async () => {
    for (const socket of sockets) socket.close();
    await Promise.all(
      children.map(async ({ child, closed }) => {
        child.kill();
        await closed;
      }),
    );
    assert.equal(dirname(resolve(directory)), resolve(tmpdir()));
    await rm(directory, { recursive: true, force: true });
  });
  const start = async (index) => {
    const child = spawn(process.execPath, ['server/index.js', '--dev'], {
      env: {
        ...process.env,
        PORT: '0',
        ACADEMY_MODE: 'local',
        K_SERVICE: '',
        ACADEMY_PUBLIC_ORIGIN: '',
        ACADEMY_POWERSHELL: '',
        ACADEMY_LOCAL_FILE: join(directory, index + '.json'),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    children.push({ child, closed: once(child, 'close') });
    let stderr = '';
    child.stderr.on('data', (data) => {
      stderr += data;
    });
    const origin = await new Promise((resolveUrl, reject) => {
      let output = '';
      child.once('error', reject);
      child.once('close', () => reject(new Error(stderr || 'Preview berhenti.')));
      child.stdout.on('data', (data) => {
        output += data;
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url) resolveUrl(url);
      });
    });
    const client = await (await fetch(origin + '/@vite/client')).text();
    const token = client.match(/const wsToken = ("[^"]+");/)?.[1];
    assert.ok(token, 'Client Vite menyediakan token WebSocket.');
    const socket = new WebSocket(
      origin.replace('http:', 'ws:') + '/?token=' + JSON.parse(token),
      'vite-hmr',
    );
    sockets.push(socket);
    const [message] = await once(socket, 'message', { signal: AbortSignal.timeout(5000) });
    assert.equal(JSON.parse(message.data).type, 'connected');
    assert.doesNotMatch(stderr, /already in use|EADDRINUSE/);
    return origin;
  };
  const [first, second] = await Promise.all([start(1), start(2)]);
  assert.notEqual(first, second);
});
