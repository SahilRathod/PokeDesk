# PokeDesk

A National Pokédex built with the Next.js App Router, React and TypeScript. Browse 1,025 species, follow evolutions, check moves across eight games, compare Pokémon and plan a team.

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
| [My team](http://localhost:3000/team) | Pick six members and choose attacks to check offensive and defensive coverage. |
| [Favorites](http://localhost:3000/me/favorites) | Search saved Pokémon and import or export a JSON backup. |
| [Type chart](http://localhost:3000/guide) | Try Rock against Fire and Flying. Change the defense, then share the resulting URL. |
| [Forms](http://localhost:3000/guide/forms/charizard-mega-x) | Compare Mega Charizard X with Charizard and follow its ability and Mega Stone. |
| [Moves](http://localhost:3000/guide/moves/flamethrower?game=sword) | Switch games, check the machine and open a learner’s profile. |
| [Abilities](http://localhost:3000/guide/abilities/blaze) | Find species with a particular regular or hidden ability. |
| [Items](http://localhost:3000/guide/items/thunder-stone) | Follow an evolution item, compare machines across games or filter recorded holders. |
| [Regions](http://localhost:3000/guide/regions) | Open a region, choose a game and check its available data. |
| [Encounters](http://localhost:3000/guide/encounters?species=pikachu&game=red) | Find places, methods and recorded level spans in a specific version. |
| [Collection](http://localhost:3000/guide/collection) | Mark species as caught and filter the missing entries by generation. |

The browser stores catches, attack choices, favorites, team members and recent visits on the current origin. The app reads the previous guide’s favorites on first use on that origin and keeps the old list intact. From another origin, import an array of National numbers or a file like `{"favorites":[6,25]}`. Imports merge with saved IDs. Only favorites are included in the JSON backup. Clearing site data removes local progress.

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

### Field guide

The [pinned PokéAPI snapshot](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv) covers 155 alternate forms, 796 moves, 315 main-series abilities, 1,245 items, 11 regions and 53 game or expansion entries. The [Mega Stone index](https://www.serebii.net/legendsz-a/megastones.shtml) was used to check stone links. Some form abilities and move effects remain unknown.

| Games sharing learning records | Species | Learning methods |
| --- | ---: | ---: |
| Scarlet and Violet | 733 | 45,262 |
| Sword and Shield | 664 | 38,684 |
| Brilliant Diamond and Shining Pearl | 493 | 24,927 |
| Ultra Sun and Ultra Moon | 807 | 51,436 |

All 1,025 species appear in at least one pair. The selected game controls learning methods and machines. Stats and effect summaries use the imported reference data and may differ in older titles. Comparison and team attack choices use Scarlet and Violet. Coverage uses type multipliers only. It ignores move-specific exceptions, abilities, held items and team legality.

The encounter explorer aggregates 45,798 records for default varieties across 41 game entries. A level span combines slots by game, species, subarea and method. An asterisk indicates conditional slots. The guide does not calculate exact odds or resolve each time, weather or event condition. Missing data cannot establish that a Pokémon is unavailable.

### Verify or refresh the snapshots

Use Python 3.10+ with a local checkout of the pinned CSV directory. The field guide verifier reads the SHA-256 manifest, compares generated files and reports count changes. Running without flags leaves the repository unchanged.

```sh
python3 src/domain/import_guide.py /path/to/pokeapi/data/v2/csv
npm test
```

For a source upgrade, review the new revision and update `SOURCE` in the importer. Run with `--repin` to preview the differences, then add `--write` to accept them. Rebuild the evolution and Scarlet/Violet team snapshots using `python3 src/domain/build_data.py /path/to/pokeapi/data/v2/csv`. Review the changed files, run the checks and commit the data and importer together. To roll back a committed data refresh, use `git revert <refresh-commit>` and repeat the checks. The original National index and type chart remain separate snapshots.

## Artwork and motion

The [artwork route](src/app/art/%5Bid%5D/route.ts) accepts known National IDs and fetches preview stills from [HybridShivam/Pokemon](https://github.com/HybridShivam/Pokemon) and [PokéAPI sprites](https://github.com/PokeAPI/sprites). Posters are sized for two source pixels per CSS pixel, up to 640 CSS pixels. Smaller sources render at a smaller size. If both sources fail, text and data remain available. Alternate forms use the corresponding 475 × 475 artwork in portraits no larger than 186 CSS pixels. Third-party images are outside this repository.

For reviewed local media, put an authorized `poster.png` and optional `idle.gif` in `public/media/NNNN/` before building. Use a zero-padded ID, such as `0006`. That directory is ignored by Git. Files placed there will be publicly served by the app. Keep private originals elsewhere.

- The PNG must be at least 1,280 × 1,280. The player also requires a GIF with multiple frames at least that size.
- Playback starts on request. Stop returns to the still. Without a qualifying pair the control is hidden.
- The included 1,920 × 1,080 paper-fleck loop is a separate background effect. Pause it from the poster. Reduced motion and supported data-saving preferences disable automatic playback.

See the [roadmap](docs/roadmap.md) for release checks. The self-hosted subsets of Anton, Archivo and Mochiy Pop One include license notices in [public/fonts](public/fonts).

PokeDesk is an independent fan project. Pokémon and related marks belong to their respective owners.
