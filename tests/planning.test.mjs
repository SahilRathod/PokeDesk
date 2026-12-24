import assert from 'node:assert/strict';
import test from 'node:test';
import { dex, types, coverage, effectiveness, total } from '../src/domain/dex.ts';
import { slugs, speciesId } from '../src/domain/ids.ts';
import { rankSpecies, partners, coverageIdeas } from '../src/domain/recommend.ts';
import { comparisonMoves, gamePairs, movesIn } from '../src/domain/field.ts';
import { publicOrigin } from '../src/domain/origin.ts';
import { publicPaths } from '../src/domain/indexing.ts';
import { pageInfo } from '../src/app/seo.ts';

test('compact IDs stay in sync with all canonical profile routes and legacy links', () => {
  assert.deepEqual(
    slugs,
    dex.map((s) => s.slug),
  );
  for (const s of dex) {
    assert.equal(speciesId(s.slug), s.id);
    assert.equal(speciesId(String(s.id)), s.id);
  }
  for (const other of ['', '1.0', '025', 'profile', 'colors', '1026', '-1'])
    assert.equal(speciesId(other), 0);
});

test('shared moves are unique and keep every species method, including different machines per game', () => {
  for (const { group } of gamePairs) {
    const ids = [6, 9];
    const { shared, missing } = comparisonMoves(ids, group);
    assert.deepEqual(missing, []);
    const books = ids.map((id) => movesIn(id, group));
    const expected = [...new Set(books[0].map((m) => m.slug))].filter((slug) =>
      books[1].some((m) => m.slug === slug),
    );
    assert.deepEqual(shared.map((m) => m.slug).sort(), expected.sort());
    for (const m of shared)
      assert.deepEqual(
        m.methods,
        books.map((b) => [...new Set(b.filter((v) => v.slug === m.slug).map((v) => v.method))]),
      );
  }
  assert.deepEqual(comparisonMoves([6, 9], 25).shared.find((m) => m.slug === 'protect').methods, [
    ['TM007'],
    ['Level 20', 'TM007'],
  ]);
  assert.deepEqual(comparisonMoves([6, 9], 20).shared.find((m) => m.slug === 'protect').methods, [
    ['TM25'],
    ['Level 20', 'TM25'],
  ]);
  assert.deepEqual(comparisonMoves([10, 6], 25), { shared: [], missing: [10] });
  assert.deepEqual(comparisonMoves([6], 25).shared, []);
  assert.deepEqual(comparisonMoves([], 25), { shared: [], missing: [] });
  assert.ok(comparisonMoves([6, 9, 3, 25], 25).shared.every((m) => m.methods.length === 4));
});

const defaults = { metric: 'speed', type: '', gen: '', evolved: false };
test('discovery applies filters before ranking and handles an empty pool', () => {
  const result = rankSpecies({ ...defaults, gen: '1', type: 'Fire', evolved: true });
  assert.ok(result.length > 1);
  for (const { s, score } of result) {
    assert.equal(s.generation, 1);
    assert.equal(s.stats[5], score);
    assert.ok(s.types.includes('Fire'));
    assert.ok(!dex.some((v) => v.parent === s.id));
  }
  assert.ok(result.every((r, i) => !i || result[i - 1].score >= r.score));
  assert.equal(rankSpecies({ ...defaults, metric: 'total' })[0].score, Math.max(...dex.map(total)));
  assert.equal(rankSpecies({ ...defaults, type: 'Unknown' }).length, 0);
});

test('similar species exclude the entire source family and explain each match', () => {
  const like = dex[5],
    list = rankSpecies({ ...defaults, like });
  assert.ok(list.length > 950);
  for (const { s, score, shared, distance } of list) {
    assert.notEqual(s.family, like.family);
    assert.equal(
      distance,
      s.stats.reduce((acc, n, i) => acc + Math.abs(n - like.stats[i]), 0),
    );
    assert.equal(score, shared.length * 40 - distance);
    assert.ok(shared.every((t) => like.types.includes(t) && s.types.includes(t)));
  }
  assert.equal(list[0].s.name, 'Typhlosion');
});
test('partner explanations agree with the damage chart and exclude duplicates', () => {
  for (const members of [[dex[5]], [dex[5], dex[8], dex[24]], dex.slice(0, 5)]) {
    const risks = coverage(members).filter((r) => r.weak);
    const ideas = partners(members);
    assert.equal(ideas.length, 3);
    assert.equal(new Set(ideas.map((r) => [...r.s.types].sort().join('/'))).size, ideas.length);
    for (const { s, covers, risks: shared } of ideas) {
      assert.ok(!members.includes(s));
      assert.deepEqual(
        covers,
        risks.filter((r) => effectiveness(r.name, s.types) < 1).map((r) => r.name),
      );
      assert.deepEqual(
        shared,
        risks.filter((r) => effectiveness(r.name, s.types) > 1).map((r) => r.name),
      );
    }
  }
  assert.deepEqual(partners([]), []);
  assert.deepEqual(partners(dex.slice(0, 6)), []);
});

test('move recommendations only add new coverage and skip full plans', () => {
  const selected = [{ name: 'Thunderbolt', type: 'Electric', power: '90' }];
  const options = [
    ...selected,
    { name: 'Flamethrower', type: 'Fire', power: '90' },
    { name: 'Ember', type: 'Fire', power: '40' },
    { name: 'Quick Attack', type: 'Normal', power: '40' },
  ];
  const result = coverageIdeas([{ s: dex[5], options, selected }]);
  assert.equal(result.length, 1);
  assert.equal(result[0].move.name, 'Flamethrower');
  assert.deepEqual(
    result[0].gains,
    types.filter((t) => effectiveness('Fire', [t]) > 1 && effectiveness('Electric', [t]) <= 1),
  );
  assert.deepEqual(coverageIdeas([{ s: dex[5], options, selected: options }]), []);
});

test('sitemap paths are unique and exclude personal or parameterized views', () => {
  const paths = publicPaths();
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes('/discover') && paths.includes('/guide/moves/protect'));
  for (const s of dex) {
    assert.ok(paths.includes('/pokemon/' + s.slug));
    assert.ok(paths.includes('/pokemon/' + s.slug + '/moves'));
  }
  assert.ok(
    !paths.some(
      (p) =>
        p.includes('?') ||
        p.startsWith('/team') ||
        p.startsWith('/me/') ||
        p.includes('/collection'),
    ),
  );
  assert.equal(pageInfo('/private', 'Private', 'Local', true).robots.index, false);
});

test('release metadata needs a clean HTTPS origin', () => {
  assert.equal(publicOrigin(undefined), undefined);
  assert.equal(publicOrigin('https://preview.example.org/'), 'https://preview.example.org');
  for (const text of [
    'https://localhost',
    'https://127.0.0.1',
    'example',
    'http://example.org',
    'https://a:b@example.org',
    'https://example.org/a',
    'https://example.org?query=1',
    'https://example.org/#id',
  ])
    assert.throws(() => publicOrigin(text));
});
