'use client';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  dex,
  familyStages,
  getSpecies,
  number,
  statNames,
  total,
  homeRegion,
  type Species,
} from '@/domain/dex';
import type { evolutionMethods } from '@/domain/field';
import {
  lineage,
  stage,
  suggestions,
  readFilters,
  queryString,
  filterSpecies,
  measure,
} from '@/domain/explore';
import { metrics, rankings } from '@/domain/recommend';
import { portraitRoot, previewOptions } from '@/domain/previews';
import { Badges } from '../entries';
import { Icon } from '../icons';
import { Save, TeamToggle, Catch, useDesk } from '../desk';
import { FiltersForm } from '../filters';
import { Offline, preview } from './offline';

type Methods = Record<number, ReturnType<typeof evolutionMethods>>;
type Choose = (s: Species) => void;
const prints = new Set((process.env.NEXT_PUBLIC_LOCAL_PRINTS ?? '').split(',').map(Number));
function Picture({ s, large = false }: { s: Species; large?: boolean }) {
  const [failed, fail] = useState(0);
  const card = portraitRoot + s.id + '.png';
  const local = '/prints/' + s.id + (large ? '' : '-small') + '.webp';
  const urls = preview
    ? [...(prints.has(s.id) ? [local] : []), ...(large ? [previewOptions(s.id)[0].url] : []), card]
    : [...(large ? ['/art/poster-' + s.id] : []), '/art/card-' + s.id];
  return urls[failed] ? (
    <img
      alt=""
      className="art"
      width={large ? 1280 : 475}
      height={large ? 1280 : 475}
      src={urls[failed]}
      referrerPolicy="no-referrer"
      loading={large ? 'eager' : 'lazy'}
      fetchPriority={large ? 'high' : 'auto'}
      onError={() => fail((n) => n + 1)}
    />
  ) : (
    <span className="noPrint" aria-label="Illustration unavailable">
      <Icon name="ball" size={large ? 94 : 36} />
    </span>
  );
}

