# PokeDesk roadmap

See the [Adventure roadmap](adventure-roadmap.md) for proposed Phases 11–15, including trainer accounts, cross-device saves and Beacon Trail.

## Phase 1 · Foundation

- [x] Set up the Next.js App Router, TypeScript and a locked dependency tree.
- [x] Verify National IDs, names, base stats, type multipliers and family references.
- [x] Pre-render the six pilot profiles and resolve other valid slugs on demand.

## Phase 2 · From search to a saved team

- [x] Restore the illustrated poster design with type-specific palettes, Japanese titles, keyboard search and previous/next navigation.
- [x] Restore legacy species hash links and migrate same-origin favorites. Support JSON backups.
- [x] Show evolution branches, one method per link and incoming type multipliers.
- [x] Import Scarlet and Violet moves, preserve multiple methods and flag missing data.
- [x] Compare up to four species by stats, abilities, defenses and shared moves.
- [x] Save up to six team members on the device and assess defensive coverage.
- [x] Add optional HD GIF playback, size checks and a separate pausable background.
- [ ] Complete the pilot media review before a public website launch.

### Acceptance walkthrough

Open search with **/**, select Charizard and add it to the team. Choose Violet on its Moves page and search for Flamethrower. Confirm that level 30 and TM125 appear separately. Add Blastoise in Compare, save both favorites and export them. Reload, remove a favorite and import the backup. Check that both are present without duplicates. Repeat on a phone. With reduced motion enabled, the background should stay still until requested.

### Pilot media review

The full 640 CSS-pixel poster needs a native still and an authorized animated GIF with frames at least 1,280 × 1,280. The initial remote preview checks below measure pixels only. Repeat them against the actual release assets. Keep source permissions, originals and review records outside the public tree.

| Species | Preview size in pixels | Still size | Reviewed GIF |
| --- | --- | --- | --- |
| Charizard | 1,280 × 1,280 | Meets target | Pending |
| Pikachu | 1,194 × 1,194 | Larger original needed | Pending |
| Gengar | 615 × 615 | Larger original needed | Pending |
| Rayquaza | 1,280 × 1,280 | Meets target | Pending |
| Iron Valiant | 3,111 × 3,111 | Meets target | Pending |
| Pecharunt | 2,731 × 2,731 | Meets target | Pending |

Verify rights, species and form, transparency, framing, loop quality, mobile transfer cost and stop controls for each pair. A size check alone cannot establish approval. Repeat across the catalog before claiming full media coverage.

## Phase 3 · Forms, versions and discovery

- [x] Pin the field guide source revision and input digests. Document comparisons and rollback in the [README](../README.md).
- [x] Add an interactive 18-type chart, dual-type calculator and shareable matchup URLs.
- [x] Connect 796 moves, 315 abilities and 1,245 items to their available species and game records.
- [x] Show 97 Mega and 58 regional form records, including form artwork, stat changes, abilities and applicable Mega Stones.
- [x] Offer move lists for eight games. Preserve missing coverage for each game pair.
- [x] Link game and region indexes to 45,798 encounter summaries across 41 game entries.
- [x] Track catches by generation and add a four-move offensive planner for each team member.
- [ ] Expand form-specific requirements and resolve individual encounter conditions.
- [ ] Offer optional cross-device sync after account and storage choices are settled.

### Acceptance walkthrough

1. Open Field guide and try Rock against Fire and Flying. Confirm that switching to Ground gives immunity, then remove Flying and check the new result.
2. Find Mega Charizard X under Forms. Follow its stone back to the form and its ability to other users.
3. Check Charizard’s Flamethrower in Violet and Sword. Confirm TM125 and TR02 lead to their respective machine entries.
4. Open Pikachu’s encounter page, select Red and find Viridian Forest. Check that Scarlet shows an explicit missing-data message.
5. Mark a Pokémon as caught, add it to the team and select a damaging move. Reload to verify local progress.

## Phase 4 · Artwork, motion and progress

- [x] Measure all 1,025 preview stills and 1,011 indexed front GIFs. Keep small GIFs linked at their source.
- [x] Add an artwork viewer with light and dark backgrounds, actual-pixel inspection, mobile swipes and keyboard navigation.
- [x] Add an animated halo and offscreen pause. Remember the background motion preference.
- [x] Illustrate collection progress with starter Pokémon from the selected generation.
- [x] Export and restore catches, favorites, teams and moves. Preview merges and replacements.
- [x] Allow opt-in saves to a selected local or cloud-synced file with external change detection.
- [x] Add inventory, pilot and full release checks. Keep permission records outside the public tree.
- [ ] Finish the media review. The original stills included 501 below the full-size target. Phase 5 reduces this to 499. No indexed sprite meets the GIF target.
- [ ] Verify approved pairs and download size on physical phones before public deployment.

### Acceptance walkthrough

1. Open Charizard. Inspect the poster on both backgrounds. Toggle actual size, close the viewer, then use ArrowRight and swipe back on a phone.
2. Pause the scenery and reload. Confirm that it remains still. Check reduced motion before enabling effects manually.
3. Mark a catch, choose a team member and add a move. Export from Collection. Review the totals and resulting team, merge, reload and check the move.
4. With a disposable export on a supported browser, connect the file. Edit a catch, wait for saving to finish, and change the file elsewhere. Check that the next write pauses until you review it.
5. Run the local and release checks in the [README](../README.md). Missing approvals must keep the release check from passing.

## Phase 5 · Interactive profiles and version history

- [x] Add type-specific scenery for all 18 types, light and dark reading modes, mobile navigation and a sticky chapter bar.
- [x] Compare regular and shiny portraits side by side or with a keyboard-accessible divider.
- [x] Explore 702 evolution records, including regional alternatives, friendship, time, items and move requirements.
- [x] Filter encounters by season, time and weather. Preserve the combination of conditions and levels for each slot.
- [x] Link game-specific moves to 106 alternate forms. Include recorded changes to move values and ability slots.
- [x] Improve 138 preview resolutions, cache repeated requests and verify the six pilot profiles.
- [ ] Resolve the 499 undersized previews and review authorized full-resolution animations before public launch.

### Acceptance walkthrough

1. Open Charizard and enable dark mode. Jump to Colors and drag the divider. Refresh and check the theme.
2. Open Gengar, choose Evolution and switch between Haunter and Gengar. Find the Linking Cord route.
3. Open Mega Charizard X and choose Ultra Sun. Check Tough Claws and the 77 move records. Switch to Violet and check that missing records stay explicit.
4. Compare Piplup’s hidden ability in Brilliant Diamond and Violet. Verify Recover has 10 PP in Sword and 5 in Violet.
5. Search for Pikachu in Sword during a thunderstorm. Expand a record to see level-specific conditions.
6. Check reduced motion on Charizard, Pikachu, Gengar, Rayquaza, Iron Valiant and Pecharunt. Run the media report separately from the permission check.

## Phase 6 · Discovery, comparison and team planning

- [x] Rank 1,025 species by base stats and suggest matches from other evolution families.
- [x] Compare up to four species with an interactive chart, defense table and searchable shared moves for eight games. Keep the view and game in shared URLs.
- [x] Set a team lead, preview swaps, find defensive partners and suggest attacks for uncovered types. Preserve move choices for returning members.
- [x] Defer the search picker and recent profiles. Use a compact species index for navigation.
- [x] Add page metadata, canonical links, preview indexing controls, a public sitemap and a standalone Node package. Verify the package outside the source tree.

### Acceptance walkthrough

1. On Discover, filter for Generation I Fire types with no further evolution. Speed sorting should begin with Rapidash. From Charizard, find similar species and compare with Typhlosion.
2. Compare Charizard and Blastoise. Hide one chart line, check all 18 defenses and search their shared moves for Protect. Check TM007 in Scarlet and TM25 in Sword. Open a copied link to confirm the selected Pokémon, game and tab.
3. Replace Charizard with Caterpie and select Violet. Confirm the page explains the missing records.
4. Add Pikachu and Charizard to My team. Set Pikachu as lead and add Flamethrower to Charizard. Preview a swap for Charizard, choose a partner, then add Charizard back. Check that the move survived a reload. Fill all six slots and try a replacement.
5. Check a preview without an origin, then test a separate standalone build with an HTTPS test origin in an isolated directory. Inspect public canonical links, robots, sitemap and the indexing directives on all three personal pages. See the [deployment instructions](../README.md#node-deployment).

## Phase 7 · Trainer cards, gallery and optional accounts

- [x] Add a personal trainer card, a pinned partner, six team slots and links to regional collection progress.
- [x] Browse 526 measured high-resolution illustrations and load the original on demand. Support native zoom, keyboard dismissal and both backgrounds.
- [x] Add opt-in accounts with discoverable passkeys and a private SQLite store. Support manual sync, merging, stale-save protection, sign-out and confirmed deletion.
- [x] Test a packaged Node server outside the source tree, including a restart with synthetic progress. Add an optional Compose configuration with a persistent volume and health check.
- [ ] Run the container on the chosen host. Verify HTTPS, platform passkeys, storage recovery and private staging on real devices.
- [ ] Complete native artwork and GIF review before public launch. 499 current posters remain below the required size.

### Acceptance walkthrough

1. Open Gallery, choose 3,000 pixels and largest first. Open Skeledirge, switch to actual size, change background and close with Escape. On the Iron Valiant profile, expand the poster to check the 3,111-pixel original.
2. Choose a partner on Trainer card. Reload, open Hoenn and check that Collection opens with Generation III selected.
3. In a fresh test profile, add a team and save a move. Register a passkey, review the totals and choose Save to cloud. Sign in on a second device and restore the same roster.
4. Make edits on both devices. Confirm one save and check that the other pauses. Merge and verify both catches. Delete only the disposable test account, refresh the second session and verify that local progress remains.
5. Run `npm run verify` and `npm run check:standalone`. Check the preview with accounts disabled and the separate private test with sync enabled. Use the [hosting instructions](../README.md#account-hosting) for rollout.

## Phase 8 · Search, evolution paths and an offline explorer

- [x] Share type combinations, ability and stat filters across the Pokédex and Explorer. Reuse the multilingual search index.
- [x] Follow 484 evolution links and inspect 702 method records across all 1,025 species.
- [x] Recommend Pokémon locally using favorites, catches, recent profiles and team weaknesses.
- [x] Make the guide available offline by choice. Bound image storage and exclude cloud data.
- [x] Prepare a private static Next.js preview of Explorer with independent browser progress.
- [ ] Verify the entire Node service on a permanent private host with real passkeys, storage and backups.

### Acceptance walkthrough

1. Filter for Fire and Flying with Solar Power and Generation I. Expect Charizard. Set speed to an inclusive range of 100–100 and verify that it remains.
2. Select Wurmple and then Dustox. Confirm the route passes through Cascoon. Select Beautifly and check that it passes through Silcoon.
3. Mark Eevee as caught, favorite Pikachu and add Charizard to the team. Check the explanations under For you, change the team and check again.
4. Save the explorer offline. Disconnect, reload, search for ピカチュウ, save a favorite and reload again. Reconnect and remove the offline copy. Confirm the favorite remains.
5. Run `npm run verify` and `npm run check:standalone`. Verify that passkey endpoints and private pages are absent from the explorer caches.

## Phase 9 · Art gallery and private cloud testing

- [x] Filter the high-resolution gallery by name, National number, generation, type and minimum size.
- [x] Browse across page boundaries with arrows, buttons or a swipe. Keep favorites and profile links within reach.
- [x] Validate reviewed PNG and GIF pairs in a private queue, including decoded frames and file hashes.
- [x] Prepare the full route set for a private Worker preview with D1 storage and test concurrent saves, session revocation and account deletion.
- [ ] Verify platform passkeys on a physical phone and desktop, restore a database backup and confirm account recovery.
- [ ] Clear public artwork review. At the end of Phase 9, 526 stills met the size requirement and no linked GIF did.

### Acceptance walkthrough

1. Open the gallery, select Charizard and move to Pikachu. Set a dark background and save a favorite. Confirm the background stays selected as the print changes and the favorite appears on the trainer card.
2. Find ピカチュウ with Generation I selected. Set the minimum to 3,000 pixels, confirm the empty result and reset the filters. Check a large original at actual size in landscape.
3. Test the [private cloud build](../README.md#private-cloud-preview). Use a disposable passkey, save from device A, restore on B and try conflicting edits. Confirm the stale save stops, then sign out and delete the test account.
4. Run the [media checks](../README.md#artwork-inventory-and-release-checks). Keep public release blocked until the pilot and full checks pass.

## Phase 10 · Featured Pokémon and higher-resolution artwork

- [x] Switch between six featured Pokémon on the homepage. Keep the full profile, artwork viewer, favorites and team actions accessible.
- [x] Browse all nine generations by region, starter trio and personal catch count.
- [x] Audit larger stills and report actual print dimensions. Of 225 improvements, 29 qualify for the high-resolution gallery. The total is 555 of 1,025.
- [x] Verify any media pairs staged for the Worker against private approvals before enabling playback.
- [ ] Replace the 470 remaining smaller stills with verified high-resolution sources and clear permissions for public use.
- [ ] Test approved GIF playback with real artwork, including reduced motion and slow connections.
- [ ] Complete physical phone and desktop checks, including synced passkeys, before public launch.

### Acceptance walkthrough

1. Choose Pikachu and save a favorite. Switch to Lapras and confirm its name, art, profile link, type badges and stats change together. Revisit Pikachu and check the favorite.
2. Open **Browse by generation**, choose Paldea and follow a starter to its profile. Mark it caught and confirm the count changes on the homepage.
3. Search the gallery for Bulbasaur. Check that the 1,450 × 1,338 print fits without stretching. Set the minimum to 2,048 and confirm it drops out.
4. Run the automated checks and both [media checks](../README.md#artwork-inventory-and-release-checks). Leave the cloud deployment private while media approval and physical device tests remain open.

## Next milestones

1. Obtain reviewed media for the six pilot species before extending the release check to the remaining collection.
2. Choose a permanent domain and persistent host, then test the container, backups and real phone sign-in on private staging.
3. Consider multiple passkeys and optional background sync after validating the manual conflict workflow in real use.
