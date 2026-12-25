import Link from 'next/link';
import { getSpecies, number, numerals, types, statNames, total, homeRegion } from '@/domain/dex';
import { rankSpecies, metrics, rankings } from '@/domain/recommend';
import { Save, TeamToggle } from '../desk';
import { Art } from '../art';
import { Badges } from '../entries';
import { Icon } from '../icons';
import { pageInfo } from '../seo';
import { Select } from '../select';

export const metadata = pageInfo(
  '/discover',
  'Discover Pokémon',
  'Find Pokémon by type, generation and base stats, or explore alternatives to a favorite species.',
);
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export default async function Discover({ searchParams }: Props) {
  const params = await searchParams;
  const value = (key: string) => (typeof params[key] === 'string' ? params[key].slice(0, 70) : '');
  const like = getSpecies(value('like'));
  const gen = /^[1-9]$/.test(value('gen')) ? value('gen') : '';
  const type = types.find((t) => t === value('type')) ?? '';
  const evolved = value('evolved') === 'yes';
  const metric = rankings.includes(value('metric')) ? value('metric') : 'speed';
  const list = rankSpecies({ like, metric, gen, type, evolved });
  const count = Math.max(1, Math.ceil(list.length / 12));
  const page = Math.max(1, Math.min(count, parseInt(value('page'), 10) || 1));
  const rows = list.slice((page - 1) * 12, page * 12);
  const featured = rows[0];
  const metricName = metrics[rankings.indexOf(metric)];
  const href = (p: number, ref = like?.slug ?? '') => {
    const q = new URLSearchParams({ metric });
    if (ref) q.set('like', ref);
    if (type) q.set('type', type);
    if (gen) q.set('gen', gen);
    if (evolved) q.set('evolved', 'yes');
    if (p > 1) q.set('page', String(p));
    return '/discover?' + q;
  };
  return (
    <section className="paper page discovery">
      <div className="row toolTitle">
        <div>
          <span className="label accent">National Pokédex　/　I–IX</span>
          <h1>Discover</h1>
        </div>
        <div className="actions">
          <a className="button outline" href="/explore?view=picks">
            <Icon name="star" />
            For you
          </a>
          <Link className="textlink" href="/pokedex">
            Browse the full index <Icon name="right" />
          </Link>
        </div>
      </div>
      {like && (
        <div className="seedRow">
          <Link href={'/pokemon/' + like.slug}>
            <Art id={like.id} />
            <b>Similar to {like.name}</b>
          </Link>
          <Link className="textlink" href={href(1, '')}>
            Clear match <Icon name="cross" />
          </Link>
        </div>
      )}
      <form className="discoverFilters" key={href(page)} action="/discover">
        {like ? (
          <input type="hidden" name="like" value={like.slug} />
        ) : (
          <Select
            ariaLabel="Rank by"
            name="metric"
            defaultValue={metric}
            options={rankings.map((key, i) => ({ value: key, label: metrics[i] }))}
          />
        )}
        <Select
          ariaLabel="Type"
          name="type"
          defaultValue={type}
          options={[
            { value: '', label: 'All types' },
            ...[...types].sort().map((t) => ({ value: t, label: t, type: t })),
          ]}
        />
        <Select
          ariaLabel="Generation"
          name="gen"
          defaultValue={gen}
          options={[
            { value: '', label: 'All generations' },
            ...numerals.map((n, i) => ({ value: String(i + 1), label: 'Gen ' + n })),
          ]}
        />
        <label>
          <input type="checkbox" value="yes" name="evolved" defaultChecked={evolved} /> No further
          evolution
        </label>
        <button className="button">
          Apply <Icon name="right" />
        </button>
      </form>
      {like && (
        <p className="hint">
          Other evolution families ranked by the sum of differences across six base stats. Each
          shared type offsets 40 points of difference.
        </p>
      )}
      {featured ? (
        <>
          <article className="featurePick" data-type={featured.s.types[0]}>
            <div className="featureBody">
              <span className="label">
                #{number(featured.s.id)}　/　{homeRegion(featured.s)}　/　
                {like ? 'Similar pick' : metricName + ' rank ' + ((page - 1) * 12 + 1)}
              </span>
              <h2>
                <Link href={'/pokemon/' + featured.s.slug}>{featured.s.name}</Link>
              </h2>
              <Badges types={featured.s.types} />
              <p>
                {like
                  ? (featured.shared.length
                      ? 'Shares ' + featured.shared.join(' and ') + ' typing'
                      : 'Different typing') +
                    ' · ' +
                    featured.distance +
                    ' stat points apart'
                  : featured.s.category + ' · ' + total(featured.s) + ' base stat total'}
              </p>
              <div className="actions">
                <Link className="button" href={'/pokemon/' + featured.s.slug}>
                  View profile <Icon name="right" />
                </Link>
                <TeamToggle s={featured.s} />
                <Save s={featured.s} />
              </div>
            </div>
            <Link
              className="featureArt"
              aria-label={'Open ' + featured.s.name + ' profile'}
              href={'/pokemon/' + featured.s.slug}
            >
              <Art key={featured.s.id} id={featured.s.id} name={featured.s.name} />
            </Link>
            <dl>
              {featured.s.stats.map((n, i) => (
                <div key={i} className={metric === rankings[i + 1] && !like ? 'primaryStat' : ''}>
                  <dt>{statNames[i]}</dt>
                  <dd>{n}</dd>
                </div>
              ))}
            </dl>
          </article>
          <div className="row findLinks">
            <Link className="textlink" href={href(1, featured.s.slug)}>
              More like {featured.s.name}
              <Icon name="right" />
            </Link>
            {like && (
              <Link
                className="textlink"
                href={'/compare?ids=' + [like.id, featured.s.id].join(',')}
              >
                Compare with {like.name}
                <Icon name="compare" />
              </Link>
            )}
          </div>
          <div className="row discoveryCaption">
            <span className="label">
              {list.length.toLocaleString('en-US')} matches　/　
              {like ? 'Closest first' : metricName + ' · highest first'}
            </span>
            <Link className="textlink" href="/discover">
              Reset
            </Link>
          </div>
          <ol className="ranked" start={(page - 1) * 12 + 2}>
            {rows.slice(1).map(({ s, score, distance, shared }, i) => (
              <li key={s.id} data-type={s.types[0]}>
                <Link className="rankEntry" href={'/pokemon/' + s.slug} prefetch={false}>
                  <span className="label">{String((page - 1) * 12 + i + 2).padStart(2, '0')}</span>
                  <Art id={s.id} />
                  <div>
                    <strong>{s.name}</strong>
                    <small>{s.types.join(' / ')}</small>
                  </div>
                  <div className="rankValue">
                    <b>{like ? distance : score}</b>
                    <small>{like ? 'Stat gap' : metricName}</small>
                  </div>
                </Link>
                <div className="rankFoot">
                  <span>
                    {like
                      ? shared.length
                        ? shared.join(' + ') + ' in common'
                        : 'Different types'
                      : homeRegion(s)}
                  </span>
                  <Link
                    className="textlink"
                    prefetch={false}
                    aria-label={'Compare ' + (like ?? featured.s).name + ' and ' + s.name}
                    href={'/compare?ids=' + (like ?? featured.s).id + ',' + s.id}
                  >
                    Compare <Icon name="compare" size={15} />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
          {count > 1 && (
            <nav className="pages" aria-label="Discover pages">
              {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
              <span>
                {page} / {count}
              </span>
              {page < count && <Link href={href(page + 1)}>Next</Link>}
            </nav>
          )}
        </>
      ) : (
        <div className="empty">
          <h2>No matches</h2>
          <p>Try a different generation or type.</p>
          <Link className="button" href="/discover">
            Reset filters
          </Link>
        </div>
      )}
    </section>
  );
}
