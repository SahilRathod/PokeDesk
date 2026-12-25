import Link from 'next/link';
import { search, types, numerals } from '@/domain/dex';
import { galleryIndex } from '@/domain/previews';
import { pageInfo } from '../seo';
import { Wall } from './print';
import { Select } from '../select';
import './gallery.css';

export const metadata = pageInfo(
  '/gallery',
  'Art gallery',
  'Browse high-resolution Pokémon illustrations by type, National number and image size.',
  false,
  6,
);
export default async function Gallery({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const type = types.find((t) => t === params.type) ?? '';
  const size =
    typeof params.size === 'string' && ['1600', '2048', '3000'].includes(params.size)
      ? Number(params.size)
      : 1280;
  const sort = params.sort === 'largest' || params.sort === 'national' ? params.sort : 'featured';
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const gen = typeof params.gen === 'string' && /^[1-9]$/.test(params.gen) ? params.gen : '';
  const list = galleryIndex(search(q, '', gen), type, size, sort);
  const pages = Math.max(1, Math.ceil(list.length / 12));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page), 10) || 1));
  const link = (p: number) =>
    '/gallery?' + new URLSearchParams({ q, gen, type, size: String(size), sort, page: String(p) });
  return (
    <section className="paper page galleryPage">
      <span className="label accent">National collection　/　Artwork</span>
      <div className="row toolTitle">
        <h1>Art gallery</h1>
        <Link href="/me" className="textlink">
          Trainer card →
        </Link>
      </div>
      <form action="/gallery" className="filters galleryFilters" key={'filters-' + link(page)}>
        <input
          aria-label="Search artwork"
          name="q"
          type="search"
          maxLength={100}
          placeholder="Name or number"
          defaultValue={q}
        />
        <Select
          name="gen"
          defaultValue={gen}
          ariaLabel="Generation"
          options={[
            { value: '', label: 'All generations' },
            ...numerals.map((g, i) => ({ value: String(i + 1), label: 'Gen ' + g })),
          ]}
        />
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
          ariaLabel="Minimum resolution"
          name="size"
          defaultValue={String(size)}
          options={[1280, 1600, 2048, 3000].map((n) => ({
            value: String(n),
            label: n.toLocaleString('en-US') + ' px and up',
          }))}
        />
        <Select
          ariaLabel="Sort artwork"
          name="sort"
          defaultValue={sort}
          options={[
            { value: 'featured', label: 'Featured first' },
            { value: 'largest', label: 'Largest first' },
            { value: 'national', label: 'National number' },
          ]}
        />
        <button className="button">Apply</button>
      </form>
      <div className="row galleryCount">
        <b>
          {list.length} {list.length === 1 ? 'illustration' : 'illustrations'}
        </b>
        <Link href="/gallery" className="textlink">
          Reset filters
        </Link>
      </div>
      {list.length ? (
        <Wall
          key={link(page)}
          ids={list.map((r) => r.s.id)}
          page={page}
          entries={list.slice((page - 1) * 12, page * 12).map(({ s, width, height }) => ({
            id: s.id,
            name: s.name,
            japanese: s.japanese,
            slug: s.slug,
            type: s.types[0],
            width,
            height,
          }))}
        />
      ) : (
        <div className="missingPrint">
          <h2>No matching prints</h2>
          <p>
            The gallery only includes illustrations at least 1,280 pixels wide and tall. Try a
            different filter or look up the species in the Pokédex.
          </p>
          <Link className="button" href={'/pokedex?' + new URLSearchParams({ q, type, gen })}>
            Search Pokédex
          </Link>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Gallery pages" className="pages">
          {page > 1 && (
            <Link prefetch={false} href={link(page - 1)}>
              Previous
            </Link>
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link prefetch={false} href={link(page + 1)}>
              Next
            </Link>
          )}
        </nav>
      )}
      <p className="hint">
        Open a print, then swipe or use the arrow keys to browse. The gallery lists sources measured
        at 1,280 pixels or more on both sides. Availability may change.
      </p>
    </section>
  );
}
