import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getSpecies, number } from '@/domain/dex';
import { AbilityLinks } from '../../../field-links';
import {
  forms,
  abilitiesAt,
  movesIn,
  hasMoves,
  versions,
  pairName,
  machineFor,
} from '@/domain/field';
import { Art } from '../../../art';
import { Icon } from '../../../icons';
import { pageInfo } from '../../../seo';
import { Save } from '../../../desk';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props) {
  const s = getSpecies((await params).slug);
  if (!s) return { title: 'Moves unavailable', robots: { index: false } };
  return pageInfo(
    '/pokemon/' + s.slug + '/moves',
    s.name + ' moves by game',
    'Check how ' +
      s.name +
      ' learns each move, with machine numbers, move power and ability records for supported games.',
    false,
    s.id,
  );
}
export default async function Moves({ params, searchParams }: Props) {
  const { slug } = await params;
  const s = getSpecies(slug);
  if (!s) notFound();
  const query = await searchParams;
  const variants = forms.filter((f) => f.base === s.id);
  const variant = variants.find((f) => f.slug === query.form);
  if (query.form && !variant) notFound();
  const entry = variant ?? s;
  const chosen =
    versions.find((v) => v.slug === query.game) ??
    (variant && versions.find((v) => hasMoves(entry.id, v.group))) ??
    versions[0];
  const traits = abilitiesAt(entry, chosen.group);
  const suffix = variant ? '&form=' + variant.slug : '';
  const game = chosen.slug;
  const q = typeof query.q === 'string' ? query.q.slice(0, 64).trim() : '';
  const path = '/pokemon/' + s.slug;
  if (slug !== s.slug)
    permanentRedirect(path + '/moves?' + new URLSearchParams({ game, q }) + suffix);
  const all = movesIn(entry.id, chosen.group);
  const alternatives = versions.filter(
    (g) => g.group !== chosen.group && hasMoves(entry.id, g.group),
  );
  const filtered = all.filter((m) =>
    [m.name, m.type, m.method].some((field) => field.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div className="paper page" data-type={entry.types[0]}>
      <Link href={path + '#profile'} className="textlink">
        ← {s.name} overview
      </Link>
      <div className="moveHead">
        <Art key={entry.id} id={entry.id} />
        <div>
          <span className="label">
            #{number(s.id)} · {entry.name}
          </span>
          <h1>Moves</h1>
        </div>
        <Save s={s} />
        <Link className="button" href={'/compare?ids=' + s.id}>
          <Icon name="compare" /> Compare
        </Link>
      </div>
      <form key={game + q + suffix} className="filters moveSearch" action={path + '/moves'}>
        {variants.length > 0 && (
          <select name="form" aria-label="Form" defaultValue={variant?.slug ?? ''}>
            <option value="">{s.name}</option>
            {variants.map((f) => (
              <option key={f.id} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>
        )}
        <select aria-label="Game" name="game" defaultValue={game}>
          {versions.map((v) => (
            <option key={v.id} value={v.slug}>
              Pokémon {v.name}
            </option>
          ))}
        </select>
        <input
          type="search"
          aria-label="Search moves"
          name="q"
          defaultValue={q}
          placeholder="Move, type or TM number"
        />
        <button className="button">
          <Icon name="search" /> Search
        </button>
      </form>
      {traits && (
        <dl className="versionTraits">
          <div>
            <dt className="label">{chosen.name} · Abilities</dt>
            <dd>
              <AbilityLinks names={traits.abilities} />
            </dd>
          </div>
          <div>
            <dt className="label">Hidden ability</dt>
            <dd>
              <AbilityLinks names={traits.hidden} />
            </dd>
          </div>
          {variant && (
            <Link className="textlink" href={'/guide/forms/' + variant.slug}>
              Form stats <Icon name="right" />
            </Link>
          )}
        </dl>
      )}
      {variant?.group === 'Mega' && (
        <p className="hint">
          Mega Evolutions keep the moves known before transformation. This list shows records
          associated with the form.
        </p>
      )}
      <div className="row">
        <h2>
          {chosen.name} · {filtered.length} records
        </h2>
        {q && (
          <Link className="textlink" href={path + '/moves?game=' + game + suffix}>
            Clear search
          </Link>
        )}
      </div>
      <p className="hint">
        <Link className="inlineLink" href={'/guide/games/' + game}>
          {pairName(chosen.group)}
        </Link>{' '}
        share a move list. Each learning method has its own row. Power, accuracy and PP reflect
        recorded changes.
      </p>
      {!all.length ? (
        <>
          <p>No move data for this Pokémon in this version group. Availability is unconfirmed.</p>
          <p className="hint">
            {alternatives.length
              ? 'Look up this entry in another game.'
              : 'No separate move list for this form in the supported games.'}
          </p>
          <div className="actions">
            {alternatives.map((g) => (
              <Link
                className="button outline"
                key={g.id}
                href={path + '/moves?game=' + g.slug + suffix + '&q=' + encodeURIComponent(q)}
              >
                {g.name}
              </Link>
            ))}
          </div>
        </>
      ) : !filtered.length ? (
        <p>No records match this search.</p>
      ) : (
        <div className="comparison moveTable" tabIndex={0} role="region" aria-label="Move list">
          <table>
            <thead>
              <tr>
                {['Move', 'Method', 'Type', 'Category', 'Power', 'Accuracy', 'PP'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, i) => (
                <tr key={i}>
                  <th scope="row">
                    <Link
                      prefetch={false}
                      className="inlineLink"
                      href={'/guide/moves/' + m.slug + '?game=' + game}
                    >
                      {m.name}
                    </Link>
                  </th>
                  <td>
                    {/^T[RM]/.test(m.method) && machineFor(m.id, chosen.group) ? (
                      <Link
                        prefetch={false}
                        className="inlineLink"
                        href={'/guide/items/' + machineFor(m.id, chosen.group)!.slug}
                      >
                        {m.method}
                      </Link>
                    ) : (
                      m.method
                    )}
                  </td>
                  <td>
                    <span className="typeTag" data-type={m.type}>
                      {m.type}
                    </span>
                  </td>
                  <td>{m.kind}</td>
                  <td>{m.power || '—'}</td>
                  <td>{m.accuracy ? m.accuracy + '%' : '—'}</td>
                  <td>{m.pp || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
