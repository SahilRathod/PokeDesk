import { dex } from '@/domain/dex';
import { previewOptions } from '@/domain/previews';
import mediaSizes from '@/domain/media-sizes.json';
import notes from '@/domain/notes.json';
import { posterMedia } from './poster';
import { RecentSection } from './desk';
import { Spotlight, Atlas } from './spotlight';
import { pageInfo } from './seo';
import './home.css';

export const metadata = {
  ...pageInfo(
    '/',
    'National Pokédex',
    'Explore all 1,025 Pokémon, compare their stats and moves, and find partners for your team.',
    false,
    6,
  ),
  title: { absolute: 'PokeDesk · National Pokédex' },
};

export default async function Home() {
  const features = await Promise.all(
    [6, 25, 131, 150, 384, 448].map(async (id) => {
      const s = dex[id - 1];
      return {
        s,
        note: (notes as Record<string, string>)[id],
        media: await posterMedia(s),
        original: Math.max(...previewOptions(id)[0].size) > 1280,
        sprite: mediaSizes[id - 1].slice(2),
      };
    }),
  );
  return (
    <>
      <Spotlight features={features} />
      <section aria-label="Discover more" className="paper">
        <RecentSection />
        <Atlas />
      </section>
    </>
  );
}
