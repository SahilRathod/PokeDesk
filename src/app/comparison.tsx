'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { coverage, dex, total, statNames, type Species } from '@/domain/dex';
import type { comparisonMoves } from '@/domain/field';
import { useDesk } from './desk';
import { Member } from './tools';
import { Icon } from './icons';
import { Select } from './select';
import { startNavigationLoader } from './loader';

const labels = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
const tabs = { stats: 'Base stats', defenses: 'Defenses', moves: 'Shared moves' };
type Tab = keyof typeof tabs;
type Props = {
  ids: number[];
  version: string;
  games: { slug: string; name: string }[];
  tab: Tab;
  traits: ({ abilities: string[]; hidden: string[] } | null)[];
  moves: ReturnType<typeof comparisonMoves> | null;
};
function coordinate(i: number, r: number) {
  const a = (i * Math.PI) / 3;
  return [+(176 + Math.sin(a) * r).toFixed(2), +(139 - Math.cos(a) * r).toFixed(2)];
}
function Radar({ members }: { members: Species[] }) {
  const [hidden, setHidden] = useState<number[]>([]);
  const max = Math.ceil(Math.max(...members.flatMap((s) => s.stats)) / 25) * 25;
  const polygon = (values: number[]) =>
    values.map((n, i) => coordinate(i, (n / max) * 104).join(',')).join(' ');
  return (
    <div className="radar">
      <svg
        viewBox="0 0 352 282"
        role="img"
        aria-label={
          'Base stats on a common scale from zero to ' + max + '. Exact values in the table below.'
        }
      >
        {Array.from({ length: 5 }, (_, i) => (
          <polygon
            className="webLine"
            key={i}
            points={polygon(Array(6).fill((max * (i + 1)) / 5))}
          />
        ))}
        {labels.map((text, i) => {
          const [x, y] = coordinate(i, 104),
            [tx, ty] = coordinate(i, 125);
          return (
            <g key={text}>
              <line className="webLine" x1="176" y1="139" x2={x} y2={y} />
              <text
                x={tx}
                y={ty + 4}
                textAnchor={i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end'}
              >
                {text}
              </text>
            </g>
          );
        })}
        {members.map((s, i) =>
          hidden.includes(s.id) ? null : (
            <g key={s.id} data-slot={i}>
              <polygon
                points={polygon(s.stats)}
                stroke="var(--series)"
                strokeWidth="2.25"
                fill="var(--series)"
                fillOpacity=".13"
              />
              {s.stats.map((n, j) => {
                const [x, y] = coordinate(j, (n / max) * 104);
                return <circle key={j} cx={x} cy={y} fill="var(--series)" r="3.3" />;
              })}
            </g>
          ),
        )}
      </svg>
      <div className="chartKey">
        <span className="label">Base stats　/　0–{max}</span>
        {members.map((s, i) => (
          <button
            key={s.id}
            data-slot={i}
            aria-pressed={!hidden.includes(s.id)}
            disabled={!hidden.includes(s.id) && hidden.length === members.length - 1}
            onClick={() =>
              setHidden(
                hidden.includes(s.id) ? hidden.filter((id) => id !== s.id) : [...hidden, s.id],
              )
            }
          >
            <span className="keyDot" />
            {s.name}
            <b>{total(s)}</b>
          </button>
        ))}
        <small>Toggle a Pokémon to isolate its stats. Numbers show base totals.</small>
      </div>
    </div>
  );
}

function SharedMoves({
  members,
  moves,
  version,
}: {
  members: Species[];
  moves: NonNullable<Props['moves']>;
  version: string;
}) {
  const [q, search] = useState('');
  const [kind, setKind] = useState('');
  if (members.length < 2) return <p>Add a second Pokémon to compare moves.</p>;
  if (moves.missing.length)
    return (
      <p className="hint" role="status">
        No move records for {moves.missing.map((id) => dex[id - 1].name).join(', ')} in this game.
        Choose another game to compare.
      </p>
    );
  if (!moves.shared.length) return <p>No moves in common for this game.</p>;
  const filtered = moves.shared.filter(
    (m) =>
      (!kind || m.kind === kind) &&
      [m.name, m.type, ...m.methods.flat()].some((value) =>
        value.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  );
  return (
    <section className="matchingMoves">
      <div className="filters">
        <input
          type="search"
          aria-label="Search shared moves"
          placeholder="Move, type or method"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <Select
          ariaLabel="Move category"
          value={kind}
          onChange={setKind}
          options={[
            { value: '', label: 'All categories' },
            ...['Physical', 'Special', 'Status'].map((k) => ({ value: k, label: k })),
          ]}
        />
      </div>
      <p role="status">
        {filtered.length} of {moves.shared.length} shared moves. Select a move for its full entry.
      </p>
      {!!filtered.length && (
        <div className="comparison" role="region" aria-label="Shared moves" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Move</th>
                <th>Power</th>
                <th>Accuracy</th>
                <th>PP</th>
                {members.map((s) => (
                  <th key={s.id}>{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.slug}>
                  <th scope="row">
                    <Link
                      className="inlineLink"
                      prefetch={false}
                      href={'/guide/moves/' + m.slug + '?game=' + version}
                    >
                      {m.name}
                    </Link>
                    <small>
                      {m.type} · {m.kind}
                    </small>
                  </th>
                  <td>{m.power || '—'}</td>
                  <td>{m.accuracy ? m.accuracy + '%' : '—'}</td>
                  <td>{m.pp || '—'}</td>
                  {m.methods.map((methods, i) => (
                    <td key={i}>{methods.join(' · ')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function Compare({ ids, games, version, tab, traits, moves }: Props) {
  const { pick, update, favorites, say, ready } = useDesk();
  const router = useRouter();
  const [manual, setManual] = useState(false);
  const members = ids.map((id) => dex[id - 1]);
  const rows = coverage(members);
  const shared = rows.filter((r) => r.weak > 1);
  const href = (values = ids, game = version, view = tab) =>
    '/compare?ids=' + values.join(',') + '&game=' + game + '&view=' + view;
  const set = (values: number[]) => {
    startNavigationLoader();
    router.push(href(values), { scroll: false });
  };
  const add = () =>
    pick({ title: 'Add to comparison', omit: ids, onPick: (s) => set([...ids, s.id]) });
  const saved = Boolean(ids.length) && ids.every((n) => favorites.includes(n));
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + href());
      say('Comparison link copied');
      setManual(false);
    } catch {
      setManual(true);
    }
  }
  return (
    <section className="paper page compareDesk">
      <span className="label accent">Comparison　/　{ids.length} of 4</span>
      <div className="row toolTitle">
        <h1>Compare</h1>
        <div className="actions">
          {!!ids.length && (
            <>
              <button className="button outline" onClick={copy}>
                Copy link
              </button>
              <button
                disabled={!ready || saved}
                className="button outline"
                onClick={() => {
                  update('favorites', [...ids, ...favorites]);
                  say('Saved all to favorites');
                }}
              >
                <Icon name="heart" fill={saved} />
                {saved ? 'Saved' : 'Save all'}
              </button>
            </>
          )}
          {ids.length < 4 && (
            <button className="button" onClick={add}>
              <Icon name="add" />
              Add Pokémon
            </button>
          )}
        </div>
      </div>
      {manual && (
        <input
          className="copyLink"
          readOnly
          aria-label="Comparison link"
          value={location.origin + href()}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      {!ids.length ? (
        <div className="empty">
          <h2>Choose two to four Pokémon</h2>
          <p>Compare their base stats, defenses and shared moves.</p>
          <button className="button" onClick={() => set([6, 9])}>
            Charizard vs. Blastoise <Icon name="right" />
          </button>
        </div>
      ) : (
        <>
          <div className="matchupRow" data-count={ids.length}>
            {members.map((s, i) => (
              <Member s={s} key={s.id} remove={() => set(ids.filter((n) => s.id !== n))}>
                <button
                  className="memberAction"
                  aria-label={'Replace ' + s.name}
                  onClick={() =>
                    pick({
                      title: 'Replace ' + s.name,
                      omit: ids,
                      onPick: (x) => set(ids.map((id, k) => (i === k ? x.id : id))),
                    })
                  }
                >
                  <Icon name="compare" size={15} />
                  Replace
                </button>
              </Member>
            ))}
            {ids.length === 1 && (
              <button onClick={add} className="slot">
                <Icon name="add" />
                Add a partner
              </button>
            )}
          </div>
          <div className="compareControls">
            <nav className="viewTabs" aria-label="Comparison views">
              {(Object.keys(tabs) as Tab[]).map((key) => (
                <Link
                  key={key}
                  scroll={false}
                  prefetch={false}
                  href={href(ids, version, key)}
                  aria-current={key === tab ? 'page' : undefined}
                >
                  {tabs[key]}
                </Link>
              ))}
            </nav>
            <Select
              ariaLabel="Comparison game"
              value={version}
              onChange={(next) => {
                startNavigationLoader();
                router.push(href(ids, next), { scroll: false });
              }}
              options={games.map((g) => ({ value: g.slug, label: g.name }))}
            />
          </div>
          {tab === 'stats' && <Radar key={ids.join('-')} members={members} />}
          {tab === 'defenses' && (
            <div className="summary">
              <h2>Shared weaknesses</h2>
              <p>
                {shared.map((r) => r.name + ' (' + r.weak + ')').join(' · ') ||
                  'No overlapping type weaknesses.'}
              </p>
              <p className="hint">
                Incoming damage uses the current type chart, before abilities and items. Each count
                shows how many Pokémon take extra damage.
              </p>
            </div>
          )}
          {tab === 'moves' && moves ? (
            <SharedMoves members={members} moves={moves} version={version} />
          ) : (
            <>
              <div className="comparison" role="region" aria-label="Comparison table" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{tab === 'stats' ? 'Base stat' : 'Incoming type'}</th>
                      {members.map((s) => (
                        <th key={s.id} scope="col">
                          {s.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tab === 'stats' ? (
                      <>
                        {[...statNames, 'Total'].map((label, i) => {
                          const vals = members.map((s) => (i === 6 ? total(s) : s.stats[i]));
                          return (
                            <tr key={label}>
                              <th scope="row">{label}</th>
                              {vals.map((n, j) => (
                                <td
                                  key={j}
                                  className={
                                    n === Math.max(...vals) && n !== Math.min(...vals)
                                      ? 'leader'
                                      : ''
                                  }
                                >
                                  {n}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                        {(['abilities', 'hidden'] as const).map((key) => (
                          <tr key={key}>
                            <th scope="row">{key === 'abilities' ? 'Abilities' : 'Hidden'}</th>
                            {traits.map((trait, i) => (
                              <td key={i}>{trait ? trait[key].join(', ') || '—' : 'No records'}</td>
                            ))}
                          </tr>
                        ))}
                      </>
                    ) : (
                      rows.map((r) => (
                        <tr key={r.name}>
                          <th scope="row">
                            <span className="typeTag" data-type={r.name}>
                              {r.name}
                            </span>
                          </th>
                          {r.hits.map((n, j) => (
                            <td key={j} className={n > 1 ? 'weak' : n < 1 ? 'resist' : ''}>
                              {n}×
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {tab === 'stats' && (
                <p className="hint">
                  Highest values are highlighted. Base stats use the current snapshot. Abilities and
                  move records follow the selected game.
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
