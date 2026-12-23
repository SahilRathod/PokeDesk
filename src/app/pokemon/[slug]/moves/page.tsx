import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getSpecies, number } from '@/domain/dex';
import { learnset } from '@/domain/learnset';
import { Art } from '../../../art';
import { Icon } from '../../../icons';
import { Save } from '../../../desk';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ params }: Props) {
  return { title: (getSpecies((await params).slug)?.name ?? 'Pokémon') + ' moves' };
}
export default async function Moves({ params, searchParams }: Props) {
  const { slug } = await params;
  const s = getSpecies(slug);
  if (!s) notFound();
  const query = await searchParams;
  const game = query.game === 'violet' ? 'violet' : 'scarlet';
  const q = typeof query.q === 'string' ? query.q.slice(0, 64).trim() : '';
  const path = '/pokemon/' + s.slug;
  if (slug !== s.slug) permanentRedirect(path + '/moves?' + new URLSearchParams({ game, q }));
  const all = learnset(s.id);
  const filtered = all.filter((m) =>
    [m.name, m.type, m.method].some((field) => field.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div className="paper page" data-type={s.types[0]}>
      <Link href={path + '#profile'} className="textlink">
        ← {s.name} overview
      </Link>
      <div className="moveHead">
        <Art id={s.id} />
        <div>
          <span className="label">
            #{number(s.id)} · {s.name}
          </span>
          <h1>Moves</h1>
        </div>
        <Save s={s} />
        <Link className="button" href={'/compare?ids=' + s.id}>
          <Icon name="compare" /> Compare
        </Link>
      </div>
      <form key={game + q} className="filters" action={path + '/moves'}>
        <select aria-label="Game" name="game" defaultValue={game}>
          <option value="scarlet">Pokémon Scarlet</option>
          <option value="violet">Pokémon Violet</option>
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
      <div className="row">
        <h2>
          {game} · {filtered.length} records
        </h2>
        {q && (
          <Link className="textlink" href={path + '/moves?game=' + game}>
            Clear search
          </Link>
        )}
      </div>
      <p className="hint">Scarlet and Violet share a move list. Each learning method has its own row.</p>
      {!all.length ? (
        <p>No move data for this Pokémon in this version group. Availability is unconfirmed.</p>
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
                  <th scope="row">{m.name}</th>
                  <td>{m.method}</td>
                  <td>
                    <span className="typeTag" data-type={m.type}>
                      {m.type}
                    </span>
                  </td>
                  <td>{m.category}</td>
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
