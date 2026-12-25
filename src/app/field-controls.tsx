'use client';
import Link from 'next/link';
import { useState } from 'react';
import { types, effectiveness, dex, number, search, numerals, regions } from '@/domain/dex';
import { Catch, useDesk } from './desk';
import { TypeIcon, Icon } from './icons';
import { Art } from './art';
import { Backup } from './backup';
import { Scenery } from './scenery';
import { Select } from './select';

function TypeSelect({
  name,
  value,
  onChange,
  exclude,
}: {
  name: string;
  value: string;
  onChange: (t: string) => void;
  exclude?: string;
}) {
  const options = [
    ...(exclude ? [{ value: '', label: 'None' }] : []),
    ...types.filter((t) => t !== exclude).map((t) => ({ value: t, label: t, type: t })),
  ];
  return (
    <label className="typeSelect" data-type={value}>
      <span>{name}</span>
      <div>
        <Select
          variant="type"
          ariaLabel={name}
          value={value}
          onChange={onChange}
          options={options}
          leadingIcon={
            value ? <TypeIcon index={types.indexOf(value)} size={20} /> : <Icon name="add" size={18} />
          }
        />
      </div>
    </label>
  );
}
function TypeMark({ t }: { t: string }) {
  return (
    <div className="typeMark" data-type={t}>
      <div>
        <TypeIcon index={types.indexOf(t)} size={66} />
      </div>
      <strong>{t}</strong>
    </div>
  );
}

