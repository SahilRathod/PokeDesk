import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { dex } from '../src/domain/dex.ts';
import { galleryIndex } from '../src/domain/previews.ts';
import { Trainers, newToken, syncOrigin, storeFile } from '../src/domain/trainer-store.ts';
import { blank, encode, decode } from '../src/domain/progress.ts';
import { publicPaths } from '../src/domain/indexing.ts';
import { pageInfo } from '../src/app/seo.ts';
function memory(t) {
  const db = new Trainers(':memory:');
  t.after(() => db.db.close());
  return db;
}
function enroll(db) {
  const handle = newToken();
  const key = { id: newToken(), publicKey: new Uint8Array([1, 2, 3]), counter: 0 };
  assert.equal(db.create(handle, key), true);
  return { handle, key, token: db.login(handle) };
}

test('gallery requires 1280 pixels on both axes and keeps smaller previews off the wall', () => {
  const index = galleryIndex(dex);
  assert.equal(index.length, 555);
  assert.equal(new Set(index.map((r) => r.s.id)).size, index.length);
  assert(index.every((r) => r.edge >= 1280));
  assert.deepEqual(
    index.slice(0, 3).map((r) => r.s.name),
    ['Charizard', 'Pikachu', 'Rayquaza'],
  );
  assert.equal(index.filter((r) => r.edge > 1280).length, 79);
  assert.equal(galleryIndex(dex, '', 2048).length, 46);
  const large = galleryIndex(dex, '', 3000, 'largest');
  assert.equal(large[0].edge, 3535);
  assert(large.every((r, i) => r.edge >= 3000 && (!i || r.edge <= large[i - 1].edge)));
  const water = galleryIndex(dex, 'Water', 1280, 'national');
  assert(
    water.length &&
      water.every((r, i) => r.s.types.includes('Water') && (!i || r.s.id > water[i - 1].s.id)),
  );
  assert.deepEqual(galleryIndex(dex, '', 4000), []);
});
test('gallery is public while personal data, health and the sync endpoint stay out of the sitemap', () => {
  const paths = publicPaths();
  assert(paths.includes('/gallery'));
  assert.equal(paths.length, 4656);
  for (const p of ['/me', '/api/trainer', '/health']) assert(!paths.includes(p));
  assert.deepEqual(pageInfo('/me', 'Account', 'Profile', true).robots, {
    index: false,
    follow: false,
  });
});
test('sync is opt-in and accepts HTTPS origins or explicit localhost development', () => {
  assert.equal(syncOrigin(undefined), undefined);
  assert.equal(syncOrigin('http://localhost:3000/'), 'http://localhost:3000');
  assert.equal(syncOrigin('https://app.example.org/'), 'https://app.example.org');
  for (const input of [
    'http://app.example.org',
    'https://user:pass@host.test',
    'http://localhost:3000/x',
    'https://host.test/?a=1',
  ])
    assert.throws(() => syncOrigin(input));
  assert.throws(() => storeFile('public'));
});
test('passkey ceremonies are single use and expire', (t) => {
  const db = memory(t);
  const one = db.start('register', 'challenge', 'trainer');
  assert.deepEqual(
    { ...db.take(one) },
    { action: 'register', challenge: 'challenge', handle: 'trainer' },
  );
  assert.equal(db.take(one), undefined);
  const two = db.start('login', 'second', '');
  db.db.exec('UPDATE ceremonies SET expires=0');
  assert.equal(db.take(two), undefined);
});
test('separate accounts, sessions, counters and revocation', (t) => {
  const db = memory(t),
    a = enroll(db),
    b = enroll(db);
  assert(!db.create(newToken(), a.key));
  assert.equal(db.credential(a.key.id).handle, a.handle);
  assert(db.advance(a.key.id, a.handle, 0, 1));
  assert(!db.advance(a.key.id, a.handle, 0, 2));
  const second = db.login(a.handle);
  db.logout(a.token);
  assert(!db.account(a.token));
  assert.equal(db.account(second).handle, a.handle);
  assert(db.remove(a.handle, 0));
  assert(!db.account(second));
  assert.equal(db.account(b.token).handle, b.handle);
  db.db.exec('UPDATE sessions SET expires=0');
  assert(!db.account(b.token));
});
test('sync validates move plans and team size and rejects stale edits atomically', (t) => {
  const db = memory(t),
    { handle, token } = enroll(db);
  const data = {
    ...blank,
    team: [6],
    attacks: { 6: ['Flamethrower'] },
    favorites: [25],
    caught: [1, 2],
  };
  for (const bad of [
    { team: [1, 2, 3, 4, 5, 6, 7] },
    { caught: [1026] },
    { favorites: [25, 25] },
    { attacks: { 6: ['Invalid move'] } },
  ])
    assert.throws(() => db.save(handle, 0, encode({ ...blank, ...bad })));
  assert.equal(db.account(token).revision, 0);
  assert.equal(db.save(handle, 0, encode(data)).revision, 1);
  assert.equal(db.save(handle, 0, encode(blank)), undefined);
  assert(!db.remove(handle, 0));
  assert.deepEqual(decode(db.account(token).data), data);
});
test('a second server process can restore progress from the private SQLite file', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'pokedesk-sync-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = storeFile(folder),
    db = new Trainers(file);
  const { handle, token } = enroll(db);
  db.save(handle, 0, encode({ ...blank, caught: [25] }));
  db.db.close();
  const reopened = new Trainers(file);
  try {
    assert.deepEqual(decode(reopened.account(token).data).caught, [25]);
  } finally {
    reopened.db.close();
  }
});

test('gallery keeps both original dimensions and filters rectangular images by the shorter side', () => {
  const print = galleryIndex(dex).find(({ s }) => s.id === 1);
  assert.deepEqual([print.width, print.height, print.edge], [1450, 1338, 1338]);
  assert(!galleryIndex(dex, '', 1400).some(({ s }) => s.id === 1));
});
