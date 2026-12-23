import snapshot from './scarlet-violet.json' with { type: 'json' };

const sets: Record<string, string> = snapshot.sets;
const moves: Record<string, string[]> = snapshot.moves;
const codes: Record<string, string> = {
  E: 'Egg move',
  B: 'Light Ball breeding',
  F: 'Form change',
  R: 'Reminder',
  '0': 'On evolution',
};

export function learnset(id: number) {
  if (!sets[id]) return [];
  return sets[id].split(' ').map((entry) => {
    const [mid, code] = entry.split('-');
    const [name, type, power, accuracy, pp, kind] = moves[mid];
    const method = code.startsWith('T')
      ? 'TM' + code.slice(1).padStart(3, '0')
      : (codes[code] ?? 'Level ' + code);
    const category = ['', 'Status', 'Physical', 'Special'][Number(kind)];
    return { name, type, power, accuracy, pp, category, method };
  });
}
export function commonMoves(ids: number[]) {
  const sets = ids.map((id) => new Set(learnset(id).map((m) => m.name)));
  if (sets.length < 2 || sets.some((set) => !set.size)) return null;
  return [...sets[0]].filter((move) => sets.every((list) => list.has(move))).sort();
}
