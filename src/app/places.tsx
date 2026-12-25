import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dex, number, numerals, homeRegion, getSpecies } from '@/domain/dex';
import {
  games,
  encounterFilters,
  slotDetails,
  regions,
  hasSpots,
  hasMoves,
  recordedGames,
  spots,
  versions,
  forms,
  type Game,
} from '@/domain/field';
import { pages, type Params, SpeciesLinks } from './catalog';
import { Icon } from './icons';
import { FormCards } from './field-links';
import { Select } from './select';

function GameList({ records }: { records: Game[] }) {
  return (
    <div className="recordGrid">
      {records.map((g) => (
        <Link key={g.id} href={'/guide/games/' + g.slug} prefetch={false}>
          <span className="label">
            Gen {numerals[g.gen - 1]} · {g.regions.join(' / ') || 'Other'}
          </span>
          <strong>{g.name}</strong>
          <span>{hasSpots(g.id) ? 'View encounters' : 'No encounter records'}</span>
          <Icon name="right" />
        </Link>
      ))}
    </div>
  );
}

function SpotTable({ rows }: { rows: ReturnType<typeof spots> }) {
  return (
    <div className="spotList">
      {rows.map((r, i) => {
        const s = dex[r.pid - 1],
          v = games.find((g) => g.id === r.game)!;
        return (
          <article key={i}>
            <Link href={'/pokemon/' + s.slug} prefetch={false}>
              <span className="label">#{number(s.id)}</span>
              <strong>{s.name}</strong>
            </Link>
            <div>
              <Link prefetch={false} className="label inlineLink" href={'/guide/games/' + v.slug}>
                {v.name}
                {r.region ? ' · ' + r.region : ''}
              </Link>
              <b>{r.place}</b>
            </div>
            <div>
              <span className="label">{r.method}</span>
              Lv. {r.lo === r.hi ? r.lo : r.lo + '–' + r.hi}
            </div>
            {r.conditional && (
              <details className="slotDetails">
                <summary>Encounter conditions</summary>
                <ul>
                  {slotDetails(r.rules).map((slot, i) => (
                    <li key={i}>
                      <b>
                        Lv. {slot.lo}
                        {slot.hi !== slot.lo && '–' + slot.hi}
                      </b>
                      {slot.labels.join(' · ') || 'No additional conditions recorded'}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Places({ kind, slug, args }: { kind: string; slug?: string; args: Params }) {
  const root = '/guide/' + kind;
  const q = args.q?.trim() ?? '';
  const match = (value: string) => value.toLowerCase().includes(q.toLowerCase());
  if (kind === 'regions') {
    if (!slug)
      return (
        <>
          <h1>Regions</h1>
          <div className="recordGrid">
            {regions.map((name, i) => (
              <Link key={name} href={root + '/' + name.toLowerCase()}>
                <span className="label">Region {String(i + 1).padStart(2, '0')}</span>
                <strong>{name}</strong>
                <span>{games.filter((g) => g.regions.includes(name)).length} game entries</span>
                <Icon name="right" />
              </Link>
            ))}
          </div>
        </>
      );
    const region = regions.find((n) => n.toLowerCase() === slug);
    if (!region) notFound();
    const local = games.filter((g) => g.regions.includes(region));
    const regional = forms.filter((f) => f.group === region);
    const introduced = dex.filter((s) => homeRegion(s) === region);
    const { rows, nav } = pages(root + '/' + slug, args, introduced, 24);
    return (
      <>
        <h1>{region}</h1>
        <h2>Games and expansions</h2>
        <GameList records={local} />
        {regional.length > 0 && (
          <div className="recordSection">
            <h2>Regional forms</h2>
            <FormCards entries={regional} />
          </div>
        )}
        {rows.length > 0 && (
          <div className="recordSection">
            <h2>{introduced.length} species in this group</h2>
            <p className="hint">
              Grouped by debut generation, with Hisui shown separately. Check each game for recorded
              encounters.
            </p>
            <SpeciesLinks records={rows} />
            {nav}
          </div>
        )}
      </>
    );
  }
  if (kind === 'games' && !slug) {
    const records = games.filter(
      (g) => match(g.name + ' ' + g.regions.join(' ')) && (!args.gen || g.gen === +args.gen),
    );
    return (
      <>
        <h1>Games</h1>
        <form className="filters" key={q + args.gen} action={root}>
          <input
            name="q"
            aria-label="Game or region"
            type="search"
            placeholder="Game or region"
            defaultValue={q}
          />
          <Select
            name="gen"
            ariaLabel="Generation"
            defaultValue={args.gen ?? ''}
            options={[
              { value: '', label: 'All generations' },
              ...numerals.map((n, i) => ({ value: String(i + 1), label: 'Gen ' + n })),
            ]}
          />
          <button className="button">Filter</button>
        </form>
        <div className="row">
          <span className="label">{records.length} games and expansions</span>
          <Link className="textlink" href={root}>
            Clear filters
          </Link>
        </div>
        <GameList records={records} />
      </>
    );
  }
  const game = slug ? games.find((g) => g.slug === slug) : games.find((g) => g.slug === args.game);
  if (slug && !game) notFound();
  const s = args.species ? getSpecies(args.species) : undefined;
  if (args.species && !s) notFound();
  const pool = s ? recordedGames(s.id) : games.filter((g) => hasSpots(g.id));
  const list = game ? [game] : pool;
  const filter = encounterFilters.find(([id]) => id === args.filter)?.[0] ?? '';
  const results = list
    .flatMap((g) => spots(g.id, s?.id, filter))
    .filter((r) => match(dex[r.pid - 1].name + ' ' + r.place + ' ' + r.method + ' ' + r.region));
  const path = slug ? root + '/' + slug : root;
  const { rows, nav } = pages(path, args, results, 24);
  const learn =
    game && slug && versions.includes(game)
      ? dex.filter(
          (r) =>
            hasMoves(r.id, game.group) &&
            (!args.learn || r.name.toLowerCase().includes(args.learn.toLowerCase())),
        )
      : [];
  const learnPage = pages(
    path,
    { learn: args.learn ?? '', page: args.learnPage ?? '1' },
    learn,
    24,
    'learnPage',
  );
  return (
    <>
      {slug && game ? (
        <>
          <div className="label">
            Gen {numerals[game.gen - 1]}{' '}
            {game.regions.map((n) => (
              <Link key={n} className="inlineLink" href={'/guide/regions/' + n.toLowerCase()}>
                {n}
              </Link>
            ))}
          </div>
          <h1>{game.name}</h1>
          {versions.includes(game) && (
            <div className="recordSection">
              <h2>Move lists</h2>
              <p className="hint">
                {learn.length} species with learning records
                {args.learn ? ' matching this search' : ''}. Open a profile to see how it learns
                each move in {game.name}.
              </p>
              <form className="filters" action={path} key={args.learn ?? ''}>
                <input
                  type="search"
                  name="learn"
                  aria-label="Find a move list"
                  placeholder="Pokémon name"
                  defaultValue={args.learn ?? ''}
                />
                <button className="button">Find moves</button>
              </form>
              <SpeciesLinks
                records={learnPage.rows}
                href={(r) => '/pokemon/' + r.slug + '/moves?game=' + game.slug}
              />
              {learnPage.nav}
            </div>
          )}
          <div className="recordSection">
            <h2>Encounter records</h2>
          </div>
        </>
      ) : (
        <>
          <h1>Encounters</h1>
          {s && (
            <Link className="textlink" href={'/pokemon/' + s.slug + '#profile'}>
              ← {s.name} · #{number(s.id)}
            </Link>
          )}
        </>
      )}
      <form
        className="filters encounterSearch"
        action={path}
        key={filter + game?.slug + ':' + q + (s?.slug ?? '')}
      >
        {s && <input type="hidden" name="species" value={s.slug} />}
        <input
          name="q"
          type="search"
          aria-label="Search encounters"
          defaultValue={q}
          placeholder={s ? 'Place or method' : 'Pokémon, place or method'}
        />
        {!slug && (
          <Select
            ariaLabel="Game"
            name="game"
            defaultValue={game?.slug ?? ''}
            options={[
              { value: '', label: 'All games' },
              ...games.map((g) => ({ value: g.slug, label: g.name })),
            ]}
          />
        )}
        <Select
          name="filter"
          ariaLabel="Encounter condition"
          defaultValue={filter}
          options={[
            { value: '', label: 'All conditions' },
            ...['Time', 'Season', 'Weather'].flatMap((group) =>
              encounterFilters
                .filter(([, label]) => label.startsWith(group + ' '))
                .map(([id, label]) => ({
                  value: id,
                  label: label.slice(group.length + 1),
                  group,
                })),
            ),
          ]}
        />
        <button className="button">Search</button>
      </form>
      <div className="row">
        <b className="label">{results.length.toLocaleString('en-US')} records</b>
        <Link className="textlink" href={path}>
          Clear filters
        </Link>
      </div>
      <p className="hint">
        Default forms only. Expand conditions to see which levels, times and weather go together.
        Filters include only explicitly recorded conditions.
      </p>
      {rows.length ? (
        <SpotTable rows={rows} />
      ) : (
        <p>
          {game && !hasSpots(game.id)
            ? 'Encounter data is unavailable for this title.'
            : 'No matching encounters in this snapshot.'}{' '}
          Availability is unconfirmed.
        </p>
      )}
      {nav}
    </>
  );
}
