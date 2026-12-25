import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dex, search, effectiveness, familyStages } from '../src/domain/dex.ts';
import { evolutionMethods } from '../src/domain/field.ts';
import {
  readFilters,
  filterSpecies,
  queryString,
  suggestions,
  lineage,
  stage,
} from '../src/domain/explore.ts';
import { publicPaths } from '../src/domain/indexing.ts';
const parse = (query) => readFilters((k) => new URLSearchParams(query).get(k) ?? '');
const run = (query) => filterSpecies(parse(query));
test('Japanese, national numbers, marks and gender symbols survive indexed lookup', () => {
  for (const s of dex) {
    assert.ok(search(s.japanese).includes(s));
    assert.ok(search(s.name).includes(s));
    assert.deepEqual(search('#' + String(s.id).padStart(4, '0')), [s]);
  }
  assert.equal(search('Nidoran♀')[0].id, 29);
  assert.equal(search('Nidoran♂')[0].id, 32);
});
test('advanced filters intersect, include hidden abilities and survive pagination', () => {
  const q =
    'gen=1&type=flying&also=fire&stage=final&ability=Solar+Power&shape=Dual&stat=speed&min=100&max=100&sort=speed&resists=Ground';
  assert.deepEqual(run(q), [dex[5]]);
  assert.deepEqual(parse(queryString(parse(q), 2)), parse(q));
  assert.equal(run('min=700&max=699').length, 0);
  assert.equal(run('shape=Single&type=fire&also=flying').length, 0);
  assert.equal(
    run('type=oops&gen=-1&ability=unknown&min=NaN&stat=oops&sort=%20').length,
    dex.length,
  );
  const list = run('resists=Ground&sort=speed');
  assert(
    list.length > 48 &&
      list.every(
        (s, i) =>
          effectiveness('Ground', s.types) < 1 && (!i || list[i - 1].stats[5] >= s.stats[5]),
      ),
  );
});
test('all paths start at a base and only follow their own branch', () => {
  const methods = [];
  for (const s of dex) {
    const path = lineage(s),
      stages = familyStages(s);
    assert.equal(path.at(-1), s);
    assert.equal(path[0].parent, 0);
    assert(stages[path.length - 1].includes(s));
    if (s.parent) {
      assert.equal(path.at(-2).id, s.parent);
      const routes = evolutionMethods(s.id);
      assert.ok(routes.length && routes.every((r) => r.action && r.game));
      methods.push(...routes);
    }
  }
  assert.equal(methods.length, 702);
  assert.deepEqual(
    lineage(dex[268]).map((s) => s.name),
    ['Wurmple', 'Cascoon', 'Dustox'],
  );
  assert.deepEqual(lineage(dex[5]).map(stage), ['Base', 'Middle', 'Final']);
  assert.equal(stage(dex[383]), 'Standalone');
  assert.equal(familyStages(dex[132])[1].length, 8);
  assert(publicPaths().includes('/explore'));
});
test('personal suggestions cover each signal and never repeat or recommend known species', () => {
  const signals = { caught: [133], favorites: [25], recent: [131], team: [6] };
  const rows = suggestions(signals);
  assert.deepEqual(rows, suggestions(signals));
  assert.equal(new Set(rows.map((x) => x.s.id)).size, rows.length);
  assert(rows.every((r) => r.reason && !Object.values(signals).flat().includes(r.s.id)));
  for (const group of ['Evolution', 'Favorite', 'Recent', 'Team fit'])
    assert(rows.some((x) => x.group === group));
  assert(rows.filter((r) => r.group === 'Evolution').every((r) => r.s.parent === 133));
  const blank = { caught: [], favorites: [], recent: [], team: [] };
  assert(suggestions(blank).every((r) => r.group === 'Spotlight'));
  assert.deepEqual(suggestions({ ...blank, caught: dex.map((s) => s.id) }), []);
  assert(!suggestions({ ...blank, team: [1, 2, 3, 4, 5, 6] }).some((r) => r.group === 'Team fit'));
});
