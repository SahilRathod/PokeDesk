import Link from 'next/link';
import { pilot, regions, numerals } from '@/domain/dex';
import { Poster, Details } from './poster';
import { RecentlyViewed } from './tools';
export default function Home() {
  return (
    <>
      <Poster s={pilot[0]} />
      <Details s={pilot[0]} />
      <section className="paper" aria-label="Discover more">
        <RecentlyViewed />
        <div className="block">
          <h2>Browse by generation</h2>
          <div className="regions">
            {regions.map((name, i) => (
              <Link key={name} href={'/pokedex?gen=' + (i + 1)}>
                Gen {numerals[i]}
                <strong>{name}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
