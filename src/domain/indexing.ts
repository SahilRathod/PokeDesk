import { slugs } from './ids.ts';
import guide from './guide.json' with { type: 'json' };
export function publicPaths() {
  const directories = {
    forms: guide.forms,
    abilities: guide.abilities,
    moves: guide.moves,
    items: guide.items,
    games: guide.games,
    regions: guide.regions.map((name) => ({ slug: name.toLowerCase() })),
  };
  return [
    '/',
    '/pokedex',
    '/discover',
    '/explore',
    '/gallery',
    '/compare',
    '/guide',
    '/guide/encounters',
    ...slugs.flatMap((slug) => ['/pokemon/' + slug, '/pokemon/' + slug + '/moves']),
    ...Object.entries(directories).flatMap(([name, records]) => [
      '/guide/' + name,
      ...records.map((r) => '/guide/' + name + '/' + r.slug),
    ]),
  ];
}
