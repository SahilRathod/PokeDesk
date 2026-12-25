'use client';
import Link from 'next/link';
import { useDesk } from './desk';
import { type Species, offensiveCoverage, types } from '@/domain/dex';
import { learnset } from '@/domain/learnset';
import { coverageIdeas } from '@/domain/recommend';
import { TypeIcon } from './icons';
import { Select } from './select';

function choices(id: number) {
  const options = learnset(id).filter((m) => m.category !== 'Status');
  return Array.from(new Map(options.map((m) => [m.name, m])).values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}
export default function Offense({ members }: { members: Species[] }) {
  const { progress, restore, ready, persistent: persistence } = useDesk();
  const saved = progress.attacks;
  const plans = members.map((s) => {
    const options = choices(s.id);
    const selected = options
      .filter((m) => Array.isArray(saved[s.id]) && saved[s.id].includes(m.name))
      .slice(0, 4);
    return { s, options, selected };
  });
  function change(id: number, names: string[]) {
    const next = { ...saved, [id]: names };
    if (!names.length) delete next[id];
    restore({ ...progress, attacks: next });
  }
  const ideas = coverageIdeas(plans);
  const attacks = plans.flatMap((p) => p.selected.map((m) => m.type));
  const coverage = offensiveCoverage(attacks);
  return (
    <section className="attackPlan">
      <h2>Offensive coverage</h2>
      <p className="hint">
        Choose up to four damaging Scarlet &amp; Violet moves per member. Coverage uses move types
        against single types, before abilities and special move effects.
      </p>
      <div className="planGrid">
        {plans.map(({ s, options, selected }) => (
          <div key={s.id}>
            <div className="row">
              <strong>{s.name}</strong>
              <span className="label">{selected.length} / 4</span>
            </div>
            {options.length ? (
              <Select
                ariaLabel={'Add move for ' + s.name}
                value=""
                disabled={!ready || selected.length >= 4}
                onChange={(next) => {
                  if (next) change(s.id, [...selected.map((m) => m.name), next]);
                }}
                options={[
                  {
                    value: '',
                    label: selected.length === 4 ? 'Four moves selected' : 'Add move',
                  },
                  ...options
                    .filter((m) => !selected.includes(m))
                    .map((m) => ({
                      value: m.name,
                      label: m.name,
                      type: m.type,
                      meta: m.type,
                    })),
                ]}
              />
            ) : (
              <Link href={'/pokemon/' + s.slug + '/moves'} className="inlineLink">
                No records here. Check other games.
              </Link>
            )}
            <div className="chipRow">
              {selected.map((m) => (
                <button
                  key={m.name}
                  data-type={m.type}
                  className="typeTag"
                  aria-label={'Remove ' + m.name + ' from ' + s.name}
                  onClick={() =>
                    change(
                      s.id,
                      selected.filter((x) => x !== m).map((x) => x.name),
                    )
                  }
                >
                  {m.name} ×
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {ideas.length > 0 && (
        <div className="offenseIdeas">
          <h3>Expand your coverage</h3>
          <p className="hint">
            Choose a move to add it. Each suggestion hits additional single types for
            super-effective damage.
          </p>
          <div className="ideaGrid">
            {ideas.map(({ s, move, gains }) => (
              <button
                key={move.type}
                data-type={move.type}
                aria-label={'Teach ' + s.name + ' ' + move.name}
                onClick={() => {
                  const selected = plans.find((p) => p.s.id === s.id)!.selected;
                  if (selected.length < 4)
                    change(s.id, [...selected.map((m) => m.name), move.name]);
                }}
              >
                <span className="row">
                  <span className="label">
                    {s.name} · {move.type}
                  </span>
                  <b>+{gains.length}</b>
                </span>
                <strong>{move.name} ＋</strong>
                <span>{gains.join(', ')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {!persistence && <p>Changes are available for this session only.</p>}
      {attacks.length > 0 && (
        <>
          <p aria-live="polite">
            <strong>{coverage.filter((c) => c.best > 1).length} of 18 types</strong> take
            super-effective damage. Each number shows your best multiplier.
          </p>
          <div className="matchGrid">
            {coverage.map((c) => (
              <span data-type={c.type} key={c.type}>
                <TypeIcon index={types.indexOf(c.type)} />
                {c.type}
                <b data-value={c.best}>{c.best}×</b>
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
