// Exercise the exact packaged files in a disposable directory without real accounts.
import { spawn } from 'node:child_process';
import { cp, mkdtemp, rm, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { publicOrigin } from './src/domain/origin.ts';
import { publicPaths } from './src/domain/indexing.ts';

const origin = publicOrigin(process.env.POKEDESK_ORIGIN);
const root = await mkdtemp(join(tmpdir(), 'pokedesk-stage-'));
const run = join(root, 'app');
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const { port } = probe.address();
await new Promise((resolve) => probe.close(resolve));
const base = 'http://127.0.0.1:' + port;
const allowed = 'http://localhost:' + port;
let child;
try {
  await cp('.next/standalone', run, { recursive: true });
  const listing = await readdir(run);
  assert(
    !listing.some((f) => f.startsWith('.env') || f === 'private'),
    'Remove private files from runtime',
  );
  child = spawn(process.execPath, ['server.js'], {
    cwd: run,
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: String(port),
      HOSTNAME: '127.0.0.1',
      POKEDESK_SYNC_ORIGIN: allowed,
      POKEDESK_DATA_DIR: join(root, 'test-data'),
      NO_PROXY: '127.0.0.1,localhost',
      NODE_USE_ENV_PROXY: '0',
    },
  });
  for (let retry = 0; retry < 60; retry++) {
    if (child.exitCode !== null) throw Error('Server failed to start');
    if (
      await fetch(base + '/health')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await wait(150);
  }
  async function load(path) {
    const response = await fetch(base + path, {
      signal: AbortSignal.timeout(15000),
      headers: { 'user-agent': 'Googlebot' },
    });
    assert.equal(response.status, 200, path);
    return response.text();
  }
  assert.equal(JSON.parse(await load('/health')).ok, true);
  for (const path of [
    '/',
    '/gallery?size=2048',
    '/explore?species=sylveon',
    '/pokedex?type=Fire&also=Flying&stage=Final',
    '/discover',
    '/compare?ids=6,9',
    '/pokemon/charizard',
    '/pokemon/bulbasaur',
    '/me',
    '/me/favorites',
    '/team',
    '/guide/collection',
  ]) {
    const html = await load(path);
    const personal = ['/me', '/me/favorites', '/team', '/guide/collection'].includes(path);
    if (!origin || personal) assert.match(html, /name="robots" content="noindex/, path);
    else
      assert.equal(
        new URL(html.match(/rel="canonical" href="([^"]*)"/)?.[1]).href,
        origin + path.split('?')[0],
        path,
      );
    if (path === '/' || path.startsWith('/explore'))
      for (const part of new Set(html.match(/\/_next\/static\/[^" ]+?\.(?:js|css)/g)))
        assert.equal((await fetch(base + part)).status, 200, part);
  }
  assert.match(await load('/explorer-sw.js'), /pokedesk-guide-v1/);
  const sitemap = await load('/sitemap.xml');
  assert.equal(sitemap.match(/<loc>/g)?.length ?? 0, origin ? publicPaths().length : 0);
  assert((await load('/robots.txt')).includes(origin ? origin + '/sitemap.xml' : 'Disallow: /'));
  function request(action, where = allowed, values = {}) {
    return fetch(base + '/api/trainer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin: where },
      body: JSON.stringify({ action, ...values }),
    });
  }
  const session = await request('state');
  assert.match(session.headers.get('cache-control'), /no-store/);
  assert.deepEqual(await session.json(), { enabled: true, account: null });
  assert.equal((await request('state', 'https://different.example')).status, 403);
  assert.equal((await request('save')).status, 401);
  const step = await request('login');
  assert.equal(step.status, 200);
  assert.match(step.headers.get('set-cookie'), /HttpOnly/i);
  assert.match(step.headers.get('set-cookie'), /SameSite=Strict/i);
  assert.equal((await step.json()).options.rpId, 'localhost');
  console.log('Standalone server passed route, metadata, asset, health and session checks.');
} finally {
  if (child && child.exitCode === null) {
    const exited = once(child, 'exit');
    child.kill('SIGTERM');
    await exited;
  }
  await rm(root, { recursive: true, force: true });
}
