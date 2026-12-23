import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dex,
  defense,
  getSpecies,
  pilot,
  search,
  total,
  types,
  familyStages,
  coverage,
  validIds,
} from '../src/domain/dex.ts';

import { learnset, commonMoves } from '../src/domain/learnset.ts';
import { stageMedia, meetsStageSize } from '../src/domain/media.ts';
import conditions from '../src/domain/evolution.json' with { type: 'json' };
import { mkdtemp, rm, writeFile, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

test('National numbers and profile slugs are unique', () => {
  assert.deepEqual(
    dex.map((s) => s.id),
    Array.from({ length: 1025 }, (_, i) => i + 1),
  );
  assert.equal(new Set(dex.map((s) => s.slug)).size, dex.length);
  assert.equal(pilot.length, 6);
});
test('every record has six base stats, a type and a valid parent link', () => {
  for (const row of dex) {
    assert.equal(row.stats.length, 6);
    assert.ok(row.types.length && row.types.every((t) => types.includes(t)));
    if (row.parent) assert.equal(dex[row.parent - 1].family, row.family);
  }
});
test('numbers, accents, Japanese and gender symbols are searchable', () => {
  for (const [q, id] of [
    ['#0025', 25],
    ['flabebe', 669],
    ['ピカチュウ', 25],
    ['Nidoran♀', 29],
    ['nidoran-m', 32],
  ]) {
    assert.equal(search(q)[0].id, id);
  }
  assert.equal(search('charizard', 'Flying', '1').length, 1);
  assert.equal(search('charizard', 'Water').length, 0);
});
test('dual type multipliers and base stat total', () => {
  const s = getSpecies('charizard');
  assert.equal(total(s), 534);
  const match = Object.fromEntries(defense(s).map((x) => [x.name, x.multiplier]));
  assert.equal(match.Rock, 4);
  assert.equal(match.Ground, 0);
});

test('evolution families retain branches and later-generation pre-evolutions', () => {
  const stages = (slug) => familyStages(getSpecies(slug)).map((layer) => layer.map((s) => s.name));
  assert.deepEqual(stages('pikachu'), [['Pichu'], ['Pikachu'], ['Raichu']]);
  assert.equal(stages('eevee')[1].length, 8);
  assert.equal(conditions[6], 'Level 36');
  for (const species of dex) {
    if (species.parent) assert.ok(conditions[species.id]);
    const family = familyStages(species).flat();
    assert.equal(family.filter((s) => s.id === species.id).length, 1);
  }
});

test('URL and saved selections retain only distinct valid numbers in order', () => {
  assert.deepEqual(validIds(null), []);
  assert.deepEqual(validIds([6, 25, 9, 9, 0, 3.5, '13', -1, 1026, 1025, 15], 4), [6, 25, 9, 1025]);
  assert.equal(
    validIds(
      dex.map((s) => s.id),
      6,
    ).length,
    6,
  );
});

test('coverage counts weaknesses and immunities with neutral cells', () => {
  const matrix = coverage(['charizard', 'blastoise', 'pikachu'].map(getSpecies));
  assert.equal(matrix.length, 18);
  assert.deepEqual(
    matrix.find((r) => r.name === 'Electric'),
    { name: 'Electric', hits: [2, 2, 0.5], weak: 2, safe: 1 },
  );
  assert.deepEqual(
    matrix.find((r) => r.name === 'Ground'),
    { name: 'Ground', hits: [0, 1, 2], weak: 1, safe: 1 },
  );
});

test('both Flamethrower methods survive the Scarlet and Violet import', () => {
  const rows = learnset(6).filter((m) => m.name === 'Flamethrower');
  assert.deepEqual(
    rows.map((m) => m.method),
    ['Level 30', 'TM125'],
  );
  assert.equal(rows[0].power, '90');
  assert.equal(rows[0].category, 'Special');
  const all = dex.map((s) => learnset(s.id)).filter((r) => r.length);
  assert.equal(all.length, 733);
  assert.equal(all.flat().length, 45262);
  for (const row of all.flat()) {
    assert.ok(row.name && row.category && types.includes(row.type));
    assert.doesNotMatch(row.method, /undefined|TM000/);
  }
});

test('missing version data stays distinct from an empty intersection', () => {
  assert.deepEqual(learnset(10), []);
  assert.equal(commonMoves([6, 10]), null);
  assert.equal(commonMoves([6]), null);
  assert.deepEqual(commonMoves([6, 132]), []);
  const shared = commonMoves([6, 9]);
  assert.ok(shared.includes('Protect'));
  assert.equal(shared.length, new Set(shared).size);
});

test('local media requires a native 2x poster and a multi-frame HD GIF', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'pokedesk-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  assert.equal(meetsStageSize(1280, 1279), false);
  assert.deepEqual(await stageMedia(folder), { custom: false, gif: false });
  const file = join(folder, 'poster.png');
  await writeFile(file, 'invalid');
  assert.equal((await stageMedia(folder)).custom, false);
  const flat = sharp({ create: { width: 1280, height: 1280, channels: 3, background: '#b01837' } });
  await flat.clone().png().toFile(file);
  const gif = join(folder, 'idle.gif');
  await flat.clone().gif().toFile(gif);
  assert.deepEqual(await stageMedia(folder), { custom: true, gif: false });
  await copyFile('public/flecks.gif', gif);
  assert.deepEqual(await stageMedia(folder), { custom: true, gif: false });
  const second = sharp({ create: { width: 1280, height: 1280, channels: 3, background: '#551317' } });
  const data = Buffer.concat(await Promise.all([flat, second].map((f) => f.raw().toBuffer())));
  await sharp(data, { raw: { width: 1280, height: 2560, pageHeight: 1280, channels: 3 } })
    .gif({ delay: [500, 500] })
    .toFile(gif);
  assert.deepEqual(await stageMedia(folder), { custom: true, gif: true });
});
