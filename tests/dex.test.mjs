import test from 'node:test';
import assert from 'node:assert/strict';
import {dex,defense,getSpecies,pilot,search,total,types} from '../src/domain/dex.ts';

test('National numbers and profile slugs are unique', () => {
  assert.deepEqual(dex.map(s=>s.id),Array.from({length:1025},(_,i)=>i+1));
  assert.equal(new Set(dex.map(s=>s.slug)).size,dex.length);
  assert.equal(pilot.length,6);
});
test('every record has six base stats, a type and a valid parent link', () => {
  for (const row of dex) {
    assert.equal(row.stats.length,6);
    assert.ok(row.types.length && row.types.every(t=>types.includes(t)));
    if (row.parent) assert.equal(dex[row.parent-1].family,row.family);
  }
});
test('numbers, accents, Japanese and gender symbols are searchable', () => {
  for(const [q,id] of [['#0025',25],['flabebe',669],['ピカチュウ',25],['Nidoran♀',29],['nidoran-m',32]]) {
    assert.equal(search(q)[0].id,id);
  }
  assert.equal(search('charizard','Flying','1').length,1);
  assert.equal(search('charizard','Water').length,0);
});
test('dual type multipliers and base stat total', () => {
  const s=getSpecies('charizard');
  assert.equal(total(s),534);
  const match=Object.fromEntries(defense(s).map(x=>[x.name,x.multiplier]));
  assert.equal(match.Rock,4);
  assert.equal(match.Ground,0);
});
