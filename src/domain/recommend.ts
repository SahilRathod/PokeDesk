import { dex, total, effectiveness, types, coverage, statNames, type Species } from './dex.ts';

export const rankings = ['total', 'hp', 'attack', 'defense', 'sp-attack', 'sp-defense', 'speed'];
export const metrics = ['Base total', ...statNames];
const parents = new Set(dex.map((s) => s.parent));
export function rankSpecies({
  like,
  metric,
  type,
  gen,
  evolved,
}: {
  like?: Species;
  metric: string;
  type: string;
  gen: string;
  evolved: boolean;
}) {
  const stat = rankings.indexOf(metric) - 1;
  const list = dex.filter(
    (s) =>
      (!type || s.types.includes(type)) &&
      (!gen || String(s.generation) === gen) &&
      (!evolved || !parents.has(s.id)) &&
      (!like || s.family !== like.family),
  );
  return list
    .map((s) => {
      const shared = like ? s.types.filter((t) => like.types.includes(t)) : [];
      const distance = like ? s.stats.reduce((n, v, i) => n + Math.abs(like.stats[i] - v), 0) : 0;
      // One matching type offsets 40 points of total base stat difference.
      const score = like ? 40 * shared.length - distance : stat < 0 ? total(s) : s.stats[stat];
      return { s, score, shared, distance };
    })
    .sort((a, b) => b.score - a.score || a.s.id - b.s.id);
}

// Each attack type is scored once. Ties favor fewer new weaknesses, then lower National number.
export function partners(members: Species[], candidates: Species[] = dex) {
  if (!members.length || members.length >= 6) return [];
  const chart = coverage(members);
  const pool = candidates.filter((s) => !members.some((m) => m.id === s.id));
  const ranked = pool
    .map((s) => {
      const covers: string[] = [],
        risks: string[] = [];
      let score = 0;
      for (const { name, weak, safe } of chart) {
        const hit = effectiveness(name, s.types);
        if (hit < 1 && weak) {
          covers.push(name);
          score += (safe ? 1 : 5) * weak + (hit === 0 ? 1 : 0);
        } else if (hit > 1 && weak) {
          risks.push(name);
          score -= 2 * weak;
        } else if (hit > 1 && !safe) score -= 0.25;
      }
      return { s, covers, risks, score };
    })
    .filter((r) => r.covers.length > 0)
    .sort((a, b) => b.score - a.score || a.risks.length - b.risks.length || a.s.id - b.s.id);
  const seen = new Set<string>();
  return ranked
    .filter(({ s }) => {
      const key = [...s.types].sort().join('/');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}

type Attack = { name: string; type: string; power: string };
export function coverageIdeas(plans: { s: Species; options: Attack[]; selected: Attack[] }[]) {
  const active = plans.flatMap((p) => p.selected);
  const gaps = types.filter((t) => !active.some((move) => effectiveness(move.type, [t]) > 1));
  const ranked = plans
    .flatMap(({ s, options, selected }) =>
      selected.length >= 4
        ? []
        : options
            .filter((m) => !selected.some((a) => a.name === m.name))
            .map((m) => ({
              s,
              move: m,
              gains: gaps.filter((t) => effectiveness(m.type, [t]) > 1),
            })),
    )
    .filter((r) => r.gains.length)
    .sort(
      (a, b) =>
        b.gains.length - a.gains.length ||
        Number(b.move.power) - Number(a.move.power) ||
        a.s.id - b.s.id,
    );
  const seen = new Set<string>();
  return ranked
    .filter((r) => {
      if (seen.has(r.move.type)) return false;
      seen.add(r.move.type);
      return true;
    })
    .slice(0, 3);
}
