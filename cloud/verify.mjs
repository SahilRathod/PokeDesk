// Run in the prepared Worker project. Use a disposable D1 database, separate from preview and production.
import { Miniflare } from 'miniflare';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { D1Trainers } from './domain/d1.ts';
import { blank, encode } from './domain/progress.ts';
import { newToken } from './domain/trainer-core.ts';
const origin = process.env.POKEDESK_SYNC_ORIGIN;
function worker() {
  const dir = 'dist/server';
  const cfg = JSON.parse(readFileSync(dir + '/wrangler.json', 'utf8'));
  const chunks = readdirSync(dir, { recursive: true }).filter(
    (f) => f.endsWith('.js') && f !== 'index.js',
  );
  return {
    modules: ['index.js', ...chunks].map((path) => ({
      type: 'ESModule',
      path: resolve(dir, path),
    })),
    modulesRoot: resolve(dir),
    compatibilityDate: cfg.compatibility_date,
    compatibilityFlags: cfg.compatibility_flags,
  };
}
const mf = new Miniflare({
  ...(origin
    ? worker()
    : { modules: true, script: 'export default {fetch(){return new Response("OK")}}' }),
  d1Databases: ['DB'],
  log: undefined,
});
try {
  const sql = await mf.getD1Database('DB');
  for (const file of readdirSync('drizzle')
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    const statements = readFileSync('drizzle/' + file, 'utf8')
      .split('--> statement-breakpoint')
      .map((v) => v.trim())
      .filter(Boolean);
    await sql.batch(statements.map((statement) => sql.prepare(statement)));
  }
  if (origin) {
    const host = new URL(origin).origin;
    for (const path of [
      '/health',
      '/',
      '/gallery',
      '/explore',
      '/pokemon/charizard',
      '/team',
      '/me',
      '/pokedex',
    ]) {
      const res = await mf.dispatchFetch(host + path);
      const html = await res.text();
      assert.equal(res.status, 200, path);
      assert(!html.includes('data-dgst='), path);
      if (path !== '/health') assert.match(html, /<title>.*PokeDesk.*<\/title>/);
    }
    for (const action of ['state', 'register', 'login']) {
      const res = await mf.dispatchFetch(host + '/api/trainer', {
        method: 'POST',
        headers: { origin: host, 'content-type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.enabled, true);
      if (action !== 'state') {
        assert(data.options.challenge);
        assert.match(res.headers.get('set-cookie'), /__Host-pokedesk-step=/);
      }
    }
    console.log('Compiled Worker pages and passkey options passed.');
  }
  const first = new D1Trainers(sql),
    second = new D1Trainers(sql);
  const id = newToken(),
    handle = newToken();
  const token = await first.start('register', 'test-challenge', handle);
  assert.equal((await second.take(token)).challenge, 'test-challenge');
  assert.equal(await first.take(token), null);
  const key = new Uint8Array([2, 30, 200, 0]);
  assert(await first.create(handle, { id, publicKey: key, counter: 1 }));
  assert(!(await first.create(handle, { id, publicKey: key, counter: 1 })));
  assert.deepEqual((await second.credential(id)).key, key);
  assert(await second.advance(id, handle, 1, 2));
  assert(!(await first.advance(id, handle, 1, 2)));
  const a = await first.login(handle),
    b = await second.login(handle);
  assert.equal((await second.account(b)).revision, 0);
  const progress = encode({
    ...blank,
    team: [25, 6],
    caught: [133],
    favorites: [25],
    attacks: { 6: ['Flamethrower'] },
  });
  const saves = await Promise.all([
    first.save(handle, 0, progress),
    second.save(handle, 0, progress),
  ]);
  assert.equal(saves.filter(Boolean).length, 1);
  assert.equal((await second.account(b)).data, progress);
  await assert.rejects(first.save(handle, 1, encode({ ...blank, team: [0] })));
  assert.equal((await first.account(a)).revision, 1);
  assert(!(await first.remove(handle, 0)));
  await first.logout(a);
  assert(!(await first.account(a)));
  assert(await second.account(b));
  assert(await second.remove(handle, 1));
  assert(!(await second.account(b)));
  assert(!(await second.credential(id)));
  console.log(
    'D1 verification passed for enrollment, one-use challenges, competing saves, move validation, session revocation and deletion.',
  );
} finally {
  await mf.dispose();
}
