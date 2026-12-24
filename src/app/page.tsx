import Link from 'next/link';
import { pilot, regions, numerals } from '@/domain/dex';
import { Poster, Details } from './poster';
import { RecentSection } from './desk';
import { pageInfo } from './seo';
export const metadata = pageInfo(
  '/',
  'PokeDesk · National Pokédex',
  'Explore all 1,025 Pokémon, compare their stats and moves, and find partners for your team.',
  false,
  6,
);
export default function Home() {
  return (
    <>
      <Poster s={pilot[0]} />
      <Details s={pilot[0]} />
      <section className="paper" aria-label="Discover more">
        <RecentSection />
        <div className="block">
          <div className="row">
            <h2>Browse by generation</h2>
            <Link className="textlink" href="/discover">
              Discover Pokémon →
            </Link>
          </div>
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
