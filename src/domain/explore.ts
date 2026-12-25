import { dex, search, total, types, effectiveness, type Species } from './dex.ts';
import { rankings, partners } from './recommend.ts';

const parents = new Set(dex.map((s) => s.parent));
export const stages = ['Base', 'Middle', 'Final', 'Standalone'];
export const abilities = [...new Set(dex.flatMap((s) => [...s.abilities, ...s.hidden]))].sort();
export const typeOptions = [...types].sort();
export const orders = ['name', ...rankings];
export const shapes = ['Single', 'Dual'];
export function stage(s: Species) {
  if (parents.has(s.id)) return s.parent ? 'Middle' : 'Base';
  return s.parent ? 'Final' : 'Standalone';
}

export function readFilters(read: (key: string) => string) {
  const choice = (key: string, options: string[]) =>
    options.find((t) => t.toLowerCase() === read(key).toLowerCase()) ?? '';
  const bound = (key: string) => (/^\d{1,3}$/.test(read(key)) ? read(key) : '');
  return {
    q: read('q').trim().slice(0, 100),
    type: choice('type', types),
    gen: /^[1-9]$/.test(read('gen')) ? read('gen') : '',
    also: choice('also', types),
    shape: choice('shape', shapes),
    stage: choice('stage', stages),
    ability: choice('ability', abilities),
    resists: choice('resists', types),
    stat: choice('stat', rankings) || 'total',
    min: bound('min'),
    max: bound('max'),
    sort: choice('sort', orders),
  };
}
export type Filters = ReturnType<typeof readFilters>;
export function queryString(filters: Filters, page = 1) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filters))
    if (v && !(k === 'stat' && v === 'total')) params.set(k, v);
  if (page > 1) params.set('page', String(page));
  return params.toString();
}
export function measure(s: Species, key: string) {
  const i = rankings.indexOf(key) - 1;
  return i < 0 ? total(s) : s.stats[i];
}
export function filterSpecies(f: Filters) {
  const rows = search(f.q, f.type, f.gen).filter(
    (s) =>
      (!f.also || s.types.includes(f.also)) &&
      (!f.shape || s.types.length === shapes.indexOf(f.shape) + 1) &&
      (!f.stage || stage(s) === f.stage) &&
      (!f.ability || s.abilities.includes(f.ability) || s.hidden.includes(f.ability)) &&
      (!f.resists || effectiveness(f.resists, s.types) < 1) &&
      (!f.min || measure(s, f.stat) >= Number(f.min)) &&
      (!f.max || measure(s, f.stat) <= Number(f.max)),
  );
  if (f.sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  else if (f.sort) rows.sort((a, b) => measure(b, f.sort) - measure(a, f.sort) || a.id - b.id);
  return rows;
}

export function lineage(s: Species) {
  const route = [s];
  while (route[0].parent) route.unshift(dex[route[0].parent - 1]);
  return route;
}

export type Signals = { favorites: number[]; team: number[]; caught: number[]; recent: number[] };
export type PickRow = { s: Species; reason: string; group: string };
export function suggestions({ favorites, team, caught, recent }: Signals) {
  const seen = new Set([...favorites, ...team, ...caught, ...recent]);
  const pool = dex.filter((s) => !seen.has(s.id));
  const added = new Set<number>();
  const rows: PickRow[] = [];
  const add = (s: Species, reason: string, group: string) => {
    if (!s || added.has(s.id) || seen.has(s.id)) return;
    added.add(s.id);
    rows.push({ s, reason, group });
  };
  const collected = new Set(caught);
  const next = pool.filter((s) => s.parent && collected.has(s.parent));
  const teamMatches = partners(
    team.map((id) => dex[id - 1]),
    pool,
  );
  const seeds = [
    ...new Set([...favorites.slice(0, 4), ...recent.slice(0, 3), ...team.slice(0, 2)]),
  ].map((id) => dex[id - 1]);
  const matches = seeds.map((ref) => {
    // Compare only unseen families that share at least one type with the seed.
    const scored = pool
      .filter((s) => s.family !== ref.family && s.types.some((t) => ref.types.includes(t)))
      .map((s) => ({ s, gap: s.stats.reduce((n, v, i) => n + Math.abs(v - ref.stats[i]), 0) }))
      .sort((a, b) => a.gap - b.gap || a.s.id - b.s.id);
    const families = new Set<number>();
    return {
      ref,
      list: scored.filter(({ s }) => {
        if (families.has(s.family)) return false;
        families.add(s.family);
        return true;
      }),
    };
  });
  for (let i = 0; i < Math.max(3, next.length); i++) {
    const n = next[i],
      p = teamMatches[i];
    if (n) add(n, 'Evolves from ' + dex[n.parent - 1].name + ' in your collection.', 'Evolution');
    if (p)
      add(
        p.s,
        'Takes reduced damage from ' +
          new Intl.ListFormat('en').format(p.covers) +
          ' attacks that threaten your team.',
        'Team fit',
      );
    if (i < 3)
      for (const { ref, list } of matches) {
        const candidate = list.find(({ s }) => !added.has(s.id));
        if (candidate) {
          const { s, gap } = candidate;
          add(
            s,
            'Shares ' +
              s.types.filter((t) => ref.types.includes(t)).join(' and ') +
              ' typing with ' +
              ref.name +
              '. The six base stats differ by ' +
              gap +
              ' points in total.',
            favorites.includes(ref.id)
              ? 'Favorite'
              : recent.includes(ref.id)
                ? 'Recent'
                : 'Teammate',
          );
        }
      }
  }
  for (const id of [133, 448, 6, 131, 196, 384, 25, 282, 911, 94, 1006, 3]) {
    const s = dex[id - 1];
    add(s, s.category + ' · ' + total(s) + ' base stat total.', 'Spotlight');
  }
  for (const s of pool) {
    if (rows.length >= 12) break;
    add(s, 'Missing from your collection.', 'Unseen');
  }
  return rows;
}
