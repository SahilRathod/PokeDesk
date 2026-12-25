'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';

import { useState, useMemo, type ReactNode } from 'react';
import { partners } from '@/domain/recommend';
import { dex, number, validIds, coverage, search, total, type Species } from '@/domain/dex';
import { Art } from './art';
import { Backup } from './backup';
import { Save, useDesk } from './desk';
import { Entries, Badges } from './entries';
import { Icon } from './icons';
import { Select } from './select';

export function RecentlyViewed() {
  const { recent } = useDesk();
  if (!recent.length) return null;
  return (
    <div className="block">
      <h2>Recently viewed</h2>
      <Entries items={recent.slice(0, 4).map((id) => dex[id - 1])} />
    </div>
  );
}
export function Favorites() {
  const { favorites, ready, update, say, persistent } = useDesk();
  const [query, setQuery] = useState('');
  const matches = new Set(search(query).map((s) => s.id));
  const items = favorites.filter((n) => matches.has(n)).map((n) => dex[n - 1]);
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ favorites })], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.download = 'pokedesk-favorites.json';
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function upload(file: File) {
    try {
      if (file.size > 50000) throw new Error();
      const content = JSON.parse(await file.text());
      const input = Array.isArray(content) ? content : content?.favorites;
      const ids = validIds(input);
      if (!Array.isArray(input) || !ids.length || input.some((n) => !ids.includes(n)))
        throw new Error();
      const merged = validIds([...favorites, ...ids]);
      update('favorites', merged);
      setQuery('');
      say('Added ' + (merged.length - favorites.length) + ' favorites');
    } catch {
      say('Choose a valid PokeDesk favorites JSON file.');
    }
  }
  return (
    <section className="paper page">
      <span className="label accent">{persistent ? 'Saved on this device' : 'Session only'}</span>
      <div className="row toolTitle">
        <h1>Favorites</h1>
        <Link className="textlink" href="/guide/collection">
          My collection <Icon name="right" />
        </Link>
      </div>
      {!ready ? (
        <p>Opening favorites…</p>
      ) : (
        <>
          <div className="actions">
            <input
              type="search"
              aria-label="Search favorites"
              placeholder="Search favorites"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {items.length > 1 && (
              <Link
                className="button"
                href={
                  '/compare?ids=' +
                  items
                    .slice(0, 4)
                    .map((s) => s.id)
                    .join(',')
                }
              >
                <Icon name="compare" /> Compare {Math.min(items.length, 4)}
              </Link>
            )}
            <label className="button outline import">
              <Icon name="upload" /> Import
              <input
                type="file"
                accept=".json,application/json"
                aria-label="Import favorites"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button className="button outline" onClick={download} disabled={!favorites.length}>
              <Icon name="download" /> Export
            </button>
          </div>
          <p className="hint">
            {favorites.length} saved. Import merges a JSON backup with your favorites.
          </p>
          {items.length ? (
            <Entries items={items} />
          ) : (
            <div className="empty">
              <Icon name="heart" size={44} />
              <h2>{favorites.length ? 'No matches' : 'No favorites yet'}</h2>
              <p>
                {favorites.length
                  ? 'Try another name or number.'
                  : 'Use the heart on any Pokémon to save it here.'}
              </p>
              <Link href="/pokedex" className="button">
                Browse Pokédex <Icon name="right" />
              </Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function Member({
  s,
  remove,
  children,
}: {
  s: Species;
  remove: () => void;
  children?: ReactNode;
}) {
  return (
    <article className="member" data-type={s.types[0]}>
      <button className="round remove" onClick={remove} aria-label={'Remove ' + s.name}>
        <Icon name="cross" size={18} />
      </button>
      <Save s={s} />
      <Link href={'/pokemon/' + s.slug}>
        <div className="portrait">
          <Art id={s.id} />
        </div>
        <span className="label">Nº {number(s.id)}</span>
        <strong>{s.name}</strong>
        <Badges types={s.types} />
      </Link>
      {children}
    </article>
  );
}

function Weaknesses({ rows, label }: { rows: ReturnType<typeof coverage>; label: string }) {
  const gaps = rows.filter((r) => r.weak && !r.safe);
  return (
    <div className="gapStrip">
      <span className="label">{label}</span>
      {gaps.length ? (
        gaps.map((r) => (
          <span key={r.name} className="typeTag" data-type={r.name}>
            {r.name}
          </span>
        ))
      ) : (
        <b>None</b>
      )}
    </div>
  );
}

function TeamIdeas({ team }: { team: number[] }) {
  const { update, say } = useDesk();
  const [swap, setSwap] = useState(0);
  const replace =
    team.length > 1 && team.includes(swap) ? swap : team.length === 6 ? team[team.length - 1] : 0;
  const result = useMemo(() => {
    const active = team.filter((id) => id !== replace).map((id) => dex[id - 1]);
    const rows = coverage(active);
    const ideas = partners(
      active,
      dex.filter((s) => !team.includes(s.id)),
    );
    return { rows, ideas };
  }, [team, replace]);
  return (
    <section className="teamIdeas">
      <div className="row">
        <h2>Team partners</h2>
        {team.length > 1 && (
          <Select
            ariaLabel="Plan a team change"
            value={String(replace)}
            onChange={(next) => setSwap(+next)}
            options={[
              ...(team.length < 6 ? [{ value: '0', label: 'Fill an open slot' }] : []),
              ...team.map((id) => ({
                value: String(id),
                label: 'Replace ' + dex[id - 1].name,
              })),
            ]}
          />
        )}
      </div>
      {replace > 0 && (
        <p className="hint">
          Previewing the team without {dex[replace - 1].name}. Their moves stay saved if you swap.
        </p>
      )}
      <Weaknesses
        rows={result.rows}
        label={replace ? 'Uncovered after removal' : 'Uncovered weaknesses'}
      />
      <p className="hint">
        These partners resist or ignore attacks that hurt your team. Priority goes to weaknesses no
        current member resists. Suggestions use types only and span all games.
      </p>
      <div className="ideaGrid">
        {result.ideas.map(({ s, covers, risks }) => (
          <article key={s.id} data-type={s.types[0]}>
            <Link className="ideaTitle" prefetch={false} href={'/pokemon/' + s.slug}>
              <Art id={s.id} />
              <div>
                <span className="label">{s.types.join(' / ')}</span>
                <strong>{s.name}</strong>
              </div>
            </Link>
            <p>
              <b>Covers</b> {covers.join(', ')}
            </p>
            <p>
              <b>Also weak to</b> {risks.join(', ') || 'No shared weaknesses'}
            </p>
            <button
              className="button outline"
              aria-label={
                replace
                  ? 'Swap ' + dex[replace - 1].name + ' for ' + s.name
                  : 'Add ' + s.name + ' to team'
              }
              onClick={() => {
                update(
                  'team',
                  replace ? team.map((n) => (n === replace ? s.id : n)) : [...team, s.id],
                );
                setSwap(0);
                say(
                  replace
                    ? s.name + ' replaced ' + dex[replace - 1].name
                    : s.name + ' joined the team',
                );
              }}
            >
              <Icon name={replace ? 'compare' : 'add'} />
              {replace ? 'Swap in' : 'Add to team'}
            </button>
          </article>
        ))}
      </div>
      {!result.ideas.length && <p>No partners found for these types.</p>}
    </section>
  );
}
const Offense = dynamic(() => import('./offense'));
export function Team() {
  const { team, ready, pick, update, persistent, say } = useDesk();
  const members = useMemo(() => team.map((n) => dex[n - 1]), [team]);
  const rows = coverage(members)
    .filter((r) => r.weak || r.safe)
    .sort((a, b) => b.weak - a.weak);
  return (
    <section className="paper page">
      <span className="label accent">
        {persistent ? 'Saved on this device' : 'Session only'}　/　{team.length} of 6
      </span>
      <div className="row toolTitle">
        <h1>My team</h1>
        <div className="actions">
          <Backup />
          {team.length > 1 && (
            <Link className="button" href={'/compare?ids=' + team.slice(0, 4).join(',')}>
              <Icon name="compare" />
              {team.length > 4 ? 'Compare first 4' : 'Compare team'}
            </Link>
          )}
        </div>
      </div>
      {!ready ? (
        <p>Loading your team…</p>
      ) : (
        <div className="roster">
          {members.map((s) => (
            <Member
              key={s.id}
              s={s}
              remove={() => {
                update(
                  'team',
                  team.filter((n) => n !== s.id),
                );
                say(s.name + ' removed from team');
              }}
            >
              <div className="memberControls">
                <button
                  className="memberAction"
                  aria-label={'Make ' + s.name + ' leader'}
                  disabled={team[0] === s.id}
                  onClick={() => {
                    update('team', [s.id, ...team.filter((n) => n !== s.id)]);
                    say(s.name + ' leads your team');
                  }}
                >
                  <Icon name="star" size={14} />
                  {team[0] === s.id ? 'Lead' : 'Set lead'}
                </button>
                <button
                  className="memberAction"
                  aria-label={'Replace ' + s.name}
                  onClick={() =>
                    pick({
                      title: 'Replace ' + s.name,
                      omit: team,
                      onPick: (x) => {
                        update(
                          'team',
                          team.map((n) => (n === s.id ? x.id : n)),
                        );
                        say(x.name + ' replaced ' + s.name);
                      },
                    })
                  }
                >
                  Replace
                </button>
              </div>
            </Member>
          ))}
          {Array.from({ length: 6 - team.length }, (_, i) => (
            <button
              key={i}
              className="slot"
              aria-label={'Add Pokémon to slot ' + (team.length + i + 1)}
              onClick={() =>
                pick({
                  title: 'Add to team',
                  omit: team,
                  onPick: (s) => update('team', [...team, s.id]),
                })
              }
            >
              <Icon name="add" size={30} /> Add Pokémon
            </button>
          ))}
        </div>
      )}
      {ready && !!team.length && <TeamIdeas team={team} />}
      {members.length > 0 && <Offense members={members} />}
      {ready && !members.length && (
        <div className="startTeam">
          <h2>Pick your first partner</h2>
          <p>Choose a slot above or find a Pokémon by type and base stats.</p>
          <Link href="/discover" className="button">
            Discover Pokémon <Icon name="right" />
          </Link>
        </div>
      )}
      <h2>Defensive coverage</h2>
      {!team.length ? (
        <p>Choose a Pokémon to see which types your team can resist.</p>
      ) : (
        <>
          <p>
            Team base stat total <b>{members.reduce((sum, s) => sum + total(s), 0)}</b>
          </p>
          <Weaknesses rows={rows} label="Uncovered on your current team" />
          <p className="hint">
            Incoming damage by team member, before abilities and held items. Neutral-only rows are
            hidden.
          </p>
          <div className="comparison" role="region" aria-label="Defensive coverage" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  {members.map((s) => (
                    <th key={s.id}>{s.name}</th>
                  ))}
                  <th>Weak</th>
                  <th>Resist or immune</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">
                      <span className="typeTag" data-type={r.name}>
                        {r.name}
                      </span>
                    </th>
                    {r.hits.map((n, i) => (
                      <td key={i} className={n > 1 ? 'weak' : n < 1 ? 'resist' : ''}>
                        {n}×
                      </td>
                    ))}
                    <td>{r.weak}</td>
                    <td>{r.safe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
