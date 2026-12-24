import test from 'node:test';
import assert from 'node:assert/strict';
import { dex, types, defense, effectiveness, offensiveCoverage } from '../src/domain/dex.ts';
import {
  abilities,
  forms,
  items,
  moves,
  games,
  versions,
  gamePairs,
  byAbility,
  byMove,
  stoneFor,
  spots,
  recordedGames,
  learners,
  movesIn,
  hasSpots,
  machineFor,
} from '../src/domain/field.ts';
import { learnset } from '../src/domain/learnset.ts';

test('18 × 18 chart and dual-type defenses agree with every profile', () => {
  assert.equal(types.length, 18);
  for (const a of types)
    for (const b of types) assert.ok([0, 0.5, 1, 2].includes(effectiveness(a, [b])));
  for (const s of dex) {
    const defenses = new Map(defense(s).map((x) => [x.name, x.multiplier]));
    for (const a of types) assert.equal(effectiveness(a, s.types), defenses.get(a) ?? 1);
  }
  assert.equal(effectiveness('Rock', ['Fire', 'Flying']), 4);
  assert.equal(effectiveness('Grass', ['Fire', 'Flying']), 0.25);
  assert.equal(effectiveness('Ground', ['Fire', 'Flying']), 0);
  assert.equal(effectiveness('Water', ['Fire', 'Fire']), 2);
  assert.throws(() => effectiveness('Dog', ['Steel']), RangeError);
});

test('offensive coverage uses the best available type and handles immunities', () => {
  const grid = offensiveCoverage(['Fire', 'Electric']);
  assert.equal(grid.find((r) => r.type === 'Water').best, 2);
  assert.equal(grid.find((r) => r.type === 'Ground').best, 1);
  assert.equal(offensiveCoverage(['Electric']).find((r) => r.type === 'Ground').best, 0);
  assert.equal(offensiveCoverage(['Fire']).filter((r) => r.best === 2).length, 4);
});

test('catalog links use unique slugs and resolve to real abilities, species and games', () => {
  for (const records of [forms, abilities, items, moves, games]) {
    assert.equal(new Set(records.map((r) => r.slug)).size, records.length);
    for (const r of records) assert.match(r.slug, /^[a-z0-9-]+$/);
  }
  for (const s of [...dex, ...forms]) {
    for (const name of [...s.abilities, ...s.hidden]) assert.ok(byAbility.has(name));
  }
  for (const i of items) {
    for (const [id, g] of i.held) {
      assert.ok(dex[id - 1]);
      assert.ok(games.some((x) => x.id === g));
    }
    for (const id of i.targets) assert.ok(dex[id - 1]);
    for (const [group, mid] of i.moves) {
      assert.ok(byMove.has(mid));
      assert.ok(gamePairs.some((x) => x.group === group));
    }
  }
});

test('forms keep independent typing, stats, stones and introduction groups', () => {
  assert.equal(forms.length, 155);
  for (const f of forms) {
    assert.equal(f.stats.length, 6);
    assert.ok(dex[f.base - 1]);
    assert.ok(f.types.length && f.types.every((t) => types.includes(t)));
    assert.ok(games.some((g) => g.group === f.introduced));
    if (f.group === 'Mega' && f.slug !== 'rayquaza-mega')
      assert.equal(stoneFor(f)?.group, 'Mega Stones');
  }
  const x = forms.find((f) => f.slug === 'charizard-mega-x');
  assert.deepEqual(x.types, ['Fire', 'Dragon']);
  assert.deepEqual(x.abilities, ['Tough Claws']);
  assert.equal(stoneFor(x).slug, 'charizardite-x');
  assert.deepEqual(forms.find((f) => f.slug === 'raichu-alola').abilities, ['Surge Surfer']);
  assert.equal(forms.filter((f) => f.group === 'Mega').length, 97);
  assert.equal(
    items.filter((i) => i.group === 'Mega Stones' && forms.some((f) => stoneFor(f)?.id === i.id)).length,
    92,
  );
});

test('all 1,025 species have at least one supported game pair and no missing move references', () => {
  let records = 0;
  assert.equal(versions.length, 8);
  for (const s of dex) {
    const all = gamePairs.flatMap((g) => movesIn(s.id, g.group));
    assert.ok(all.length, s.name);
    for (const m of all) assert.ok(m.name && m.method && types.includes(m.type) && m.kind);
    records += all.length;
    assert.equal(movesIn(s.id, 25).length, learnset(s.id).length);
  }
  assert.equal(records, 160309);
});

test('machine numbers and backwards links stay specific to the game', () => {
  assert.deepEqual(
    movesIn(6, 25)
      .filter((m) => m.id === 53)
      .map((m) => m.method),
    ['Level 30', 'TM125'],
  );
  assert.deepEqual(
    movesIn(6, 20)
      .filter((m) => m.id === 53)
      .map((m) => m.method),
    ['Level 30', 'TR02'],
  );
  assert.equal(machineFor(53, 20).slug, 'tr02');
  assert.equal(machineFor(53, 25).slug, 'tm125');
  assert.ok(learners(53, 25).includes(6));
  assert.deepEqual(movesIn(10, 25), []);
  assert.ok(movesIn(10, 20).length);
});

test('encounters stay scoped to version and species and preserve missing coverage', () => {
  const records = games.flatMap((g) => spots(g.id));
  assert.equal(records.length, 45798);
  assert.equal(games.filter((g) => hasSpots(g.id)).length, 41);
  for (const r of records) assert.ok(dex[r.pid - 1] && r.place && r.method && r.lo <= r.hi);
  assert.ok(recordedGames(25).some((g) => g.slug === 'red'));
  const loc = spots(1, 25).find((r) => r.place === 'Viridian Forest');
  assert.deepEqual([loc.lo, loc.hi, loc.method], [3, 5, 'Walk']);
  assert.deepEqual(spots(40), []);
});
