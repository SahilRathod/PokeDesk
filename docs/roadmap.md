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

## Next milestones

1. Complete the pilot media review and test approved assets on phones before public deployment.
2. Extend conditional encounters, form-specific learnsets and historical move rules. Add shared-move comparisons for the other supported games.
3. Add collection and team backup, then optional account sync. Existing users should be able to keep all progress local.
