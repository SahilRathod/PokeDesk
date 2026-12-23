# PokeDesk roadmap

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

1. Pin source revisions and add import comparisons and rollback. Prioritize missing move records and form-specific conditions.
2. Add an interactive type chart and link moves and abilities to the profiles that use them.
3. Add reviewed form pages, game and region indexes, and version-specific encounter records.
4. Extend the team planner with offensive move coverage, collection tracking and optional cross-device sync.