function Family({
  s,
  choose,
  methods,
  online,
}: {
  s: Species;
  choose: Choose;
  methods: Methods;
  online: boolean;
}) {
  const stages = familyStages(s);
  const route = lineage(s);
  const base = route[0];
  const delta = total(s) - total(base);
  const next = stages.flat().filter((m) => m.parent === s.id);
  return (
    <>
      <section className="familySpread" data-type={s.types[0]} aria-label="Selected Pokémon">
        <div className="evoPrint" aria-live="polite">
          <div>
            <span>Nº {number(s.id)}</span>
            <span lang="ja">{s.japanese}</span>
          </div>
          <h2 style={{ fontSize: 'min(' + Math.min(25, 158 / s.name.length) + 'cqw, 8.7rem)' }}>
            {s.name}
          </h2>
          <div className="evoSubject">
            <Picture key={s.id + '-' + online} s={s} large />
          </div>
          <div>
            <span>{homeRegion(s)}</span>
            <span>{s.category}</span>
          </div>
        </div>
        <div className="evoInfo">
          <div className="row">
            <Badges types={s.types} />
            <Save s={s} />
          </div>
          <p className="label">
            {stage(s)} · {s.heightDm / 10} m · {s.weightHg / 10} kg
          </p>
          <div className="row">
            <h2>Base stats</h2>
            <strong>
              {total(s)}{' '}
              {s !== base && (
                <small>
                  ({delta >= 0 ? '+' : ''}
                  {delta} vs {base.name})
                </small>
              )}
            </strong>
          </div>
          <dl>
            {s.stats.map((n, i) => (
              <div key={i}>
                <dt>{statNames[i]}</dt>
                <dd>
                  <i style={{ width: (n / 255) * 100 + '%' }} />
                  {n}
                </dd>
              </div>
            ))}
          </dl>
          <p>
            {s.abilities.join(' · ')}
            {s.hidden.length > 0 && <small>　{s.hidden.join(' · ')} (hidden)</small>}
          </p>
          <div className="actions">
            <Catch s={s} />
            <TeamToggle s={s} />
          </div>
          {!preview && online && (
            <div className="actions">
              <a className="textlink" href={'/pokemon/' + s.slug}>
                Full profile
              </a>
              {route.length > 1 && (
                <a className="textlink" href={'/compare?ids=' + route.map((m) => m.id).join(',')}>
                  Compare path
                </a>
              )}
            </div>
          )}
        </div>
      </section>
      <div className="kinHead">
        <h2>{base.name} family</h2>
        <span className="label">
          {stages.length === 1 ? 'One stage' : stages.length + ' stages · Select a Pokémon'}
        </span>
      </div>
      {stages.length === 1 ? (
        <p className="hint">
          {s.name} has no recorded evolution. Select another family using Search.
        </p>
      ) : (
        <div className="kinGrid">
          {stages.map((members, i) => (
            <div className="kinRow" key={i}>
              <span className="label">{['Base', 'First evolution', 'Second evolution'][i]}</span>
              <div>
                {members.map((m) => (
                  <button
                    key={m.id}
                    className={route.includes(m) ? 'inPath' : ''}
                    data-type={m.types[0]}
                    aria-label={'Select ' + m.name}
                    aria-pressed={m === s}
                    onClick={() => choose(m)}
                  >
                    <Picture key={m.id + '-' + online} s={m} />
                    <b>{m.name}</b>
                    {i > 0 && stages[i - 1].length > 1 && (
                      <small>from {dex[m.parent - 1].name}</small>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {stages.length > 1 && (
        <section className="routeNotes">
          <h2>{route.length === 1 ? 'Next evolutions' : 'How to evolve'}</h2>
          <p className="hint">
            Each option is a separate method. The game shown is where the method was introduced.
            Requirements can vary by game and form.
          </p>
          {(route.length === 1 ? next : route.slice(1)).map((m) => (
            <article key={m.id}>
              <button className="textlink" onClick={() => choose(m)}>
                {dex[m.parent - 1].name} <Icon name="right" size={16} /> {m.name}
              </button>
              <div>
                {methods[m.id]?.map((way, i) => (
                  <div key={i}>
                    <b>{way.action}</b>
                    {way.details.map((detail, j) => (
                      <span key={j}>{detail}</span>
                    ))}
                    <small>{way.game}</small>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}

function Cards({
  items,
  choose,
  online,
}: {
  items: { s: Species; reason: string; group: string }[];
  choose: Choose;
  online: boolean;
}) {
  return (
    <ul className="suggestions">
      {items.map(({ s, reason, group }) => (
        <li key={s.id} data-type={s.types[0]}>
          <button className="inspect" aria-label={'Explore ' + s.name} onClick={() => choose(s)}>
            <span className="label">{group}</span>
            <div>
              <Picture key={s.id + '-' + online} s={s} />
            </div>
            <strong>{s.name}</strong>
            <Badges types={s.types} />
            <span>{reason}</span>
          </button>
          <Save s={s} />
        </li>
      ))}
    </ul>
  );
}
function Picks({ choose, online }: { choose: Choose; online: boolean }) {
  const { favorites, ready, team, caught, recent } = useDesk();
  const [offset, setOffset] = useState(0);
  const list = useMemo(
    () => suggestions({ favorites, team, caught, recent }),
    [favorites, team, caught, recent],
  );
  const start = offset < list.length ? offset : 0;
  if (!ready) return <p role="status">Reading your local collection…</p>;
  return (
    <>
      <div className="kinHead">
        <h2>For you</h2>
        {list.length > 8 && (
          <button
            className="textlink"
            onClick={() => setOffset(start + 8 >= list.length ? 0 : start + 8)}
          >
            <Icon name="shuffle" />
            More picks
          </button>
        )}
      </div>
      <p className="hint">
        {favorites.length + team.length + caught.length + recent.length
          ? 'Based on your favorites, team, catches and recently viewed profiles. Picks are calculated on this device.'
          : 'Start with a spotlight pick. Save a favorite, mark a catch or add a teammate to personalize this list.'}
      </p>
      {list.length ? (
        <Cards items={list.slice(start, start + 8)} choose={choose} online={online} />
      ) : (
        <p>All 1,025 species are already in your lists or history.</p>
      )}
    </>
  );
}

function Index({
  params,
  go,
  choose,
  online,
}: {
  params: URLSearchParams;
  go: (p: URLSearchParams) => void;
  choose: Choose;
  online: boolean;
}) {
  const { team, favorites, caught } = useDesk();
  const f = readFilters((k) => params.get(k) ?? '');
  const bucket = params.get('list');
  const myList =
    bucket === 'team'
      ? team
      : bucket === 'favorites'
        ? favorites
        : bucket === 'caught'
          ? caught
          : undefined;
  const rows = filterSpecies(f).filter((s) => !myList || myList.includes(s.id));
  const totalPages = Math.max(1, Math.ceil(rows.length / 24));
  const page = Math.max(1, Math.min(totalPages, parseInt(params.get('page') ?? '', 10) || 1));
  const metric = rankings.includes(f.sort) ? f.sort : f.stat;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = new URLSearchParams(queryString(readFilters((k) => String(values.get(k) ?? ''))));
    if (myList && bucket) next.set('list', bucket);
    const species = getSpecies(params.get('species') ?? '');
    if (species) next.set('species', species.slug);
    next.set('view', 'search');
    go(next);
  };
  function change(key: string, value: string) {
    const copy = new URLSearchParams(params);
    copy.delete('page');
    if (value) copy.set(key, value);
    else copy.delete(key);
    go(copy);
  }
  return (
    <>
      <form onSubmit={submit} key={params.toString()}>
        <FiltersForm values={f} />
      </form>
      <div className="kinHead">
        <h2>{rows.length.toLocaleString('en-US')} Pokémon</h2>
        <button className="textlink" onClick={() => go(new URLSearchParams('view=search'))}>
          Clear filters
        </button>
      </div>
      <div className="segments">
        {['All', 'Team', 'Favorites', 'Caught'].map((label, i) => (
          <button
            key={label}
            aria-pressed={i === 0 ? !myList : bucket === label.toLowerCase()}
            onClick={() => change('list', i ? label.toLowerCase() : '')}
          >
            {label}
          </button>
        ))}
      </div>
      {rows.length ? (
        <>
          <Cards
            items={rows.slice((page - 1) * 24, page * 24).map((s) => ({
              s,
              group: 'Nº ' + number(s.id),
              reason: metrics[rankings.indexOf(metric)] + ' · ' + measure(s, metric),
            }))}
            choose={choose}
            online={online}
          />
          <div className="pages">
            <button
              className="textlink"
              disabled={page <= 1}
              onClick={() => change('page', String(page - 1))}
            >
              Previous
            </button>
            <span>
              {page} / {totalPages}
            </span>
            <button
              className="textlink"
              disabled={page === totalPages}
              onClick={() => change('page', String(page + 1))}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <p role="status">No matches. Change your filters or switch lists.</p>
      )}
    </>
  );
}
export function Explorer({ methods }: { methods: Methods }) {
  const [params, set] = useState(new URLSearchParams());
  const [online, connect] = useState(true);
  const { persistent } = useDesk();
  useEffect(() => {
    const sync = () => set(new URLSearchParams(window.location.search));
    const check = () => connect(navigator.onLine);
    sync();
    check();
    window.addEventListener('popstate', sync);
    window.addEventListener('online', check);
    window.addEventListener('offline', check);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('online', check);
      window.removeEventListener('offline', check);
    };
  }, []);
  const view = params.get('view');
  const current = view === 'search' || view === 'picks' ? view : 'family';
  const s = getSpecies(params.get('species') ?? '') ?? dex[699];
  const go = (next: URLSearchParams) => {
    if (params.toString() !== next.toString()) history.pushState(null, '', '?' + next);
    set(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const choose = (m: Species) => go(new URLSearchParams({ species: m.slug }));
  return (
    <section className="paper page explorer" data-explorer="">
      <div className="kinHead">
        <span className="label accent">National Pokédex　/　I–IX</span>
        <Offline online={online} />
      </div>
      <div className="kinHead titleLine">
        <h1>Explorer</h1>
        <div className="segments" role="group" aria-label="Explorer views">
          {(
            [
              ['family', 'Evolution', 'ball'],
              ['search', 'Search', 'search'],
              ['picks', 'For you', 'star'],
            ] as const
          ).map(([key, label, icon]) => (
            <button
              key={key}
              aria-pressed={current === key}
              onClick={() =>
                key === 'family'
                  ? choose(s)
                  : go(new URLSearchParams({ view: key, species: s.slug }))
              }
            >
              <Icon name={icon} size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>
      {!online && (
        <p role="status" className="hint">
          Offline · Saved entries are available. Some illustrations may be missing.
        </p>
      )}
      {!persistent && <p role="alert">Storage unavailable. Changes last only for this session.</p>}
      {current === 'search' ? (
        <Index params={params} go={go} choose={choose} online={online} />
      ) : current === 'picks' ? (
        <Picks choose={choose} online={online} />
      ) : (
        <>
          <div className="quickFamilies">
            <span className="label">Families</span>
            {[700, 6, 25, 267, 282, 384].map((id) => (
              <button
                key={id}
                aria-pressed={s.family === dex[id - 1].family}
                onClick={() => choose(dex[id - 1])}
              >
                {lineage(dex[id - 1])[0].name}
              </button>
            ))}
            <button onClick={() => go(new URLSearchParams({ view: 'search', species: s.slug }))}>
              <Icon name="search" size={15} />
              Find another
            </button>
          </div>
          <Family s={s} choose={choose} methods={methods} online={online} />
        </>
      )}
    </section>
  );
}
