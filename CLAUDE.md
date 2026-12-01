# Pool of Radiance recreation

A browser recreation of SSI's Pool of Radiance (1988): the same maps, story, quests, texts and rules, with the look of the Commodore 64 version. A modern graphics mode comes last. The C64 game runs in the VICE emulator in this project and is the authority on how the game behaves.

## Where things are

| Path | What |
|---|---|
| `README.md` | goal, how to run, the milestones |
| `docs/spec/` | what the game must do, one file per milestone topic. Start at `docs/spec/README.md` |
| `docs/architecture.md` | how `src/` is built and the choices made |
| `docs/open-questions.md` | the single list of unknowns and pending decisions |
| `reference/faq/` | the Exhaustive Game Information: every area, rule, spell, item and monster. Third-party, never edited |
| `reference/journal/` | the Adventurer's Journal, transcribed. Local only, not in git |
| `reference/screens/c64/` | own captures of the C64 game, with an index |
| `reference/screens/dos/` | DOS screenshots, a stand-in until the C64 has the same screen |
| `c64-emulator/` | VICE, the game, the save disk, save states; `NOTES.md` has the memory map and boot chain |
| `.claude/skills/run-pool-of-radiance/` | how to drive the original game |
| `src/` | the browser game |

## Which source wins

1. What the C64 game is seen to do.
2. The FAQ in `reference/faq/` (PC version 1.3, from the game's code).
3. SSI's printed manuals.

DOS screenshots are for looks only, where no C64 capture exists yet. When sources disagree, the spec states both and which one is followed.

## Working rules

- **Before a milestone:** read its spec file and its entries in `docs/open-questions.md`, settle those in the emulator or the FAQ, and write the answers into the spec file. Then build.
- **New findings** about the original go into the spec file of their topic, marked with their source (`[C64]`, `[FAQ 7.8.1]`, `[Manual]`, `[DOS]`, `[Decision]`). New captures go into `reference/screens/c64/` and its `README.md`. Emulator facts (addresses, keys, boot steps) go into `c64-emulator/NOTES.md`.
- **A settled question** is deleted from `docs/open-questions.md`.
- **Do not edit `reference/`** except to add captures. Corrections to what a source says belong in the spec.
- **Do not restate FAQ tables** in the spec. Give the rule in a line and name the section.
- **When a milestone is built:** tick it in `README.md`, and move its part of "Planned" in `docs/architecture.md` to the description of what exists.
- **Art is drawn for this game.** Do not copy pixels out of the original's files or captures.
- The original's cartridge, its save states and the journal scan are copyrighted and stay out of git (see `.gitignore`).

## Commands

- `npm run dev` starts the game at http://localhost:5173 (`.claude/launch.json` has it as `game`, and `game-second` on 5174).
- `npm test` runs the unit tests. `npm run build` type-checks and builds.
