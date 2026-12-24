import species from './species.json' with { type: 'json' };
import chart from './types.json' with { type: 'json' };

export type Species = (typeof species)[number];
export const dex = species;
export const types = chart.labels;
export const pilot = [6, 25, 94, 384, 1006, 1025].map((id) => dex.find((s) => s.id === id)!);
export const number = (id: number) => String(id).padStart(4, '0');
export const total = (s: Species) => s.stats.reduce((sum, n) => sum + n, 0);

export function getSpecies(value: string) {
  return dex.find((s) => s.slug === value || String(s.id) === value);
}
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replaceAll('♀', 'f')
    .replaceAll('♂', 'm')
    .replace(/[^\p{L}\p{N}]/gu, '');
}
export function search(term = '', type = '', generation = '') {
  const q = normalize(term);
  return dex.filter(
    (s) =>
      (!type || s.types.includes(type)) &&
      (!generation || String(s.generation) === generation) &&
      (!q ||
        (/^\d+$/.test(q)
          ? s.id === Number(q)
          : [s.name, s.slug, s.japanese].some((value) => normalize(value).includes(q)))),
  );
}
export function defense(s: Species) {
  return types
    .map((name, i) => ({
      name,
      multiplier: s.types.reduce((acc, t) => acc * chart.damage[i][types.indexOf(t)], 1),
    }))
    .filter((t) => t.multiplier !== 1)
    .sort((a, b) => b.multiplier - a.multiplier);
}

export const statNames = ['HP', 'Attack', 'Defense', 'Sp. Attack', 'Sp. Defense', 'Speed'];
export const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
export const regions = [
  'Kanto',
  'Johto',
  'Hoenn',
  'Sinnoh',
  'Unova',
  'Kalos',
  'Alola',
  'Galar',
  'Paldea',
];
export const homeRegion = (s: Species) =>
  s.id >= 899 && s.id <= 905 ? 'Hisui' : regions[s.generation - 1];

export function validIds(input: unknown, limit = dex.length): number[] {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter((id) => Number.isInteger(id) && id > 0 && id <= dex.length))].slice(
    0,
    limit,
  );
}
export function familyStages(s: Species) {
  const family = dex.filter((x) => x.family === s.family);
  const stages: Species[][] = [];
  let row = family.filter((x) => !x.parent);
  while (row.length && stages.length < family.length) {
    stages.push(row);
    const earlier = new Set(row.map((m) => m.id));
    row = family.filter((m) => earlier.has(m.parent));
  }
  return stages;
}
export function coverage(members: Species[]) {
  const matchups = members.map((s) => new Map(defense(s).map((x) => [x.name, x.multiplier])));
  return types.map((name) => {
    const hits = matchups.map((map) => map.get(name) ?? 1);
    return {
      name,
      hits,
      weak: hits.filter((n) => n > 1).length,
      safe: hits.filter((n) => n < 1).length,
    };
  });
}

export function effectiveness(move: string, targets: string[]) {
  const attack = types.indexOf(move);
  if (attack < 0 || targets.some((t) => !types.includes(t))) throw new RangeError('Unknown type');
  return [...new Set(targets)].reduce((value, t) => value * chart.damage[attack][types.indexOf(t)], 1);
}

export function offensiveCoverage(attacks: string[]) {
  return types.map((type) => ({
    type,
    best: Math.max(0, ...attacks.map((a) => effectiveness(a, [type]))),
  }));
}
