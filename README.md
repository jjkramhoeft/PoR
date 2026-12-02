# P o R

A Pool of Radiance recreation.

A personal tribute to my first long-play RPG from my teenage years. Recreated for the browser using an LLM coding agent, with the Commodore 64 game running in an emulator as the reference.

## Goals

- The same game: the same story, quests, maps, texts and game mechanics as SSI's Pool of Radiance (1988).
- Two graphics modes: classic, in the look of the Commodore 64 version, and a modern one with new graphics.

## Run the game

Needs Node.js. From the project root:

- `npm install` once
- `npm run dev` starts the game at http://localhost:5173
- `npm test` runs the unit tests; `npm run build` type-checks and builds to `dist/`

Characters you create are kept in the browser's local storage. `PARTY AND CHARACTERS` on the start screen rolls them up and picks the party. A new character is saved first and joins the party through `ADD CHARACTER TO PARTY`, as in the C64 game.

`PRACTICE FIGHT` on the start screen, or `F` while walking the test area, puts the party (or a ready-made one) against a band of monsters. It is for trying fights out: the party is healed first and lent weapons, armour and spells, and Escape on the combat menu leaves the fight. In a fight, `QUICK` lets the computer play a character, Alt-Q the whole party and Space takes it back; Alt-M lets characters on `QUICK` cast spells.

The test area has a few placeholder events to walk into: goblins guarding the west end of the street (fight them or talk), a notice east of the start, a fountain in the square, a chest to `SEARCH` for in the first shed, a trap and a voice in the keep, and wandering monsters. `J` opens the journal.

The test area also has a small town: an armoury and a general store in the brick hall (open by day), a temple in its store room, a training hall in the first shed with two for hire, and in the keep an inn, a tavern and a clerk with commissions. Things bought go into a character's pack; `VIEW`, `ITEMS`, `READY` makes them count.

`ENCAMP` in the test area opens the camp: memorise spells (`MAGIC`, `MEMORIZE`), rest, change the marching order, and save the game to one of ten slots. `LOAD SAVED GAME` on the start screen goes on with a saved game, and can hand a slot out as a file or read one in.

## Milestones

Each milestone is committed as `milestoneN`. Milestones 1 to 9 build the engine on placeholder test areas; milestone 10 fills it with the game.

1. [x] **Scaffold and screen shell**: palette, font, frame, the three layouts, menu line, state stack.
2. [x] **Exploration**: first-person grid movement on one hand-made 16x16 test area, edge-based walls and doors, clock, search toggle, overhead area view.
3. [x] **Characters**: creation in the C64 order (race, gender, roll, class, alignment, name), character sheet, portrait and combat-icon editors, party menu.
4. [x] **Combat core**: initiative, movement, melee, facing and rear attacks, guard and delay, dying and bandaging, experience screen.
5. [x] **Combat complete**: ranged attacks, spells and area templates, morale, fleeing, quick (computer) control, monster AI.
6. [x] **Camp and magic**: rest, memorise, scribe, natural healing, interrupted rest, save and load.
7. [x] **Events and encounters**: declarative event scripts, encounter menu, parlay, treasure screen, journal overlay.
8. [x] **Town services**: commission ledger and clerk, shops, temple, training hall, inn, tavern, hirelings.
9. [ ] **Overland travel**: wilderness view, eight-direction movement, site entry.
10. [ ] **Content**: early, middle and late game, built area by area (`docs/spec/areas.md`).
11. [ ] **Modern graphics mode**, then sound.
    - Graphics: set up ComfyUI with diffusion models, make examples, evaluate by hand, settle on a style, then generate.
    - Sound, if needed: pick a local music generation model and generate new music; keep the original sound effects.

Before a milestone starts, its open questions (`docs/open-questions.md`) are settled in the C64 emulator or the reference material and written into its file in `docs/spec/`.

Done before the milestones: the reference material was collected, and the C64 game was set up in VICE with scripted control and save states up to the first fight in the Slums.

## What is where

| Path | What |
|---|---|
| `docs/spec/` | what the game must do, one file per milestone topic |
| `docs/architecture.md` | how the code is built |
| `docs/open-questions.md` | what is still unknown or undecided |
| `reference/faq/` | the Exhaustive Game Information by Stephen S. Lee: areas, rules, spells, items, monsters, file formats |
| `reference/screens/` | captures of the C64 game (own) and of the DOS game (CRPG Addict) |
| `reference/journal/` | the Adventurer's Journal, transcribed (local only) |
| `c64-emulator/` | the emulator set-up, the save disk, save states |
| `.claude/skills/run-pool-of-radiance/` | scripts and instructions for driving the C64 game |
| `src/` | the browser game |
| `CLAUDE.md` | working rules for the coding agent |

## Setup after cloning

Some files are not in the repository and have to be added locally:

- **VICE 3.9** (Windows, GTK3 build) from https://vice-emu.sourceforge.io/ unpacked to `c64-emulator/GTK3VICE-3.9-win64/`
- **The game**: a C64 EasyFlash image of Pool of Radiance as `c64-emulator/Pool_of_Radiance-EF-[n0].crt` (SSI's copyright, not distributed here)
- **Save states** in `c64-emulator/snapshots/` (`*.vsf`) are not published either, as they contain the running game. `index.json` and the PNG previews show what each one was; recreate them with `.claude/skills/run-pool-of-radiance/vicectl.py`
- **Adventurer's Journal**: your own transcription in `reference/journal/` (`pool_radiance_journal.md` with its `pages/` and `images/` folders)

`c64-emulator/por-saves.d64` (the save disk with the test party) is included. `c64-emulator/play-pool-of-radiance.cmd` starts the original for playing, with sound.

## Credits

- Pool of Radiance is by Strategic Simulations, Inc., under licence from TSR; the game, its artwork and texts are their copyright (now Wizards of the Coast). This is a personal, non-commercial tribute.
- The game information in `reference/faq/` is by Stephen S. Lee, licensed CC BY-NC 4.0.
- The DOS screenshots in `reference/screens/dos/` are from the CRPG Addict blog, kept for study.
