import assert from 'node:assert/strict';
import test from 'node:test';
import {
  blank,
  decode,
  encode,
  mergeProgress,
  updateFile,
  maxFileBytes,
} from '../src/domain/progress.ts';
import { learnset } from '../src/domain/learnset.ts';
import sizes from '../src/domain/media-sizes.json' with { type: 'json' };
import { dex } from '../src/domain/dex.ts';
import sharp from 'sharp';

const sample = {
  caught: [25, 6],
  favorites: [25],
  team: [6, 25],
  attacks: { 6: ['Flamethrower'], 25: ['Thunderbolt'] },
};
test('versioned backups round trip without exporting history or UI state', () => {
  assert.deepEqual(
    decode(encode({ ...sample, recent: [12], private: 'omitted' }), learnset),
    sample,
  );
  assert.deepEqual(decode(encode(blank), learnset), blank);
  assert(!encode({ ...sample, recent: [27] }).includes('recent'));
  const max = {
    ...sample,
    caught: dex.map((s) => s.id),
    favorites: dex.map((s) => s.id),
    attacks: {},
  };
  for (const s of dex) {
    const moves = [
      ...new Set(
        learnset(s.id)
          .filter((m) => m.category !== 'Status')
          .map((m) => m.name),
      ),
    ].slice(0, 4);
    if (moves.length) max.attacks[s.id] = moves;
  }
  const file = encode(max);
  assert(Buffer.byteLength(file) < maxFileBytes);
  assert.deepEqual(decode(file, learnset), max);
});
test('invalid versions, teams, IDs, and impossible moves fail as a whole', () => {
  for (const change of [
    { version: 2 },
    { format: 'guide' },
    { favorites: [25, 25] },
    { team: [1, 2, 3, 4, 5, 6, 7] },
    { team: [12, 0] },
    { team: [1.5] },
    { team: ['6'] },
    { caught: [1026] },
    { attacks: [] },
    { attacks: { '025': ['Thunderbolt'] } },
    { attacks: { 6: ['Flamethrower', 'Flamethrower'] } },
    { attacks: { 25: ['Flamethrower'] } },
    { attacks: { 6: ['Protect'] } },
    { attacks: { 6: ['a', 'b', 'c', 'd', 'e'] } },
  ])
    assert.throws(() =>
      decode(JSON.stringify({ ...JSON.parse(encode(sample)), ...change }), learnset),
    );
  for (const text of ['{', '', 'null', '{"favorites":[6]}', ' '.repeat(maxFileBytes + 1)])
    assert.throws(() => decode(text, learnset));
});
test('merge preserves local order, protects move choices and stops at six', () => {
  const incoming = {
    caught: [21, 25],
    favorites: [25, 1],
    team: [21, 22, 23, 24, 1, 2],
    attacks: { 6: ['Blast Burn'], 1: ['Tackle'] },
  };
  const next = mergeProgress(sample, incoming);
  assert.deepEqual(next, {
    caught: [25, 6, 21],
    favorites: [25, 1],
    team: [6, 25, 21, 22, 23, 24],
    attacks: { ...sample.attacks, 1: ['Tackle'] },
  });
  assert.deepEqual(mergeProgress(next, incoming), next);
  assert.deepEqual(sample.team, [6, 25]);
});
test('an externally changed file is never overwritten by the next save', async () => {
  let contents = 'local',
    closed = 0,
    aborted = 0;
  const handle = {
    getFile: async () => new Blob([contents]),
    createWritable: async ({ mode }) => {
      assert.equal(mode, 'exclusive');
      return {
        write: async (text) => {
          contents = text;
        },
        close: async () => {
          closed++;
        },
        abort: async () => {
          aborted++;
        },
      };
    },
  };
  await updateFile(handle, 'local', 'edited');
  await assert.rejects(updateFile(handle, 'local', 'stale'), /changed/);
  assert.deepEqual([contents, closed, aborted], ['edited', 1, 1]);
});
test('media audit covers each National entry without assigning a missing GIF', async () => {
  assert.equal(sizes.length, dex.length);
  assert(
    sizes.every(
      (row) => [2, 4].includes(row.length) && row.every((n) => Number.isInteger(n) && n > 0),
    ),
  );
  assert.equal(sizes.filter(([w, h]) => Math.min(w, h) >= 1280).length, 524);
  assert.equal(sizes.filter((row) => row.length === 4).length, 1011);
  assert.deepEqual(sizes[5], [1280, 1280, 133, 140]);
  assert.equal(sizes[1024].length, 2);
  const info = await sharp('public/halo.gif', { animated: true }).metadata();
  assert(info.pages > 1 && info.width >= 1280 && info.pageHeight >= 1280 && info.hasAlpha);
});
