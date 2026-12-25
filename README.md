# PokeDesk

A National Pokédex built with the Next.js App Router, React and TypeScript. Browse 1,025 species, follow evolutions, check moves across eight games, compare Pokémon and plan a team.

## Run locally

Use Node.js 24 and npm. The data snapshot and fonts are local. Preview artwork requires network access from the Next.js server. Browsing and device-only progress need no credentials. Optional trainer accounts use a local SQLite file on the server.

```sh
npm ci
npm run dev
```

Open [PokeDesk](http://localhost:3000). Choose one of the six portraits to see its landscape, base stats and team controls. **View profile** opens the full entry. Under **Browse by generation**, pick a region to see its starter trio, your catch count and the matching Pokédex entries.

Press **/** and enter a name in English or Japanese, or a National number such as #0006. On a phone, swipe across the poster to change Pokémon or use the search icon. On a keyboard, use the left and right arrows. Open the artwork with the expand button. Use the moon or sun in the header to switch the reading theme. The choice stays in this browser. The poster keeps its type colors.

| Try it locally | What to look for |
| --- | --- |
| [Evolution explorer](http://localhost:3000/explore?species=sylveon) | Switch branches, check methods, then compare a path. |
| [Advanced filters](http://localhost:3000/pokedex?type=Fire&also=Flying&ability=Solar+Power&sort=speed) | Find dual types with a hidden ability and sort by speed. |
| [For you](http://localhost:3000/explore?view=picks) | Find uncaught evolutions, defensive partners and matches to saved Pokémon. |
| [Trainer card](http://localhost:3000/me) | Choose a partner, open a region’s collection and review your team. |
| [Art gallery](http://localhost:3000/gallery) | Search 555 illustrations by name, number, generation, type or size. Open one to browse the full selection. |
| [Largest prints](http://localhost:3000/gallery?size=3000&sort=largest) | Compare a fitted illustration with the 3,535 × 3,535 Skeledirge original. |
| [Pokédex](http://localhost:3000/pokedex?type=Flying&gen=1) | Combine type, generation and name filters. Bookmark a result page. |
| [Charizard](http://localhost:3000/pokemon/charizard) | Scroll from the poster to measurements, abilities, six base stats, defenses and evolution conditions. |
| [Color comparison](http://localhost:3000/pokemon/charizard#colors) | Choose Split view and move the divider using touch, the mouse or the arrow keys. |
| [Evolution methods](http://localhost:3000/pokemon/gengar#evolutions) | Switch between Haunter and Gengar, then compare trading with using a Linking Cord. |
| [Form moves](http://localhost:3000/pokemon/charizard/moves?form=charizard-mega-x&game=ultra-sun) | Review abilities, methods and machines for Mega Charizard X. |
| [Thunderstorms](http://localhost:3000/guide/encounters?species=pikachu&game=sword&filter=250) | Expand a record to see level ranges and conditions together. |
| [Flamethrower](http://localhost:3000/pokemon/charizard/moves?game=violet&q=flamethrower) | Check the level 30 and TM125 entries. Each learning method has its own row. |
| [Discover](http://localhost:3000/discover?type=Fire&gen=1&metric=speed&evolved=yes) | Find the fastest fully evolved Fire types in the first generation. |
| [Similar to Charizard](http://localhost:3000/discover?like=charizard) | Find a close match from another family, then compare them. |
| [Compare](http://localhost:3000/compare?ids=6,9) | Overlay up to four stat profiles, toggle chart lines, compare 18 defenses or copy a link. |
| [Shared moves](http://localhost:3000/compare?ids=6,9&view=moves&game=sword) | Search for Protect and compare how each Pokémon learns it. Switch games to check the machine number. |
| [My team](http://localhost:3000/team) | Set a lead, preview replacements and add suggested attacks to cover gaps. |
| [Favorites](http://localhost:3000/me/favorites) | Search saved Pokémon and import or export a JSON backup. |
| [Type chart](http://localhost:3000/guide) | Try Rock against Fire and Flying. Change the defense, then share the resulting URL. |
| [Forms](http://localhost:3000/guide/forms/charizard-mega-x) | Compare Mega Charizard X with Charizard and follow its ability and Mega Stone. |
| [Moves](http://localhost:3000/guide/moves/flamethrower?game=sword) | Switch games, check the machine and open a learner’s profile. |
| [Abilities](http://localhost:3000/guide/abilities/blaze) | Find species with a particular regular or hidden ability. |
| [Items](http://localhost:3000/guide/items/thunder-stone) | Follow an evolution item, compare machines across games or filter recorded holders. |
| [Regions](http://localhost:3000/guide/regions) | Open a region, choose a game and check its available data. |
| [Encounters](http://localhost:3000/guide/encounters?species=pikachu&game=red) | Find places, methods and recorded level spans in a specific version. |
| [Collection](http://localhost:3000/guide/collection) | See each generation’s starters, track catches and restore a backup. |

## Explorer and offline access

**Explorer** uses the same 1,025 entries and filter rules as the Pokédex. In **Search**, mix up to two types, single or dual typing, generation, evolution stage, ability, incoming attack type, inclusive stat bounds and ordering. A resistance includes immunity and ignores ability effects. Stage refers to the default species family. The index accepts Japanese names, gender symbols and padded National numbers. Each filtered URL preserves the selected options.

**Evolution** traces the selected species from its base, including both branches of Wurmple and all eight Eevee evolutions. A method's game label indicates its introduction. Availability may differ across versions and forms. **For you** uses this browser's catches, favorites, team and recent profiles. It suggests direct evolutions, defensive partners and close stat matches from other families. It skips known entries, gives a reason for each pick and fills spare places with spotlight picks. Ranking needs no account or network request.

In a production build on HTTPS or localhost, open **Explorer → Offline access → Save offline**. After confirmation, bookmark `/explore`. The service worker saves a static copy of the explorer, its same-origin scripts, styles and three fonts. It keeps up to 32 recent illustrations of at most 600,000 bytes each. It never caches account responses, personal pages, server component requests or writes. The full app redirects offline document requests for the home page, Pokédex and individual profiles to the saved explorer. Full profiles, cloud sync and uncached images need a connection.

Use **Refresh copy** after a deployment. **Remove copy** clears the explorer caches and unregisters its worker while keeping progress. Browser storage limits and eviction still apply. Export a backup before clearing site data.

## Explore and plan

**Discover** ranks all 1,025 default varieties by one base stat or the sum of all six. Filter by generation, type and whether the species has a later evolution in this snapshot. On a profile, select **Find Pokémon like** to look beyond that evolution family. We add up the absolute differences in all six stats, subtract 40 points per shared type and put the smallest result first. Ties use National number.

**Compare** supports all eight games below. The URL stores the Pokémon, game and tab. The base stats and defensive matchups use current default varieties. Ability slots and shared moves use the selected game pair. The shared list requires a recorded method for every selected Pokémon. A missing learnset is reported separately. Open a move for its full entry.

**My team** suggests up to three different type combinations. It prioritizes partners that resist attacks nobody on the remaining team resists, and shows shared weaknesses. With six members, use the selector to preview a replacement. Removing a member keeps its saved attacks. Attack suggestions add new super-effective coverage against single types and stop when a member has four moves. These are type-based suggestions across species. Check availability and game rules separately.

## Trainer accounts and cloud sync

Open the profile icon or **Trainer card** in the mobile menu. A pinned partner stays on the current device. Without a pin, the card features your lead, first favorite or Pikachu. Each regional meter links to that generation in Collection.

You can keep using PokeDesk locally. To use cloud sync on an enabled server, select **Create passkey**. Keep that passkey accessible on your other devices. There is no email or password recovery. Export a backup before changing devices or clearing browser data.

1. After registration, choose **Save to cloud**. Review the totals and roster before confirming. Signing in alone does not send local progress to the account.
2. On another device, choose **Sign in** with the same passkey. **Use cloud copy** replaces local progress. **Use this device** replaces the saved copy. **Merge both** combines catches and favorites, preserves local move plans and fills open team slots from the cloud roster.
3. Sync again after edits. **Refresh** reads the latest cloud copy. If another device has saved first, PokeDesk stops the stale write and loads the latest totals for review. Disconnect a linked backup file before cloud sync.
4. **Sign out** leaves the local copy on the device. **Delete account** requires the same passkey and deletes the server record and active sessions. Remove any remaining passkey entry from the device’s password manager separately.

The cloud record includes the same four progress fields as the export. The server also stores the randomly generated account identifier, public passkey information, save revision, timestamps and session records. Sessions expire after seven days. Browser theme, history, partner and artwork stay outside cloud progress. See [hosting and storage](#account-hosting) before enabling accounts on a shared server.

## Move progress between devices

From **Collection** or **My team**, open **Backup & restore**. Download a JSON file with catches, favorites, team order and planned attacks, including saved moves for former team members. The file excludes recent views, motion settings and artwork. Progress stays in the current browser until you export, connect a file or explicitly sync to your account. Clearing site data removes local progress.

Choose **Restore file** to review all four totals and the resulting team before confirming. **Merge** keeps local move choices, combines collections and fills open team slots in file order. **Replace** adopts the file exactly, including empty lists. Import checks IDs, team size, possible damaging moves in Scarlet and Violet and the 512 KiB size limit.

The older Favorites importer still accepts a list of National numbers or an object such as `{"favorites":[6,25]}`. Favorites imports merge IDs. The first progress edit copies the previous same-origin lists and move plans into a single versioned browser record. Older records are left in place.

### Optional file sync

Where the browser offers writable file handles, download a backup into a folder your device already syncs. Select **Connect file**, review the result, and grant permission to update that one file. The tab writes subsequent changes. It checks for other edits before a write, on window focus and every 30 seconds while visible. If syncing pauses, disconnect and open the updated file to review changes. Wait for **File connected** after the last edit and let the folder finish syncing before switching devices. Reloading or closing the tab ends the connection.

Use one writer at a time. Your folder provider handles cloud transfer and conflict resolution. PokeDesk has no hosted account service. Use manual download and restore where file connections are unavailable.

## Run checks and build

```sh
npm run verify
npm start
```

The verification command runs tests, TypeScript, the media inventory and the production build. Tests cover progress restoration, file conflicts, data integrity, evolution families, type multipliers, selection limits, multiple move methods, missing data and local media validation. The build pre-renders six pilot profiles. Other valid species resolve on demand.

## Data scope

The snapshots in [src/domain](src/domain) use [PokéAPI CSV data](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). Profiles describe default varieties. The 484 evolution links show a representative method. The route selector below them lists 702 records with requirements and alternatives. Each game label identifies the reference for that row. The same conditions can apply to other games. Defensive multipliers exclude abilities, held items and battle effects.

### Field guide

The [pinned PokéAPI snapshot](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv) covers 155 alternate forms, 813 moves, 315 main-series abilities, 1,245 items, 11 regions and 53 game or expansion entries. The [Mega Stone index](https://www.serebii.net/legendsz-a/megastones.shtml) was used to check stone links. Some form abilities and move effects remain unknown.

| Games sharing learning records | Species | Learning methods |
| --- | ---: | ---: |
| Scarlet and Violet | 733 | 45,262 |
| Sword and Shield | 664 | 38,684 |
| Brilliant Diamond and Shining Pearl | 493 | 24,927 |
| Ultra Sun and Ultra Moon | 807 | 51,436 |

All 1,025 species appear in at least one pair. A further 10,011 methods are linked to 106 alternate forms. The other 49 have no separate records in these game pairs. Missing form lists stay empty. The selected game controls learning methods, machines and the recorded history of power, PP and accuracy. Ability slots are reconstructed by generation for entries with learning records. Move effects and form stats are from the current snapshot. Saved team attack choices use Scarlet and Violet. Coverage uses type multipliers only. It ignores move-specific exceptions, abilities, held items and team legality.

The encounter explorer aggregates 45,798 records for default varieties across 41 game entries. A level span combines slots by game, species, subarea and method. Expand any of 20,356 conditional records to see the underlying combinations. Time, season and weather filters require an explicit match. Level spans narrow to the matching slots. Exact odds are not calculated. Missing data cannot establish that a Pokémon is unavailable.

### Verify or refresh the snapshots

Use Python 3.10+ with a local checkout of the pinned CSV directory. The field guide verifier reads the SHA-256 manifest, compares generated files and reports count changes. Running without flags leaves the repository unchanged.

```sh
python3 src/domain/import_guide.py /path/to/pokeapi/data/v2/csv
npm test
```

For a source upgrade, review the new revision and update `SOURCE` in the importer. Run with `--repin` to preview the differences, then add `--write` to accept them. Rebuild the compact slug index, evolution and Scarlet/Violet team snapshots using `python3 src/domain/build_data.py /path/to/pokeapi/data/v2/csv`. Review the changed files, run the checks and commit the data and importer together. To roll back a committed data refresh, use `git revert <refresh-commit>` and repeat the checks. The original National index and type chart remain separate snapshots.

## Artwork and motion

Search the [gallery](http://localhost:3000/gallery) by number or name in English or Japanese. Narrow it by generation, type and minimum size. Open a print and swipe or use the arrows to step through all matches, including those on other pages. Use the heart to save a favorite or open its profile. **Actual size** switches from swiping between images to panning around one. **Fit** returns to browsing. The light or dark background stays selected as you change prints.

The Next.js gallery uses 640-pixel thumbnails to keep full PNGs off the initial page. Selecting a print requests the original. The gallery excludes sources below 1,280 pixels on either axis. The profile viewer can now open 79 originals above the previous 1,280-pixel cap, including 46 at 2,048 or above. If an original fails, the profile viewer labels its smaller preview. The viewer reports loaded dimensions. The inline poster remains capped to conserve bandwidth.

The [artwork route](src/app/art/%5Bid%5D/route.ts) accepts known National IDs and fetches preview stills from [HybridShivam/Pokemon](https://github.com/HybridShivam/Pokemon), [WikiDex](https://www.wikidex.net/) and [PokéAPI sprites](https://github.com/PokeAPI/sprites). Posters are sized for two source pixels per CSS pixel, up to 640 CSS pixels. Smaller sources render at a smaller size. If the upstream sources fail, text and data remain available. Alternate forms use the corresponding 475 × 475 artwork in portraits no larger than 186 CSS pixels. Third-party images are outside this repository.

The server orders previews by measured dimensions. It considers 126 larger alternatives from the [cristobalmitchell artwork index](https://github.com/cristobalmitchell/pokedex/tree/b1327ba57ea030b1c3a799bafa987d7dbea0043d/images/large_images) and 12 larger PokéAPI portraits. [Source and usage notes](https://github.com/cristobalmitchell/pokedex/blob/b1327ba57ea030b1c3a799bafa987d7dbea0043d/DATA_LICENSE.md) describe third-party ownership and noncommercial research use. The project ships source references and size measurements only. The review for public use remains open. The image route shares in-flight requests, caches successful responses for one hour within a 32 MiB per-worker limit and leaves failures uncached.

The color study uses 475 × 475 regular and custom shiny portraits. Shiny artwork is credited to @DevMike123, @JoseBaGra and Pokétwo via [PokéAPI sprites](https://github.com/PokeAPI/sprites). A missing shiny is labeled unavailable. Animated type details are original decorative scenery. The Pokémon illustrations stay still unless a local animation is provided.

For reviewed local media, put an authorized `poster.png` and optional `idle.gif` in `public/media/NNNN/` before building. Use a zero-padded ID, such as `0006`. That directory is ignored by Git. Files placed there will be publicly served by the app. Keep private originals elsewhere.

- The PNG must be at least 1,280 × 1,280. The player also requires a GIF with multiple frames at least that size.
- Playback starts on request. The poster remains visible while a GIF loads. Stopping, hiding the tab or scrolling away stops playback. A failed GIF can be retried.
- The original 1,440 × 1,440 halo and 1,920 × 1,080 paper flecks are independent background loops. The pause control remembers your choice. Reduced motion and supported data-saving preferences disable automatic playback.
- **View artwork** shows a fit or actual-pixel view with light and dark backgrounds. Its source link opens the corresponding original GIF on GitHub when indexed. Small sprites are never stretched into posters.

### Artwork inventory and release checks

The [dimension snapshot](src/domain/media-sizes.json) contains one row per National number in order. The first pair is the width and height of the [HQ PNG](https://github.com/HybridShivam/Pokemon/tree/master/assets/imagesHQ). The optional second pair is the logical canvas of the [front GIF](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/other/showdown). The December 2026 review used PNG and GIF headers with the previously sampled files. Of the original 1,025 stills, 524 meet the 1,280-pixel target on both axes. The first [alternative measurements](src/domain/alternate-sizes.json) brought that total to 526.

The [WikiDex index](src/domain/wikidex.json) adds 225 larger PNGs checked by decoding their pixels and verifying width, height and transparency. Of these, 29 bring additional species into the gallery. The other 196 improve smaller portraits. The gallery now includes **555 of 1,025** species, including five of the six pilot entries. Gengar measures 910 × 840. For rectangular prints the size filter uses the shorter side, and the caption shows both dimensions.

Of 1,011 front GIFs, zero meet the size requirement. Fourteen species have no matching GIF in that index. The snapshot measures pixels only. It cannot establish native quality, animation content or permission. Upstream files may change.

```sh
npm run media:check
node media-check.mjs report --details
node media-check.mjs pilot
node media-check.mjs all
```

The report compares the best measured previews with local media. Pilot mode exits nonzero until the six pilot pairs pass. The full media check requires all 1,025 local pairs with matching private approval records. For recorded pairs the checks also decode the poster and each GIF frame, require a positive delay and at least two distinct frames, and verify file hashes. They cannot authenticate a reviewer or approve a license.

Keep review files under `private/reviews/NNNN.json`, separate from public assets. Each JSON record contains numeric `speciesId` and `varietyId` matching the National ID, `reviewedBy`, `reviewedOn`, `visualApproved` and two objects named `poster` and `idle`. Both objects need a `source`, a private `permissionReference`, `approvedForWeb` and the lowercase `sha256` for the exact served file. Use YYYY-MM-DD for the review date. Set the approval booleans only after review. The checker flags stray files or links inside `public/media`.

### Import a reviewed batch

Put only complete pairs under `private/submissions/NNNN/`. Use the same four-digit ID for its review record. For example, the folder for Charizard is `private/submissions/0006/` and the record is `private/reviews/0006.json`. The importer reads local files only.

```sh
npm run media:import
npm run media:check
```

Run one importer at a time before building. Keep the private queue and public directory on the same filesystem. Every pair is checked in private before the command moves any complete directories into `public/media/`. It skips identical approved pairs, preserves the queue and refuses conflicting destinations, links and extra files. Verify that each source is genuinely high resolution and matches the species and variety. A large canvas alone cannot establish quality.

### Private cloud preview

The [Worker adapter](cloud/prepare.mjs) builds a separate preview from the same routes. It replaces local SQLite with a D1 binding and uses the Workers Fetch API for artwork. The default Next.js build still uses Node and Sharp. The adapter never copies local media, account data or private approvals into the Worker. To enable playback for a reviewed pair, place both cleared files in the dedicated Worker checkout under `public/media/NNNN/` before running the adapter. Preparation checks the files against the original project’s private review records and rejects unexpected entries. Only verified IDs go into the playback list. With no pairs installed, the Worker uses stills. Use separate test trainers on each host. The staging URL has its own browser storage and passkeys.

1. Start with a fresh Vinext Worker checkout configured with the App Router, `@/*` mapped to its root, Node compatibility, a `DB` D1 binding and Drizzle migrations under `drizzle/`. This adapter was tested with Vinext 1.0.0-beta.5, Wrangler 4.92.0, Drizzle ORM 0.45.2 and Node 24. Run `npm ci` in the original PokeDesk project first.
2. Inside the dedicated checkout, install `@simplewebauthn/server@14.2.1` and `@simplewebauthn/browser@14.2.0`. Use an empty app directory. The adapter overwrites matching app, domain, schema and configuration files. Optional private WebP previews in `public/prints/` use unpadded IDs such as `6-small.webp`, `6.webp` and `911-full.webp`. Keep preview artwork out of public source control.
3. Set `POKEDESK_SYNC_ORIGIN` to the exact HTTPS staging origin before preparation and verification. Leave it unset to disable sign-in. Keep the indexing origin unset on staging.

```sh
node /path/to/PokeDesk/cloud/prepare.mjs
npx drizzle-kit generate
npx tsc --noEmit
npm run build
node verify-cloud.mjs
```

The verifier uses disposable D1 storage and the generated SQL. With the sync origin set it also exercises the compiled Worker pages and passkey options. Apply the reviewed migrations to the private staging database through the host's deployment process. Confirm private access, passkey enrollment and recovery on actual devices before a public rollout. A working preview does not clear the public media checks.


### Node deployment

By default, builds request no indexing, disallow crawling in `/robots.txt` and leave `/sitemap.xml` empty. Keep private staging behind access controls. To test a self-contained server with Node.js 24, run the following after installing dependencies.

```sh
npm run check:standalone
node .next/standalone/server.js
```

The standalone check builds the package, starts a temporary copy with a disposable database, checks public and private routes, static files, origin handling and passkey options, then closes it. The bundle includes public files, static chunks and runtime dependencies. Copy the complete `.next/standalone` directory, including its nested `.next` folder, to a compatible host. Start `server.js` from that directory. Set `PORT` and `HOSTNAME` as needed. The image optimizer needs a writable cache. Remote previews need outbound access to raw.githubusercontent.com.

For production, set **POKEDESK_ORIGIN** to the site's HTTPS origin without a path. Use `export POKEDESK_ORIGIN=https://your-domain.example` in a POSIX shell or `$env:POKEDESK_ORIGIN = "https://your-domain.example"` in PowerShell, replacing the example with the actual domain. The build embeds this public value. Rebuild after a domain change. The sitemap currently lists 4,656 public URLs. Trainer card, Favorites, My team and Collection stay excluded and request no indexing.

1. Run `npm ci` with the lockfile. Supply all reviewed media and keep private reviews out of the public directory.
2. Run `npm run release:check`. This checks the origin, tests, types, build, every local media pair with its review record and the standalone server. A failed check blocks release. The command does not publish the site.
3. Run the checked standalone bundle from the same release. Keep private review files out of the runtime image.
4. Test profile images, filters, private pages, canonical URLs, robots and the sitemap on private staging. Serve the approved build behind HTTPS.

### Account hosting

Use one long-running Node.js 24 server on a persistent filesystem. Keep the deployment hostname stable so the passkey remains usable. Development defaults to `http://localhost:3000`. In production, an unset or empty sync origin disables accounts. Enable them explicitly with the runtime variables below.

| Variable | Purpose |
| --- | --- |
| `POKEDESK_SYNC_ORIGIN` | Exact browser HTTPS origin for passkeys and sync requests. Use HTTP only for localhost development and isolated checks. |
| `POKEDESK_DATA_DIR` | Private, writable directory for `trainers.sqlite` and its journal files. Defaults to `private/sync` relative to the server working directory. Use a persistent path outside the build for deployment. |

Keep SQLite and its backups private. Limit filesystem access to the app operator and service account. Take consistent SQLite backups and test a restore on a private copy. A disposable or multi-instance server needs a shared transactional store before enabling accounts. Use a reverse proxy with TLS, request limits and rate limits on `/api/trainer`. Never cache sync responses. Monitor `GET /health` for status 200. When sync is enabled it also checks that SQLite can begin a write transaction.

### Optional Docker Compose deployment

Build on Linux with Node.js 24 and the same architecture and glibc environment as the runtime container. Use the tested standalone output as the build context. For a private preview, run `npm run check:standalone`. For a public release, pass the full release check first. Then run from the repository root.

```sh
docker compose config
docker compose up --build -d
docker compose ps
```

Compose binds to loopback port 3000 and stores the account database in the `trainer-data` volume. Put the reverse proxy in front of the loopback listener. Pass the sync origin at runtime, keep the volume across upgrades and avoid deleting it when rolling back. The container only receives the standalone package. Do not add environment files, account databases or permission records to that directory.

See the [roadmap](docs/roadmap.md) for release checks. The self-hosted subsets of Anton, Archivo and Mochiy Pop One include license notices in [public/fonts](public/fonts).

PokeDesk is an independent fan project. Pokémon and related marks belong to their respective owners.
