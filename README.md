# PokeDesk

A National Pokédex built with the Next.js App Router, React and TypeScript. Browse 1,025 species, follow evolutions, look up moves for Scarlet and Violet, compare Pokémon and plan a team.

## Run locally

Use Node.js 24 and npm. The data snapshot and fonts are local. Preview artwork requires network access from the Next.js server. No database or key is required.

```sh
npm ci
npm run dev
```

Open [PokeDesk](http://localhost:3000). Press **/** and enter a name in English or Japanese, or a National number such as #0006. On a phone, use the search icon.

| Try it locally | What to look for |
| --- | --- |
| [Pokédex](http://localhost:3000/pokedex?type=Flying&gen=1) | Combine type, generation and name filters. Bookmark a result page. |
| [Charizard](http://localhost:3000/pokemon/charizard) | Scroll from the poster to measurements, abilities, six base stats, defenses and evolution conditions. |
| [Flamethrower](http://localhost:3000/pokemon/charizard/moves?game=violet&q=flamethrower) | Check the level 30 and TM125 entries. Each learning method has its own row. |
| [Compare](http://localhost:3000/compare?ids=6,9) | Compare up to four species. Share the URL or save the selections to favorites. |
| [My team](http://localhost:3000/team) | Pick up to six distinct members. Check shared weaknesses, resistances and immunities. |
| [Favorites](http://localhost:3000/me/favorites) | Search saved Pokémon and import or export a JSON backup. |

The browser stores favorites, team members and recent visits on the current origin. The app reads the previous guide’s favorites on first use on that origin and keeps the old list intact. From another origin, import an array of National numbers or a file like `{"favorites":[6,25]}`. Imports merge with saved IDs. Team and history stay on the device.

## Run checks and build

```sh
npm test
npm run typecheck
npm run build
npm start
```

Tests cover data integrity, evolution families, type multipliers, selection limits, multiple move methods, missing data and local media validation. The build pre-renders six pilot profiles. Other valid species resolve on demand.

## Data scope

The snapshots in [src/domain](src/domain) use [PokéAPI CSV data](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). Profiles describe default varieties. Each of the 484 evolution links shows one representative method. Rules can vary by form and game. Defensive multipliers exclude abilities, held items and battle effects.

Scarlet and Violet share version group 25. This snapshot includes 45,262 learning records across 733 species and 658 moves. The other 292 profiles indicate missing coverage. A missing list cannot establish whether a Pokémon can learn a move.

To rebuild the two derived snapshots, point Python 3.10+ at a local copy of the source CSV directory. Review the changes before updating expected counts in tests.

```sh
python3 src/domain/build_data.py /path/to/pokeapi/data/v2/csv
npm test
```

## Artwork and motion

The [artwork route](src/app/art/%5Bid%5D/route.ts) accepts known National IDs and fetches preview stills from [HybridShivam/Pokemon](https://github.com/HybridShivam/Pokemon) and [PokéAPI sprites](https://github.com/PokeAPI/sprites). Posters are sized for two source pixels per CSS pixel, up to 640 CSS pixels. Smaller sources render at a smaller size. If both sources fail, text and data remain available. Third-party images are outside this repository.

For reviewed local media, put an authorized `poster.png` and optional `idle.gif` in `public/media/NNNN/` before building. Use a zero-padded ID, such as `0006`. That directory is ignored by Git. Files placed there will be publicly served by the app. Keep private originals elsewhere.

- The PNG must be at least 1,280 × 1,280. The player also requires a GIF with multiple frames at least that size.
- Playback starts on request. Stop returns to the still. Without a qualifying pair the control is hidden.
- The included 1,920 × 1,080 paper-fleck loop is a separate background effect. Pause it from the poster. Reduced motion and supported data-saving preferences disable automatic playback.

See the [roadmap](docs/roadmap.md) for release checks. The self-hosted subsets of Anton, Archivo and Mochiy Pop One include license notices in [public/fonts](public/fonts).

PokeDesk is an independent fan project. Pokémon and related marks belong to their respective owners.
