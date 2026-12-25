import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Select } from './select';
import {
  dex,
  number,
  numerals,
  statNames,
  total,
  types,
  effectiveness,
  type Species,
} from '@/domain/dex';
import {
  abilities,
  moves,
  items,
  forms,
  byMove,
  games,
  learners,
  pairName,
  versions,
  machineFor,
  stoneFor,
  moveAt,
  hasMoves,
  type Form,
} from '@/domain/field';
import { Icon, TypeIcon } from './icons';
import { AbilityLinks, ChartLink, FormCards } from './field-links';
import { Art } from './art';
import { Badges } from './entries';

export type Params = Record<string, string>;
export function pages<T>(path: string, args: Params, results: T[], size = 30, key = 'page') {
  const count = Math.max(1, Math.ceil(results.length / size));
  const page = Math.max(1, Math.min(count, Number.parseInt(args.page) || 1));
  const link = (p: number) =>
    path +
    '?' +
    new URLSearchParams({
      ...Object.fromEntries(Object.entries(args).filter(([k]) => k !== 'page')),
      [key]: String(p),
    });
  return {
    rows: results.slice((page - 1) * size, page * size),
    nav:
      count > 1 ? (
        <nav className="pages" aria-label="Result pages">
          {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
          <span>
            Page {page} of {count}
          </span>
          {page < count && <Link href={link(page + 1)}>Next</Link>}
        </nav>
      ) : null,
  };
}

export function SpeciesLinks({
  records,
  href,
  info,
}: {
  records: Species[];
  href?: (s: Species) => string;
  info?: (s: Species) => string;
}) {
  return (
    <div className="speciesLinks">
      {records.map((s) => (
        <Link
          key={s.id}
          data-type={s.types[0]}
          href={href?.(s) ?? '/pokemon/' + s.slug}
          prefetch={false}
        >
          <Art id={s.id} />
          <div>
            <small>{info?.(s) ?? '#' + number(s.id)}</small>
            <strong>{s.name}</strong>
          </div>
          <Icon name="right" size={18} />
        </Link>
      ))}
    </div>
  );
}
const normalize = (term: string) =>
  term
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]/g, '');
export function Directory({ kind, args }: { kind: string; args: Params }) {
  const q = args.q ?? '';
  const all =
    kind === 'forms'
      ? forms.map((f) => ({ ...f, tag: f.group, detail: f.types.join(' / '), color: f.types[0] }))
      : kind === 'moves'
        ? moves.map((m) => ({
            ...m,
            tag: m.type,
            detail: m.kind + ' · ' + (m.power || '—') + ' power',
            color: m.type,
          }))
        : kind === 'abilities'
          ? abilities.map((a) => ({
              ...a,
              tag: 'Gen ' + numerals[a.gen - 1],
              detail: a.effect,
              color: '',
            }))
          : items.map((i) => ({
              ...i,
              tag: i.group,
              detail: i.effect || i.moves.map((m) => m[2]).join(' · ') || 'View records',
              color: '',
            }));
  const tags = [...new Set(all.map((r) => r.tag))].sort();
  const filter = tags.find((t) => t.toLowerCase() === args.filter?.toLowerCase()) ?? '';
  const matches = all
    .filter(
      (r) =>
        (!filter || r.tag === filter) &&
        [r.name, r.slug, ...(kind === 'items' ? [r.detail] : [])].some((n) =>
          normalize(n).includes(normalize(q)),
        ),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const root = '/guide/' + kind;
  const { rows, nav } = pages(root, args, matches, kind === 'forms' ? 20 : 30);
  return (
    <>
      <h1>{kind}</h1>
      <form action={root} className="filters" key={filter + q}>
        <input
          type="search"
          name="q"
          aria-label={'Search ' + kind}
          defaultValue={q}
          placeholder={'Search ' + kind}
        />
        <Select
          name="filter"
          ariaLabel="Filter records"
          defaultValue={filter}
          options={[
            {
              value: '',
              label:
                'All ' +
                (kind === 'forms'
                  ? 'forms'
                  : kind === 'moves'
                    ? 'types'
                    : kind === 'items'
                      ? 'categories'
                      : 'generations'),
            },
            ...tags.map((t) => ({
              value: t,
              label: t,
              type: kind === 'moves' ? t : undefined,
            })),
          ]}
        />
        <button className="button">
          <Icon name="search" /> Search
        </button>
      </form>
      <div className="row guideCount">
        <b className="label">
          {matches.length.toLocaleString('en-US')} of {all.length.toLocaleString('en-US')} {kind}
        </b>
        <Link className="textlink" href={root}>
          Clear filters
        </Link>
      </div>
      {!rows.length ? (
        <p>No matching {kind}. Try a shorter name or clear the filters.</p>
      ) : kind === 'forms' ? (
        <FormCards entries={rows.map((r) => forms.find((f) => f.id === r.id)!)} />
      ) : (
        <div className="recordGrid">
          {rows.map((r) => (
            <Link key={r.slug} data-type={r.color} href={root + '/' + r.slug} prefetch={false}>
              <span className="label">
                {r.color ? (
                  <TypeIcon index={types.indexOf(r.color)} />
                ) : (
                  <Icon name="star" size={13} />
                )}
                {r.tag}
              </span>
              <strong>{r.name}</strong>
              <span>{r.detail}</span>
              <Icon name="right" size={20} />
            </Link>
          ))}
        </div>
      )}
      {nav}
    </>
  );
}
function Facts({ pairs }: { pairs: [string, React.ReactNode][] }) {
  return (
    <dl className="recordFacts">
      {pairs.map(([title, value]) => (
        <div key={title}>
          <dt className="label">{title}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function FormDetail({ f }: { f: Form }) {
  const s = dex[f.base - 1];
  const stone = stoneFor(f);
  const best = f.stats.reduce((a, b) => a + b, 0);
  const siblings = forms.filter((r) => r.base === s.id && r.id !== f.id);
  const debut = games.filter((g) => g.group === f.introduced);
  const lists = versions.filter((g) => hasMoves(f.id, g.group));
  return (
    <div data-type={f.types[0]}>
      <div className="formHero">
        <div>
          <span className="label accent">
            Nº {number(s.id)}　/　{f.group}
          </span>
          <h1>{f.name}</h1>
          <Badges types={f.types} />
        </div>
        <div className="formImage">
          <Art id={f.id} />
        </div>
      </div>
      <Facts
        pairs={[
          ['Height', f.height ? f.height / 10 + ' m' : 'Unknown'],
          ['Weight', f.weight ? f.weight / 10 + ' kg' : 'Unknown'],
          ['Abilities', f.abilities.length ? <AbilityLinks names={f.abilities} /> : 'Unrecorded'],
          [
            'Hidden ability',
            f.abilities.length ? <AbilityLinks key="h" names={f.hidden} /> : 'Unrecorded',
          ],
        ]}
      />
      <div className="actions">
        {debut.map((v) => (
          <Link className="button outline" key={v.id} href={'/guide/games/' + v.slug}>
            {v.name}
          </Link>
        ))}
        {stone && (
          <Link className="button" href={'/guide/items/' + stone.slug}>
            {stone.name}
            <Icon name="right" />
          </Link>
        )}
        <ChartLink pair={f.types} />
      </div>
      <p className="hint">
        Games shown are the introduction group.{' '}
        {stone
          ? 'This Mega Stone is linked to this form. Transformation rules vary by game.'
          : f.group === 'Mega'
            ? 'Check game-specific requirements for this transformation.'
            : 'This regional form can differ in type, abilities and stats.'}
      </p>
      <div className="recordSection">
        <h2>
          Compared with{' '}
          <Link className="inlineLink" href={'/pokemon/' + s.slug + '#profile'}>
            {s.name}
          </Link>
        </h2>
        <div className="comparison" role="region" tabIndex={0} aria-label="Base stat differences">
          <table>
            <thead>
              <tr>
                <th>Base stat</th>
                <th>{s.name}</th>
                <th>{f.name}</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {[...statNames, 'Total'].map((label, i) => {
                const a = i === 6 ? total(s) : s.stats[i],
                  b = i === 6 ? best : f.stats[i];
                return (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{a}</td>
                    <td>{b}</td>
                    <td className={b > a ? 'resist' : b < a ? 'weak' : ''}>
                      {b > a ? '+' : ''}
                      {b - a}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="recordSection">
        <h2>Moves by game</h2>
        {lists.length ? (
          <>
            <p className="hint">
              Recorded for {f.name}.
              {f.group === 'Mega' &&
                ' Mega Evolutions use the moves their base Pokémon knows when it transforms.'}
            </p>
            <div className="actions">
              {lists.map((g) => (
                <Link
                  className="button outline"
                  key={g.id}
                  href={'/pokemon/' + s.slug + '/moves?form=' + f.slug + '&game=' + g.slug}
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p>No separate move records for this form in the eight supported games.</p>
        )}
      </div>
      {siblings.length > 0 && (
        <div className="recordSection">
          <h2>Other forms</h2>
          <FormCards entries={siblings} />
        </div>
      )}
    </div>
  );
}
export function RecordDetail({ kind, slug, args }: { kind: string; slug: string; args: Params }) {
  const path = '/guide/' + kind + '/' + slug;
  if (kind === 'forms') {
    const f = forms.find((r) => r.slug === slug);
    if (!f) notFound();
    return <FormDetail f={f} />;
  }
  if (kind === 'moves') {
    const current = moves.find((r) => r.slug === slug);
    if (!current) notFound();
    const available = versions.filter((g) => learners(current.id, g.group).length > 0);
    const game = versions.find((g) => g.slug === args.game) ?? available[0] ?? versions[0];
    const m = moveAt(current, game.group);
    const learned = learners(m.id, game.group);
    const ids = new Set(learned.filter((id) => id <= dex.length));
    const variants = forms.filter((f) => learned.includes(f.id));
    const tm = machineFor(m.id, game.group);
    const { rows, nav } = pages(
      path,
      args,
      dex.filter((s) => ids.has(s.id)),
      24,
    );
    const strong = types.filter((t) => effectiveness(m.type, [t]) === 2);
    return (
      <div data-type={m.type}>
        <span className="label accent">
          <TypeIcon index={types.indexOf(m.type)} />
          {m.type} · {m.kind}
        </span>
        <h1>{m.name}</h1>
        <Facts
          pairs={[
            ['Power', m.power || '—'],
            ['Accuracy', m.accuracy ? m.accuracy + '%' : '—'],
            ['PP', m.pp || '—'],
            ['Category', m.kind],
          ]}
        />
        {m.effect && <p className="recordIntro">{m.effect}</p>}
        <p className="hint">
          {game.name} · Power, accuracy and PP include recorded changes. Effect text uses the
          current entry.
        </p>
        {m.kind !== 'Status' && (
          <div className="actions">
            <Link
              className="textlink"
              href={'/guide?attack=' + m.type + '&defense=' + (strong[0] ?? 'Normal')}
            >
              Test {m.type} damage <Icon name="right" />
            </Link>
          </div>
        )}
        <div className="recordSection">
          <h2>Who learns it?</h2>
          <div className="chipRow">
            {versions.map((v) => (
              <Link
                key={v.id}
                className={'button ' + (v.slug === game.slug ? '' : 'outline')}
                aria-current={v.slug === game.slug ? 'page' : undefined}
                href={path + '?game=' + v.slug}
              >
                {v.name}
              </Link>
            ))}
          </div>
          <p className="hint">
            {game.name} · {ids.size} species with records.{' '}
            {tm && (
              <>
                View{' '}
                <Link className="inlineLink" href={'/guide/items/' + tm.slug}>
                  {tm.moves.find((r) => r[0] === game.group)?.[2]}
                </Link>{' '}
                for this game.
              </>
            )}
          </p>
          {ids.size ? (
            <SpeciesLinks
              records={rows}
              href={(s) =>
                '/pokemon/' +
                s.slug +
                '/moves?game=' +
                game.slug +
                '&q=' +
                encodeURIComponent(m.name)
              }
            />
          ) : (
            <p>No default-form learning records for this game pair.</p>
          )}
          {nav}
          {variants.length > 0 && (
            <div className="recordSection">
              <h2>Forms with records</h2>
              <div className="chipRow">
                {variants.map((f) => (
                  <Link
                    prefetch={false}
                    className="button outline"
                    key={f.id}
                    href={
                      '/pokemon/' +
                      dex[f.base - 1].slug +
                      '/moves?form=' +
                      f.slug +
                      '&game=' +
                      game.slug +
                      '&q=' +
                      encodeURIComponent(m.name)
                    }
                  >
                    {f.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  if (kind === 'abilities') {
    const a = abilities.find((r) => r.slug === slug);
    if (!a) notFound();
    const regular = dex.filter((s) => s.abilities.includes(a.name) || s.hidden.includes(a.name));
    const related = forms.filter((f) => f.abilities.includes(a.name) || f.hidden.includes(a.name));
    const { rows, nav } = pages(path, args, regular, 24);
    return (
      <>
        <span className="label accent">Ability · Gen {numerals[a.gen - 1]}</span>
        <h1>{a.name}</h1>
        <p className="recordIntro">{a.effect || 'Effect not recorded.'}</p>
        <div className="recordSection">
          <h2>{regular.length} default varieties</h2>
          <SpeciesLinks
            records={rows}
            info={(s) => (s.hidden.includes(a.name) ? 'Hidden' : 'Regular')}
          />
          {nav}
        </div>
        {related.length > 0 && (
          <div className="recordSection">
            <h2>Alternate forms</h2>
            <FormCards entries={related} />
          </div>
        )}
      </>
    );
  }
  const it = items.find((r) => r.slug === slug);
  if (!it) notFound();
  const related = it.group === 'Mega Stones' ? forms.filter((f) => stoneFor(f)?.id === it.id) : [];
  const holderGames = games.filter((g) => it.held.some(([, id]) => id === g.id));
  const version = holderGames.find((g) => g.slug === args.game);
  const holders = [
    ...new Set(it.held.filter(([, id]) => !version || version.id === id).map(([id]) => id)),
  ].map((id) => dex[id - 1]);
  const { rows, nav } = pages(path, args, holders, 24);
  return (
    <>
      <span className="label accent">{it.group}</span>
      <h1>{it.name}</h1>
      {it.effect && <p className="recordIntro">{it.effect}</p>}
      {it.moves.length > 0 && (
        <div className="recordSection">
          <h2>Machines by game</h2>
          <div className="recordGrid">
            {it.moves.map(([g, mid, label]) => {
              const m = byMove.get(+mid)!;
              return (
                <Link
                  key={g + '-' + mid}
                  href={
                    '/guide/moves/' + m.slug + '?game=' + games.find((v) => v.group === g)?.slug
                  }
                >
                  <span className="label">{pairName(+g)}</span>
                  <strong>{m.name}</strong>
                  <span>
                    {label} · {m.type}
                  </span>
                  <Icon name="right" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
      {!!it.targets.length && (
        <div className="recordSection">
          <h2>Evolution results</h2>
          <p className="hint">Requirements depend on the game and form.</p>
          <SpeciesLinks
            records={it.targets.map((id) => dex[id - 1])}
            href={(s) => '/pokemon/' + s.slug + '#evolutions'}
          />
        </div>
      )}
      {!!related.length && <FormCards entries={related} />}
      {!!holders.length && (
        <div className="recordSection">
          <h2>Recorded holders</h2>
          <form action={path} className="filters" key={version?.slug ?? ''}>
            <Select
              ariaLabel="Held item game"
              name="game"
              defaultValue={version?.slug ?? ''}
              options={[
                { value: '', label: 'All recorded games' },
                ...holderGames.map((g) => ({ value: g.slug, label: g.name })),
              ]}
            />
            <button className="button">Filter holders</button>
          </form>
          <p className="hint">
            These species may hold this item{' '}
            {version ? 'in ' + version.name : 'in at least one game in the snapshot'}.
          </p>
          <SpeciesLinks records={rows} />
          {nav}
        </div>
      )}
      {!it.effect &&
        !it.targets.length &&
        !it.moves.length &&
        !holders.length &&
        !related.length && <p>Further item details are unavailable in this snapshot.</p>}
    </>
  );
}