export function Chart({ initial }: { initial: string[] }) {
  const [[atk, first, second], setPair] = useState(initial);
  const defenders = [first, second].filter(Boolean);
  const result = effectiveness(atk, defenders);
  const [mode, setMode] = useState('incoming');
  function select(a: string, b: string, c: string) {
    const last = c === b ? '' : c;
    setPair([a, b, last]);
    const q = new URLSearchParams({ attack: a, defense: b });
    if (last) q.set('second', last);
    window.history.replaceState(null, '', '/guide?' + q);
  }
  const incoming = mode === 'incoming';
  return (
    <>
      <div className="row toolTitle">
        <h1>Type chart</h1>
        <button
          className="textlink"
          onClick={() => {
            select('Rock', 'Fire', 'Flying');
            setMode('incoming');
          }}
        >
          Reset <Icon name="compare" />
        </button>
      </div>
      <section className="battleBoard">
        <div className="showdown">
          <TypeMark t={atk} />
          <div className="impact" role="status">
            <span>Damage</span>
            <strong>{result}×</strong>
            <span>
              {result === 0
                ? 'Immune'
                : result < 1
                  ? 'Resisted'
                  : result > 1
                    ? 'Super effective'
                    : 'Neutral'}
            </span>
          </div>
          <div className="defender">
            {defenders.map((t) => (
              <TypeMark t={t} key={t} />
            ))}
          </div>
        </div>
        <div className="selectorBar">
          <TypeSelect name="Attack type" value={atk} onChange={(a) => select(a, first, second)} />
          <TypeSelect name="Defense type" value={first} onChange={(b) => select(atk, b, second)} />
          <TypeSelect
            name="Second type"
            value={second}
            exclude={first}
            onChange={(c) => select(atk, first, c)}
          />
        </div>
      </section>
      <div className="row toolTitle">
        <h2>{incoming ? 'Against ' + defenders.join(' / ') : atk + ' attacks'}</h2>
        <div className="toggleGroup">
          {['incoming', 'outgoing'].map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m === 'incoming' ? 'Incoming' : 'Outgoing'}
            </button>
          ))}
        </div>
      </div>
      <p className="hint">
        {incoming
          ? 'Pick an attack below to test both defending types.'
          : 'Pick a single defending type below to test this attack.'}{' '}
        These are standard type multipliers before abilities and items.
      </p>
      <div className="matchGrid">
        {types.map((t) => {
          const multiplier = incoming ? effectiveness(t, defenders) : effectiveness(atk, [t]);
          return (
            <button
              key={t}
              data-type={t}
              aria-pressed={incoming ? t === atk : t === first && !second}
              onClick={() => (incoming ? select(t, first, second) : select(atk, t, ''))}
            >
              <TypeIcon index={types.indexOf(t)} />
              {t}
              <b data-value={multiplier}>{multiplier}×</b>
            </button>
          );
        })}
      </div>
      <div className="actions">
        <Link href={'/guide/moves?filter=' + atk} className="button">
          {atk} moves <Icon name="right" />
        </Link>
        {defenders.map((t) => (
          <Link href={'/pokedex?type=' + t} className="button outline" key={t}>
            {t} Pokémon
          </Link>
        ))}
      </div>
      <details className="fullChart">
        <summary>All 18 × 18 matchups</summary>
        <p className="hint">
          Rows attack. Columns defend. Choose a cell to load its matchup above.
        </p>
        <div className="comparison" tabIndex={0} role="region" aria-label="Full type chart">
          <table>
            <thead>
              <tr>
                <th scope="col">Attack ↓</th>
                {types.map((t) => (
                  <th key={t} scope="col">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map((a) => (
                <tr key={a}>
                  <th scope="row">{a}</th>
                  {types.map((d) => {
                    const n = effectiveness(a, [d]);
                    return (
                      <td key={d}>
                        <button
                          aria-label={a + ' against ' + d + ', ' + n + '×'}
                          data-value={n}
                          onClick={() => {
                            select(a, d, '');
                            document
                              .querySelector('.battleBoard')
                              ?.scrollIntoView({ block: 'center' });
                          }}
                        >
                          {n}×
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function Collection({ initialGen = '' }: { initialGen?: string }) {
  const { caught, persistent, ready } = useDesk();
  const [filter, setFilter] = useState('All');
  const [gen, setGen] = useState(initialGen);
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(24);
  const visible = search(q, '', gen).filter(
    (s) => filter === 'All' || caught.includes(s.id) === (filter === 'Caught'),
  );
  const count = dex.filter((s) => !gen || String(s.generation) === gen);
  const complete = count.filter((s) => caught.includes(s.id)).length;
  const starters = [
    [1, 4, 7],
    [152, 155, 158],
    [252, 255, 258],
    [387, 390, 393],
    [495, 498, 501],
    [650, 653, 656],
    [722, 725, 728],
    [810, 813, 816],
    [906, 909, 912],
  ];
  const featured = starters[Number(gen || 1) - 1];
  const region = gen ? regions[Number(gen) - 1] : 'National';
  return (
    <>
      <div className="row toolTitle collectionTitle">
        <h1>Collection</h1>
        <Backup />
      </div>
      <div className="collectionMeter">
        <div className="sun" />
        <Scenery />
        <div className="meterDetail">
          <span className="label">
            <Icon name="ball" size={19} />
            {region} {gen ? '· Gen ' + numerals[+gen - 1] : 'Pokédex'}
          </span>
          <div className="meterScore" aria-live="polite">
            <strong>{complete}</strong> / {count.length} caught
          </div>
          <progress max={count.length} value={complete} aria-label="Collection progress" />
          <div className="row">
            <span>{((complete / count.length) * 100).toFixed(1)}% complete</span>
            <span>{count.length - complete} left</span>
          </div>
        </div>
        <div className="partners">
          {featured.map((id) => (
            <Link
              prefetch={false}
              key={id}
              href={'/pokemon/' + dex[id - 1].slug}
              aria-label={'View ' + dex[id - 1].name}
            >
              <Art id={id} />
            </Link>
          ))}
        </div>
      </div>
      <p className="hint">
        {persistent ? 'Saved on this device.' : 'This session only.'} Track one entry per species,
        across all forms.
      </p>
      <div className="filters">
        <input
          type="search"
          placeholder="Name or number"
          aria-label="Find in collection"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setLimit(24);
          }}
        />
        <Select
          ariaLabel="Generation"
          value={gen}
          onChange={(next) => {
            setGen(next);
            setLimit(24);
          }}
          options={[
            { value: '', label: 'All generations' },
            ...numerals.map((n, i) => ({ value: String(i + 1), label: 'Gen ' + n })),
          ]}
        />
        <div className="toggleGroup">
          {['All', 'Caught', 'Missing'].map((f) => (
            <button
              aria-pressed={filter === f}
              key={f}
              onClick={() => {
                setFilter(f);
                setLimit(24);
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {!ready ? (
        <p>Opening collection…</p>
      ) : !visible.length ? (
        <p>No Pokémon match these filters.</p>
      ) : (
        <>
          <div className="collectionList">
            {visible.slice(0, limit).map((s) => (
              <div key={s.id}>
                <Link prefetch={false} href={'/pokemon/' + s.slug}>
                  <Art id={s.id} />
                  <span>
                    <small>#{number(s.id)}</small>
                    {s.name}
                  </span>
                </Link>
                <Catch s={s} compact />
              </div>
            ))}
          </div>
          {visible.length > limit && (
            <button className="button moreResults" onClick={() => setLimit((n) => n + 24)}>
              Show more · {visible.length - limit} left
            </button>
          )}
        </>
      )}
    </>
  );
}
