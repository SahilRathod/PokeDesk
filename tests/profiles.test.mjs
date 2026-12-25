import { previewOptions, wikiRoot } from '../src/domain/previews.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { dex } from '../src/domain/dex.ts';
import {
  forms,
  gamePairs,
  abilitiesAt,
  byAbility,
  byMove,
  moveAt,
  movesIn,
  hasMoves,
  learners,
  evolutionMethods,
  games,
  spots,
  slotDetails,
  encounterFilters,
} from '../src/domain/field.ts';

test('form records are independent of the default variety and round-trip through move lookup', () => {
  let count = 0,
    covered = 0;
  for (const f of forms) {
    let found = false;
    for (const { group } of gamePairs) {
      const records = movesIn(f.id, group);
      count += records.length;
      if (records.length) {
        found = true;
        assert.ok(learners(records[0].id, group).includes(f.id));
        assert.ok(records.every((r) => r.name && r.method));
      } else {
        assert.equal(abilitiesAt(f, group), undefined);
      }
    }
    if (found) covered++;
  }
  assert.equal(count, 10011);
  assert.equal(covered, 106);
  const mega = forms.find((f) => f.slug === 'charizard-mega-x');
  assert.equal(movesIn(mega.id, 18).length, 77);
  assert.deepEqual(abilitiesAt(mega, 18).abilities, ['Tough Claws']);
  assert.ok(hasMoves(mega.base, 25));
  assert.deepEqual(movesIn(mega.id, 25), []);
});

test('historical attributes follow release order and leave current entries unchanged', () => {
  const recover = byMove.get(105);
  assert.equal(moveAt(recover, 20).pp, '10');
  assert.equal(moveAt(recover, 25).pp, '5');
  assert.equal(recover.pp, '5');
  assert.equal(moveAt(byMove.get(229), 18).power, '20');
  assert.equal(moveAt(byMove.get(229), 20).power, '50');
  assert.equal(moveAt(byMove.get(76), 18).power, '120');
  const piplup = dex[392];
  assert.deepEqual(abilitiesAt(piplup, 23).hidden, ['Defiant']);
  assert.deepEqual(abilitiesAt(piplup, 25).hidden, ['Competitive']);
  for (const entry of [...dex, ...forms])
    for (const { group } of gamePairs) {
      const values = abilitiesAt(entry, group);
      if (!values) {
        assert.ok(!hasMoves(entry.id, group));
        continue;
      }
      assert.ok(values.abilities.length);
      for (const name of [...values.abilities, ...values.hidden])
        assert.ok(byAbility.has(name), name);
    }
});

test('all evolution routes have game references and preserve alternate paths and form conditions', () => {
  let total = 0;
  for (const s of dex) {
    const methods = evolutionMethods(s.id);
    if (s.parent) assert.ok(methods.length, s.name);
    for (const m of methods) {
      assert.ok(m.action && m.game && m.slug);
      assert.ok(m.details.every((label) => label && !label.includes('undefined')));
      total++;
    }
  }
  assert.equal(total, 702);
  assert.deepEqual(
    evolutionMethods(94).map((m) => m.action),
    ['Trade', 'Use Linking Cord'],
  );
  assert.ok(evolutionMethods(26).some((m) => m.details.includes('Region: Alola')));
  assert.equal(evolutionMethods(869).length, 63);
  const [amped, low] = evolutionMethods(849);
  assert.match(amped.details.join(' '), /Adamant/);
  assert.doesNotMatch(amped.details.join(' '), /Modest/);
  assert.match(low.details.join(' '), /Modest/);
  assert.match(evolutionMethods(867)[0].details.join(' '), /49/);
});

test('slot details retain level ranges and condition combinations across all versions', () => {
  let count = 0;
  for (const g of games)
    for (const spot of spots(g.id)) {
      const slots = slotDetails(spot.rules);
      assert.equal(Boolean(slots.length), spot.conditional);
      if (!spot.conditional) continue;
      count++;
      assert.equal(Math.min(...slots.map((v) => v.lo)), spot.lo);
      assert.equal(Math.max(...slots.map((v) => v.hi)), spot.hi);
      for (const v of slots) assert.ok(v.labels.every(Boolean) && v.lo <= v.hi);
    }
  assert.equal(count, 20356);
  assert.ok(
    encounterFilters.some(([id, label]) => id === '250' && label === 'Weather Thunderstorm'),
  );
  const thunder = spots(33, 25, '250');
  assert.equal(thunder.length, 4);
  assert.ok(thunder.every((r) => slotDetails(r.rules).every((v) => v.ids.includes('250'))));
  assert.deepEqual(slotDetails(spots(5, 25, '5')[0].rules)[0].labels, ['Time Night']);
  assert.deepEqual(spots(1, 25, '250'), []);
});

test('the poster uses the largest measured alternative and keeps a fallback', () => {
  const sets = dex.map((s) => previewOptions(s.id));
  for (const options of sets) {
    assert.ok(options.length >= 2);
    for (const option of options) {
      assert.equal(new URL(option.url).protocol, 'https:');
      if (option.source === 'WikiDex') {
        assert.ok(option.url.startsWith(wikiRoot));
        assert.match(
          option.url.slice(wikiRoot.length),
          /^[a-f0-9]\/[a-f0-9]{2}\/latest\/\d{14}\/[a-zA-Z0-9_.%\-]+\.png$/,
        );
      } else assert.equal(new URL(option.url).hostname, 'raw.githubusercontent.com');
    }
    assert.ok(Math.min(...options[0].size) >= Math.min(...options[1].size));
  }
  assert.equal(sets.filter((o) => o[0].source !== 'HybridShivam').length, 298);
  assert.equal(sets.filter((o) => Math.min(...o[0].size) >= 1280).length, 555);
  assert.deepEqual(sets[24][0].size, [1280, 1280]);
  assert.deepEqual(sets[93][0].size, [910, 840]);
  assert.deepEqual(sets[918][0].size, [475, 475]);
});

test('each alternate print improves both the gallery floor and the available fallback order', () => {
  const upgraded = dex
    .map((s) => previewOptions(s.id))
    .filter((row) => row[0].source === 'WikiDex');
  assert.equal(upgraded.length, 225);
  for (const [best, backup] of upgraded) {
    assert.ok(Math.min(...best.size) > Math.min(...backup.size));
    assert.ok(Math.min(...backup.size) < 1280);
    assert.ok(Math.max(...best.size) <= 4096);
  }
  assert.equal(upgraded.filter(([best]) => Math.min(...best.size) >= 1280).length, 29);
  assert.equal(new Set(upgraded.map(([best]) => best.url)).size, upgraded.length);
});
