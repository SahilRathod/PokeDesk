import species from './species.json' with { type: 'json' };
import chart from './types.json' with { type: 'json' };

export type Species = (typeof species)[number];
export const dex = species;
export const types = chart.labels;
export const pilot = [6, 25, 94, 384, 1006, 1025].map(id => dex.find(s => s.id === id)!);
export const number = (id: number) => String(id).padStart(4, '0');
export const total = (s: Species) => s.stats.reduce((sum, n) => sum + n, 0);

export function getSpecies(value: string) {
  return dex.find(s => s.slug === value || String(s.id) === value);
}
function normalize(text: string) {
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replaceAll('♀', 'f').replaceAll('♂', 'm').replace(/[^\p{L}\p{N}]/gu, '');
}
export function search(term = '', type = '', generation = '') {
  const q = normalize(term);
  return dex.filter(s => (!type || s.types.includes(type)) &&
    (!generation || String(s.generation) === generation) &&
    (!q || (/^\d+$/.test(q) ? s.id === Number(q) :
      [s.name, s.slug, s.japanese].some(value => normalize(value).includes(q)))));
}
export function defense(s: Species) {
  return types.map((name, i) => ({
    name,
    multiplier: s.types.reduce((acc, t) => acc * chart.damage[i][types.indexOf(t)], 1)
  })).filter(t => t.multiplier !== 1).sort((a,b) => b.multiplier - a.multiplier);
}
