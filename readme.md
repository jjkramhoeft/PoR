# P o R
A Pool of Radiance Recreation

A personal tribute to my fist long play RPG frommy teenage years. Recreate for the browser using LLM Coding Agent and a Commodore 64 emulater for reference.

## Stages
* [x] Collect online documentation and references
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

The source is in `src/`: `gfx/` (palette, 320x200 indexed screen, font, frame), `ui/` (layouts, menus, text), `core/` (state stack, input, random numbers), `world/` (areas with walls on the edges of squares, movement, game clock, the first-person view and the overhead view), `states/` (the screens) and `demo/` (placeholder content, including the test area).

## Goals
* Same gameplay
* Same story, same quests and sam egame mechanics
* Improved(new) graphics