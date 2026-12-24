'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  dex,
  number,
  validIds,
  coverage,
  statNames,
  search,
  total,
  type Species,
} from '@/domain/dex';
import { Art } from './art';
import { Backup } from './backup';
import { Save, useDesk } from './desk';
import { Entries, Badges } from './entries';
import { Icon } from './icons';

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

export function Compare({ ids, moves }: { ids: number[]; moves: string[] | null }) {
  const { pick, update, favorites, say, ready } = useDesk();
  const router = useRouter();
  const members = ids.map((id) => dex[id - 1]);
  const rows = coverage(members);
  const shared = rows.filter((r) => r.weak > 1);
  const set = (values: number[]) =>
    router.push('/compare?ids=' + values.join(','), { scroll: false });
  const add = () =>
    pick({ title: 'Add to comparison', omit: ids, onPick: (s) => set([...ids, s.id]) });
  const saved = Boolean(ids.length) && ids.every((n) => favorites.includes(n));
  return (
    <section className="paper page">
      <span className="label accent">Comparison　/　{ids.length} of 4</span>
      <div className="row toolTitle">
        <h1>Compare</h1>
        <div className="actions">
          {ids.length > 0 && (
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
          )}
          {ids.length < 4 && (
            <button className="button" onClick={add}>
              <Icon name="add" /> Add Pokémon
            </button>
          )}
        </div>
      </div>
      {!ids.length && (
        <div className="empty">
          <h2>Choose two to four Pokémon</h2>
          <p>Compare their base stats, defenses and shared moves.</p>
          <button className="button" onClick={() => set([6, 9])}>
            Charizard vs. Blastoise <Icon name="right" />
          </button>
        </div>
      )}
      {ids.length > 0 && (
        <div className="comparison" role="region" aria-label="Comparison table" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Pokémon</th>
                {members.map((s) => (
                  <th scope="col" key={s.id}>
                    <Member s={s} remove={() => set(ids.filter((n) => s.id !== n))} />
                  </th>
                ))}
                {ids.length === 1 && (
                  <th>
                    <button onClick={add} className="slot">
                      <Icon name="add" /> Add a partner
                    </button>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {[...statNames, 'Total'].map((label, i) => {
                const vals = members.map((s) => (i === 6 ? total(s) : s.stats[i]));
                return (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {vals.map((n, j) => (
                      <td
                        key={j}
                        className={
                          n === Math.max(...vals) && n !== Math.min(...vals) ? 'leader' : ''
                        }
                      >
                        {n}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <th scope="row">Abilities</th>
                {members.map((s) => (
                  <td key={s.id}>{s.abilities.join(', ')}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Hidden</th>
                {members.map((s) => (
                  <td key={s.id}>{s.hidden.join(', ') || '—'}</td>
                ))}
              </tr>
              {rows
                .filter((r) => r.weak || r.safe)
                .map((r) => (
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
                ))}
            </tbody>
          </table>
        </div>
      )}
      {ids.length > 1 && (
        <div className="summary">
          <h2>Shared weaknesses</h2>
          <p>
            {shared.map((r) => r.name + ' (' + r.weak + ')').join(' · ') ||
              'No overlapping type weaknesses.'}
          </p>
          <p className="hint">
            Counts show how many selected Pokémon take extra damage, before abilities or items.
          </p>
          <h2>Shared moves</h2>
          <p className="hint">Pokémon Scarlet &amp; Violet</p>
          {moves === null ? (
            <p>Move data is missing for at least one selection.</p>
          ) : moves.length ? (
            <details>
              <summary>Show {moves.length} shared moves</summary>
              <p>{moves.join(' · ')}</p>
            </details>
          ) : (
            <p>No shared moves in these records.</p>
          )}
        </div>
      )}
    </section>
  );
}
const Offense = dynamic(() => import('./offense'));
export function Team() {
  const { team, ready, pick, update, persistent, say } = useDesk();
  const members = team.map((n) => dex[n - 1]);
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
            />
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
      {members.length > 0 && <Offense members={members} />}
      <h2>Defensive coverage</h2>
      {!team.length ? (
        <p>Choose a Pokémon to see which types your team can resist.</p>
      ) : (
        <>
          <p>
            Team base stat total <b>{members.reduce((sum, s) => sum + total(s), 0)}</b>
          </p>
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
