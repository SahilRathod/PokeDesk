// Server-side only. Send just the selected page to the client.
import details from './details.json' with { type: 'json' };
import guide from './guide.json' with { type: 'json' };
import methods from './methods.json' with { type: 'json' };
import encounters from './encounters.json' with { type: 'json' };

export const { forms, abilities, items, moves, games, regions } = guide;
export type Form = (typeof forms)[number];
export type Move = (typeof moves)[number];
export type Game = (typeof games)[number];
export const gamePairs = [25, 20, 23, 18].map((group) => ({
  group,
  versions: games.filter((g) => g.group === group),
}));
export const versions = gamePairs.flatMap((g) => g.versions);
export const pairName = (group: number) =>
  games
    .filter((g) => g.group === group)
    .map((g) => g.name)
    .join(' & ');
export const byMove = new Map(moves.map((m) => [m.id, m]));
export const byAbility = new Map(abilities.map((a) => [a.name, a]));
const lists: Record<string, Record<string, string>> = methods;
const codes: Record<string, string> = {
  E: 'Egg move',
  B: 'Light Ball breeding',
  U: 'Tutor',
  Z: 'Zygarde Cube',
  M: 'Machine',
  F: 'Form change',
  R: 'Reminder',
  '0': 'On evolution',
};
type AbilitySet = { abilities: string[]; hidden: string[] };
type MoveChange = Partial<Pick<Move, 'power' | 'accuracy' | 'pp'>>;
const history: Record<string, Record<string, MoveChange>> = details.history;
const overrides: Record<string, Record<string, AbilitySet>> = details.overrides;
const paths: Record<string, { group: number; action: string; details: string[] }[]> = details.paths;

export function evolutionMethods(id: number) {
  return (paths[id] ?? []).map(({ group, ...method }) => ({
    ...method,
    game: pairName(group),
    slug: games.find((g) => g.group === group)?.slug,
  }));
}
export function moveAt(move: Move, group: number): Move {
  const change = history[group]?.[move.id];
  return change ? { ...move, ...change } : move;
}
export function abilitiesAt(
  entry: AbilitySet & { id: number },
  group: number,
): AbilitySet | undefined {
  if (!hasMoves(entry.id, group)) return;
  return overrides[group]?.[entry.id] ?? { abilities: entry.abilities, hidden: entry.hidden };
}
export function hasMoves(id: number, group: number) {
  return Boolean(lists[group]?.[id]);
}
export function movesIn(id: number, group: number) {
  const data = lists[group]?.[id];
  if (!data) return [];
  return data.split(' ').map((row) => {
    const [num, code] = row.split('-');
    const move = moveAt(byMove.get(Number(num))!, group);
    const method = code.startsWith('T') ? code : (codes[code] ?? 'Level ' + code);
    return { ...move, method };
  });
}
export function learners(mid: number, group: number) {
  const matching = new RegExp('(?:^| )' + mid + '-');
  return Object.entries(lists[group] ?? {})
    .filter(([, v]) => matching.test(v))
    .map(([key]) => Number(key));
}
export const machineFor = (id: number, group: number) =>
  items.find((i) => i.moves.some(([g, m]) => g === group && id === m));
export function stoneFor(form: Form) {
  if (form.group !== 'Mega') return;
  return items.find((i) => i.slug === form.stone);
}

const locations: Record<string, string[]> = encounters.areas;
const encounterMethods: Record<string, string> = encounters.methods;
const source: Record<string, string> = encounters.versions;
export const hasSpots = (id: number) => Boolean(source[id]);
const labels: Record<string, string> = Object.fromEntries(
  Object.entries(encounters.labels).map(([key, name]) => [
    key,
    name
      .replace(/^Time (\d\d) (\d\d) To (\d\d) (\d\d)$/, 'Time $1:$2–$3:$4')
      .replace(/^Time Minute (\d\d) To (\d\d)$/, 'Time Minutes $1–$2'),
  ]),
);
export const encounterFilters = Object.entries(labels).filter(([, label]) =>
  /^(Weather|Season|Time) /.test(label),
);
export function slotDetails(rules: string) {
  if (rules === '0') return [];
  return rules.split('/').map((row) => {
    const [lo, hi, list] = row.split(':');
    const ids = list ? list.split('.') : [];
    return { lo: +lo, hi: +hi, ids, labels: ids.map((id) => labels[id]) };
  });
}
export function spots(game: number, species = 0, condition = '') {
  if (!source[game]) return [];
  return source[game]
    .split(';')
    .filter((r) => !species || r.startsWith(species + ','))
    .flatMap((row) => {
      const cells = row.split(',');
      const [pid, area, method] = cells.slice(0, 3).map(Number);
      let lo = +cells[3],
        hi = +cells[4],
        rules = cells[5];
      if (condition) {
        const hits = slotDetails(rules).filter((v) => v.ids.includes(condition));
        if (!hits.length) return [];
        lo = Math.min(...hits.map((v) => v.lo));
        hi = Math.max(...hits.map((v) => v.hi));
        rules = hits.map((v) => [v.lo, v.hi, v.ids.join('.')].join(':')).join('/');
      }
      const [place, region] = locations[area];
      return {
        game,
        pid,
        place,
        region,
        method: encounterMethods[method],
        lo,
        hi,
        rules,
        conditional: rules !== '0',
      };
    });
}
export function recordedGames(pid: number) {
  const match = new RegExp('(?:^|;)' + pid + ',');
  return games.filter((g) => match.test(source[g.id] ?? ''));
}

// Intersect by move ID. Each member may have multiple ways to learn the same move.
export function comparisonMoves(ids: number[], group: number) {
  const books = ids.map((id) => {
    const book = new Map<number, Set<string>>();
    for (const { id: mid, method } of movesIn(id, group)) {
      if (!book.has(mid)) book.set(mid, new Set());
      book.get(mid)!.add(method);
    }
    return book;
  });
  const missing = ids.filter((_, i) => !books[i].size);
  if (missing.length || ids.length < 2) return { missing, shared: [] };
  const shared = [...books[0].keys()]
    .filter((mid) => books.every((book) => book.has(mid)))
    .map((mid) => {
      const { name, slug, type, kind, accuracy, power, pp } = moveAt(byMove.get(mid)!, group);
      return {
        name,
        slug,
        type,
        kind,
        accuracy,
        power,
        pp,
        methods: books.map((b) => [...b.get(mid)!]),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
  return { missing, shared };
}
