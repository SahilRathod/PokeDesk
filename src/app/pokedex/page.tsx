import Link from 'next/link';
import { readFilters, filterSpecies, queryString } from '@/domain/explore';
import { rankings } from '@/domain/recommend';
import { FiltersForm } from '../filters';
import '../search.css';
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
  const filters = readFilters(read);
  const results = filterSpecies(filters);
  const count = Math.max(1, Math.ceil(results.length / 48));
  const page = Math.min(count, Math.max(1, parseInt(read('page'), 10) || 1));
  const link = (p: number) => '/pokedex?' + queryString(filters, p);
  return (
    <section className="paper page">
      <span className="label accent">National index · Generations I–IX</span>
      <div className="row toolTitle">
        <h1>Pokédex</h1>
        <div className="actions">
          <Link className="textlink" href="/discover">
            Discover by stats →
          </Link>
          <a className="button outline" href="/explore">
            Evolution explorer
          </a>
        </div>
      </div>
      <form key={link(page)} action="/pokedex">
        <FiltersForm values={filters} />
      </form>
      <div className="row">
        <h2>{results.length.toLocaleString('en-US')} Pokémon</h2>
        <Link className="textlink" href="/pokedex">
          Clear filters
        </Link>
      </div>
      <Entries
        stat={rankings.indexOf(rankings.includes(filters.sort) ? filters.sort : filters.stat) - 1}
        items={results.slice((page - 1) * 48, page * 48)}
      />
      {!results.length ? (
        <p>
          {filters.min && filters.max && Number(filters.min) > Number(filters.max)
            ? 'Minimum stat must be less than or equal to maximum.'
            : 'Try another name or remove a filter.'}
        </p>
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
