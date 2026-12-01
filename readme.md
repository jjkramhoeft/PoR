# P o R
A Pool of Radiance Recreation

A personal tribute to my fist long play RPG frommy teenage years. Recreate for the browser using LLM Coding Agent and a Commodore 64 emulater for reference.

## Stages
* [x] Collect online documentation and references
  * Index of all references: `reference/README.md`
  * Full game data (area maps, rules mechanics, spells, items, bestiary, file formats): `reference/Exhaustive-Game-Information/PoR-Exhaustive-Game-Information.md`
* [x] Get the emulater up and running for futher reference collections
  * [x] Uptimize emulation runs and persistence of references
    * Driven runs go through VICE's monitors (`.claude/skills/run-pool-of-radiance/vicectl.py`): no window focus stolen, waits in warp (10 emulated seconds take about 2 s), text read straight from screen memory
    * Save states for every milestone up to the first fight in the Slums: `c64-emulator/snapshots/` (load one in about a second instead of a minute-plus boot)
    * C64 findings, captures, memory map and code-wheel decode: `reference/c64/README.md`
    * Code wheel works: rune charts and all 36 answers in `reference/c64/`
    * Sound: verified working in `c64-emulator/play-pool-of-radiance.cmd` (2026-12-01)
* Plan the development
* Implementation
* Initial base, intro and start sceene
  * Early game
  * Middle game
  * Late game
* Plan facelift for the graphics. The game should be playable in two modes: Original graphics and an updated modern graphics
  * ComfyUI Defussion moddels for generation og new graphics
  * Set up, Examples, Manuel evaluation, Settle
  * Generate new graphics
* Plan facelift for the sound - If needed
  * Pick local music generation model
  * Generate new sound music (keep original sound effects)

## Milestones
The implementation plan for the browser game, agreed 2026-12-01. It follows section 11.6 "Suggested build order" of `pool-of-radiance-design-reference.md`. Each milestone is committed as `milestoneN`. Milestones 1 to 9 run on placeholder test areas, so the engine does not wait for content to be approved.

1. [x] **Scaffold and screen shell**: palette, font, frame, the three layouts, menu line, state stack.
2. [x] **Exploration**: first-person grid movement on one hand-made 16x16 test area, edge-based walls and doors, clock, search toggle, overhead area view.
3. [x] **Characters**: creation in the C64 order (race, gender, roll, class, alignment, name), character sheet, portrait and combat-icon editors, party menu.
4. [ ] **Combat core**: initiative, movement, melee, facing and rear attacks, guard and delay, dying and bandaging, experience screen.
5. [ ] **Combat complete**: ranged attacks, spells and area templates, morale, fleeing, quick (computer) control, monster AI.
6. [ ] **Camp and magic**: rest, memorise, scribe, natural healing, interrupted rest, save and load.
7. [ ] **Events and encounters**: declarative event scripts, encounter menu, parlay, treasure screen, journal overlay.
8. [ ] **Town services**: commission ledger and clerk, shops, temple, training hall, inn, tavern, hirelings.
9. [ ] **Overland travel**: wilderness view, eight-direction movement, site entry.
10. [ ] **Content**: early, middle and late game, built area by area from approved drafts.
11. [ ] **Modern graphics mode**, then sound.

Before a milestone starts, its open questions about the original are settled in the C64 emulator and written into `reference/c64/README.md`.

## Setup after cloning
Some files are not in the repository and have to be added locally:
* **VICE 3.9** (Windows, GTK3 build) from https://vice-emu.sourceforge.io/ unpacked to `c64-emulator/GTK3VICE-3.9-win64/`
* **The game**: your own C64 EasyFlash image of Pool of Radiance as `c64-emulator/Pool_of_Radiance-EF-[n0].crt` (SSI's copyright, not distributed here)
* **Save states** in `c64-emulator/snapshots/` (`*.vsf`) are not published either, as they contain the running game. `index.json` and the PNG previews show what each one was; recreate them with `.claude/skills/run-pool-of-radiance/vicectl.py`
* **Adventurer's Journal**: a scan of your own copy as `resources/pool_radiance_journal.pdf`

`c64-emulator/por-saves.d64` (the save disk with the test party) is included.

## Run the browser game
Needs Node.js. From the project root:
* `npm install` once
* `npm run dev` starts the game at http://localhost:5173
* `npm test` runs the unit tests, `npm run build` type-checks and builds to `dist/`

The source is in `src/`: `gfx/` (palette, 320x200 indexed screen, font, frame), `ui/` (layouts, menus, text), `core/` (state stack, input, random numbers), `world/` (areas with walls on the edges of squares, movement, game clock, the first-person view and the overhead view), `rules/` (ability scores, races, classes, the character and how one is rolled up), `party/` (saved characters and the party picked from them), `art/` (portraits and combat icons, drawn in code), `states/` (the screens) and `demo/` (placeholder content, including the test area and a ready-made party).

Characters you create are kept in the browser's local storage. `PARTY AND CHARACTERS` on the start screen rolls them up and picks the party; a new character is saved first and joins the party through `ADD CHARACTER TO PARTY`, as in the C64 game.

`.claude/launch.json` has a second entry, `game-second`, for previewing while another dev server already holds port 5173.

## Goals
* Same gameplay
* Same story, same quests and sam egame mechanics
* Improved(new) graphics