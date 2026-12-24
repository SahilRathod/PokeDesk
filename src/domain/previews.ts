import sizes from './media-sizes.json' with { type: 'json' };
import better from './alternate-sizes.json' with { type: 'json' };

const larger: Record<string, number[]> = better;
const raw = 'https://raw.githubusercontent.com/';
const revision = 'b1327ba57ea030b1c3a799bafa987d7dbea0043d';
export const portraitRoot = raw + 'PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';

// Measured dimensions are used for ordering only. The renderer checks the actual response.
export function previewOptions(id: number) {
  const [width, height] = sizes[id - 1];
  const options = [
    {
      source: 'HybridShivam',
      size: [width, height],
      url:
        raw + 'HybridShivam/Pokemon/master/assets/imagesHQ/' + String(id).padStart(4, '0') + '.png',
    },
    { source: 'PokéAPI', size: [475, 475], url: portraitRoot + id + '.png' },
  ];
  if (larger[id])
    options.push({
      source: 'cristobalmitchell',
      size: larger[id],
      url:
        raw +
        'cristobalmitchell/pokedex/' +
        revision +
        '/images/large_images/' +
        String(id).padStart(3, '0') +
        '.png',
    });
  return options.sort((a, b) => Math.min(...b.size) - Math.min(...a.size));
}

// The gallery presents measured previews. Missing or smaller originals stay out.
const featured = [6, 25, 384, 1008, 131, 150, 911, 196, 448, 3, 1006, 197];
export function galleryIndex<T extends { id: number; types: string[] }>(
  items: T[],
  type = '',
  minimum = 1280,
  sort = 'featured',
) {
  const rank = (id: number) =>
    featured.includes(id) ? featured.indexOf(id) : id + featured.length;
  return items
    .filter((s) => !type || s.types.includes(type))
    .map((s) => ({ s, edge: Math.min(...previewOptions(s.id)[0].size) }))
    .filter((item) => item.edge >= Math.max(1280, minimum))
    .sort((a, b) =>
      sort === 'largest'
        ? b.edge - a.edge || a.s.id - b.s.id
        : sort === 'national'
          ? a.s.id - b.s.id
          : rank(a.s.id) - rank(b.s.id),
    );
}
