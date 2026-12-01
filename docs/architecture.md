# Architecture

How the browser game is put together, and why. It describes the code as it stands after milestone 3 and the choices already made for what comes next.

## Stack

TypeScript, built with Vite, tested with Vitest. No runtime dependencies. One `<canvas>` of 320x200 in `index.html`, started from `src/main.ts`.

- `npm run dev` serves the game on port 5173.
- `npm test` runs the unit tests (`src/**/*.test.ts`, in Node, no browser).
- `npm run build` type-checks and builds to `dist/`.

## Principles

1. **The screen is the C64's.** 320x200, a 40x25 grid of 8x8 cells, 16 palette indices. Everything is drawn as indices into one palette table, so the modern graphics mode of milestone 11 can change the look without touching game logic.
2. **Rules are pure functions.** Nothing in `rules/` draws, reads input or touches storage. A rule takes values and a random-number generator and returns values, so the worked examples of the manual and the characters seen on the C64 can be written straight into tests.
3. **One seeded random-number generator** (`core/rng.ts`) is passed to everything that rolls dice. A fight can be replayed exactly.
4. **Content is data.** Areas, events, monsters, items and spells are tables, not code. The engine of milestones 1 to 9 runs on placeholder data in `src/demo/`; milestone 10 adds the game's own.
5. **Art is drawn for this game.** Portraits, icons, walls and the font are made here, in code so far. Nothing is copied out of the original's files.
6. **A state per screen.** The state on top of the stack gets all input and is the one drawn.

## Source layout

| Folder | Holds | Milestone |
|---|---|---|
| `src/gfx/` | palette, the 320x200 indexed `Screen`, the 8x8 font, the braided frame | 1 |
| `src/ui/` | the three layouts, the command line and list menus, text wrapping | 1 |
| `src/core/` | the state stack (`Game`, `GameState`), key translation, the random-number generator | 1 |
| `src/world/` | areas with walls on the edges of squares, the area builder, movement, the clock, the first-person view, wall patterns, the area view | 2 |
| `src/rules/` | ability scores, races, classes, the character, rolling one up | 3 |
| `src/party/` | the roster of saved characters, the party picked from it, the session shared by the screens | 3 |
| `src/art/` | portraits and combat icons, and the default look of a new character | 3 |
| `src/states/` | the screens: title, exploration, creation, sheet, icon editor, party menu, and two demo screens | 1-3 |
| `src/demo/` | placeholder content: a test area, a ready-made party, stand-in art | until 10 |

Tests sit beside the code they test.

## Screen and drawing

- `Screen` (`gfx/screen.ts`) is a 320x200 buffer of palette indices with text, rectangle and sprite drawing in cell or pixel units. `present()` converts it through the palette onto the canvas once per frame.
- `main.ts` scales the canvas by the largest whole number that fits, counted in physical pixels, so game pixels stay equal on displays with fractional scaling.
- The frame is described as a list of lines in cell units; `drawFrame` works out corners and junctions (`gfx/frame.ts`).
- The three layouts are constants in `ui/layout.ts`: `EXPLORE`, `COMBAT`, `FULLSCREEN`.
- Sprites are indexed, so a combat icon is recoloured by swapping indices, as the icon editor does.

## States

```
Title → PartyMenu ⇄ Create → Sheet → portrait and icon editors
Title → Explore (first-person view ⇄ area view)
Explore → Sheet (pushed on top, popped to return)
```

To come:

```
Explore → Event → Encounter → Combat → Treasure → back
Explore → Camp (save, magic, rest, view, alter)
Explore → Shop / Temple / Training hall / Clerk / Inn / Tavern
Explore ⇄ Wilderness
```

`GameState` has `onEnter`, `onExit`, `onKey`, `onPointer`, `update` and `draw`. Modal screens are pushed and popped; a change of place replaces the top state.

## Menus and input

- A menu is data: items with a label, an optional hotkey and an optional `visible` test. Items a character cannot use are hidden. `MenuBar` is the command line; `ListMenu` is a vertical list (`ui/menu.ts`).
- Keys are translated once into logical names (`core/input.ts`): `up`, `down`, `left`, `right`, `enter`, `escape`, `space`, `backspace`, or one upper-case character.
- A click or tap arrives as a pointer with pixel and cell coordinates. Menus pick the word under it.
- The differences from the C64's controls are listed in [spec/screens.md](spec/screens.md).

## World

- `AreaData` (`world/area.ts`) is plain data: per square, four sides, each with a wall type, a door state and a passability override, plus an indoor flag; per area, the wall set, the sky, ground, ceiling and floor colours, whether the area view is offered, and the starting position. `Area` wraps it with queries such as "what happens when the party leaves this square through that side". Event numbers per square come with milestone 7.
- Passability is separate from looks, so an illusionary wall is a wall that can be walked through and a blocked opening is the reverse.
- `AreaBuilder` (`world/builder.ts`) builds areas from boxes, rooms and wall runs, and `areaToText` prints one as a map for tests.
- The first-person view (`world/view3d.ts`) draws the planes of the squares zero to three steps ahead, back to front, with no ray casting. Wall patterns are laid out per distance (`world/walls.ts`).
- The clock counts game minutes (`world/clock.ts`).

## Characters

- `Character` (`rules/character.ts`) is plain data that can be saved as it is. Derived numbers (AC, THAC0, damage) are functions of it, never stored.
- The roster keeps saved characters in the browser's local storage behind a small `CharacterStore` interface; tests use an in-memory store. The party is a list picked from the roster (`party/roster.ts`).
- `Session` carries what the screens share: the roster and the dice.

## Planned

Decisions taken for the milestones ahead. Each becomes a section above once built.

**Combat (4, 5).** A battlefield of tiles with "blocks movement" and "blocks sight", built from the area around the party. A round rolls order, then steps through the combatants. The engine is separate from its screen, so a whole fight can run in a test from a seed. Line of sight by a line walk over tiles; area effects as tile masks.

**Camp and saving (6).** A saved game is one JSON document: the party, the clock, the position and the flags and counters of every area. Ten slots in the browser's storage, with export and import as a file.

**Events (7).** An event is a list of steps (text, picture, choice, encounter, treasure, flag tests, moves between areas), interpreted by one small runner. The step list is derived from the original's instruction set in [spec/events.md](spec/events.md). Flags are named, not numbered.

**Content tables (7-10).** Monsters, items and spells as typed tables, filled from `reference/faq/bestiary.md`, `items.md` and `spells.md`. Areas as `AreaData` plus an event list and encounter tables.

**Graphics modes (11).** The classic mode stays as it is. The modern mode swaps the palette, the art and possibly the resolution behind the same `Screen` calls.
