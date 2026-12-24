import Link from 'next/link';
import { dex, types } from '@/domain/dex';
import { galleryIndex } from '@/domain/previews';
import { pageInfo } from '../seo';
import { Print } from './print';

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
  const list = galleryIndex(dex, type, size, sort);
  const pages = Math.max(1, Math.ceil(list.length / 12));
  const page = Math.min(pages, Math.max(1, Number.parseInt(String(params.page), 10) || 1));
  const link = (p: number) =>
    '/gallery?' + new URLSearchParams({ type, size: String(size), sort, page: String(p) });
  return (
    <section className="paper page galleryPage">
      <span className="label accent">National collection　/　Artwork</span>
      <div className="row toolTitle">
        <h1>Art gallery</h1>
        <Link href="/me" className="textlink">
          Trainer card →
        </Link>
      </div>
      <form action="/gallery" className="filters galleryFilters" key={link(page)}>
        <select aria-label="Type" name="type" defaultValue={type}>
          <option value="">All types</option>
          {[...types].sort().map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select aria-label="Minimum resolution" name="size" defaultValue={size}>
          {[1280, 1600, 2048, 3000].map((n) => (
            <option key={n} value={n}>
              {n.toLocaleString('en-US')} px and up
            </option>
          ))}
        </select>
        <select aria-label="Sort artwork" name="sort" defaultValue={sort}>
          <option value="featured">Featured first</option>
          <option value="largest">Largest first</option>
          <option value="national">National number</option>
        </select>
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
        <div className="prints">
          {list.slice((page - 1) * 12, page * 12).map(({ s, edge }, i) => (
            <Print
              key={s.id}
              id={s.id}
              name={s.name}
              japanese={s.japanese}
              slug={s.slug}
              type={s.types[0]}
              edge={edge}
              eager={i < 3}
            />
          ))}
        </div>
      ) : (
        <p>No artwork matches these filters. Choose another type or a lower resolution.</p>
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
        Open a print to see its full resolution. The gallery lists sources measured at 1,280 pixels
        or more on both sides. Availability may change.
      </p>
    </section>
  );
}
