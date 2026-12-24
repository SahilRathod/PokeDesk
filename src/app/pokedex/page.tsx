import Link from 'next/link';
import { search, types } from '@/domain/dex';
import { Entries } from '../entries';

import { pageInfo } from '../seo';
export const metadata = pageInfo(
  '/pokedex',
  'National Pokédex',
  'Search 1,025 Pokémon by name, type, generation and National number.',
);
type Params = Promise<Record<string, string | string[] | undefined>>;
export default async function Index({ searchParams }: { searchParams: Params }) {
  const args = await searchParams;
  const read = (key: string) => (typeof args[key] === 'string' ? args[key] : '');
  const q = read('q').slice(0, 100);
  const type = types.find((t) => t.toLowerCase() === read('type').toLowerCase()) ?? '';
  const gen = /^[1-9]$/.test(read('gen')) ? read('gen') : '';
  const results = search(q, type, gen);
  const count = Math.max(1, Math.ceil(results.length / 48));
  const page = Math.min(count, Math.max(1, parseInt(read('page'), 10) || 1));
  const link = (p: number) => '/pokedex?' + new URLSearchParams({ q, type, gen, page: String(p) });
  return (
    <section className="paper page">
      <span className="label accent">National index · Generations I–IX</span>
      <div className="row toolTitle">
        <h1>Pokédex</h1>
        <Link className="textlink" href="/discover">
          Discover by stats →
        </Link>
      </div>
      <form key={link(page)} className="filters" action="/pokedex">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Name or number"
          aria-label="Name or number"
        />
        <select name="type" defaultValue={type} aria-label="Type">
          <option value="">All types</option>
          {[...types].sort().map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select name="gen" defaultValue={gen} aria-label="Generation">
          <option value="">All generations</option>
          {Array.from({ length: 9 }, (_, i) => (
            <option key={i} value={i + 1}>
              Gen {i + 1}
            </option>
          ))}
        </select>
        <button className="button">Filter</button>
      </form>
      <div className="row">
        <h2>{results.length.toLocaleString('en-US')} Pokémon</h2>
        <Link className="textlink" href="/pokedex">
          Clear filters
        </Link>
      </div>
      <Entries items={results.slice((page - 1) * 48, page * 48)} />
      {!results.length ? (
        <p>Try another name or remove a filter.</p>
      ) : (
        <nav className="pages" aria-label="Result pages">
          {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
          <span>
            Page {page} of {count}
          </span>
          {page < count && <Link href={link(page + 1)}>Next</Link>}
        </nav>
      )}
    </section>
  );
}
