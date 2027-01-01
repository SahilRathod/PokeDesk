# PokeDesk Adventure Roadmap

**Phases 11–15 · Proposed scope · Updated 1 January 2027**

## First release goal

A player can start a single-player adventure on a phone, earn a checkpoint, close the browser and continue on a laptop with the same trainer account. A second trainer using the same browser sees only their own adventure.

Start with one polished chapter. Prove that movement, encounters and saving work together before adding more regions or games.

## What already exists

The plan builds on the [PokeDesk Next.js app](https://github.com/SahilRathod/PokeDesk) and its private deployment.

| Area | Current state | Next change |
| --- | --- | --- |
| Accounts | A trainer can create a passkey or sign in under **Trainer card → Cloud sync**. The site itself is owner-only. | Give sign-in a visible place in the header. Add recovery and test with separate accounts before inviting players. |
| Progress | Cloud sync is manual for caught entries, favorites, the team and selected moves. Signing out retains local data. | Separate guest and account storage. Add automatic game saves independent of the field guide. |
| Game systems | The project already calculates attack effectiveness across 18 types. | Reuse the matchup rules in original encounters and build exploration around them. |

## Phase 11 · Trainer accounts and reliable saves

**Player experience.** The header shows **Sign in** or the active trainer. Opening **Adventure** offers **New adventure** or **Continue**, with the chapter, last checkpoint, playtime and last confirmed save. Guests can play locally. Explain that changing devices requires an account.

- Keep passkeys. Add a display name and a second sign-in or recovery option before a wider release.
- Start with one adventure per trainer and one recoverable previous checkpoint. Confirm before replacing an existing run.
- On first sign-in with guest progress, offer to import it or keep it separate. Never merge two adventures automatically. Offer the same choice for existing local collection data.
- Save after completing encounters, earning items, changing the party and reaching checkpoints. Keep a local copy when offline. Show **Saving**, **Saved**, **Offline · saved on this device** or **Needs review**.
- Keep each save tied to the signed-in trainer. On logout, clear that trainer’s active state and isolate pending changes. Never upload them under a different account.

**Pass when** two trainers can alternate in one browser without seeing one another’s data. A second device can resume a confirmed save. A stale device cannot silently overwrite a newer run.

## Phase 12 · First game — Beacon Trail

**Working title.** A storm has cut off Lantern Bay. Repair the coastal beacon to bring the ferry home. The world, companions, artwork and story are original.

Build a top-down 2D adventure with keyboard and touch controls. Aim for a 15–20 minute first chapter.

| Location | What the player does | What the checkpoint remembers |
| --- | --- | --- |
| Lantern Bay | Choose a companion and learn movement by helping the ferry keeper. | Chosen companion, movement tutorial completed, first quest |
| Tidewood | Choose between a ridge trail with a lookout puzzle and a river path with a waterwheel puzzle. Both paths are open to every companion. | Route choice, solved puzzle, items and opened shortcut |
| Beacon Cliff | Use type matchups in a turn-based guardian encounter. Restore the beacon and take the ferry back. | Encounter result, reward, restored beacon and chapter completion |

A lost encounter returns the player to the last safe location. A closed tab during a battle restarts that encounter from the saved pre-battle state. Award each reward once, even if a save is retried.

**Pass when** the chapter works from beginning to end on desktop and mobile. Closing the game after any checkpoint and selecting **Continue** preserves the chosen route, party and earned items.

## Phase 13 · Companion movement and battle feedback

Give the first companion five in-game states for Beacon Trail. Use small sprites on the map and detailed artwork for battle close-ups.

- **Exploration** — Switch between idle and walking as the player starts and stops moving.
- **Encounters** — Show an attack when the companion acts, a hit when it takes damage and a victory pose when the player wins.
- **Accessibility** — Respect reduced motion and show the result of each turn in text. If an asset fails to load, keep controls and battle results available.

**Pass when** a player can follow each turn and finish Beacon Trail with motion turned off. The same actions must lead to the same rewards and checkpoint in either mode.

## Phase 14 · Integrate and test

- Add an **Adventure** entry to the main navigation and a **Continue adventure** card to the trainer page. Keep the current red and cream styling and typography.
- Show a journal of visited areas, quest decisions and earned badges. Link the battle explanation to the existing type chart.
- Keep game rewards separate from the player’s real Pokédex checklist. A story encounter should never mark a Pokédex entry caught without the player choosing it.
- Test on a real phone and desktop using two accounts, offline play, interrupted saves, expired sessions, back-to-back navigation and a restored backup.
- Run a private playtest with invited users only after access is deliberately expanded. Keep the public launch a separate decision.

**Pass when** a player can finish Tidewood on a phone, sync, continue at Beacon Cliff on a laptop, win once and see the same outcome on the phone.

## Phase 15 · Grow the world

Use first-chapter feedback to choose the next investment.

- **More exploration** — a second island with a different route puzzle and a quest affected by the earlier decision.
- **More battles** — an original challenge tower with a saved floor and best streak.
- **Short sessions** — a type-match challenge and an elemental memory game with separate personal bests.

Keep online multiplayer, trading and public rankings outside the first release.

## Save design for implementation

Keep the current Next.js app, trainer sessions and existing database path. Use SQLite for local development and D1 for the private deployment. Add game saves separately so older collection backups remain readable.

| Record | Contents |
| --- | --- |
| Trainer | Existing account identifier, display name and settings |
| Adventure | Game ID, save format version, revision, chapter, checkpoint, party, inventory, quest flags, playtime and last confirmed save time |
| Recovery | Previous confirmed checkpoint and the revision it came from |
| Local pending save | Owner, game, base revision and pending changes waiting for a connection |

The server determines the trainer from the session. It validates each update and accepts it only against the expected revision. Save the checkpoint and its rewards together. If two devices diverge, show the location and timestamp of each copy before replacing either. Test migration from existing backups and deletion of the trainer’s associated game saves.
