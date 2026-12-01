# Architecture

How the browser game is put together, and why. It describes the code as it stands after milestone 4 and the choices already made for what comes next.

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
| `src/rules/` | ability scores, races, classes, the character, rolling one up; dice, weapons and armour, monsters, the attack rules | 3, 4 |
| `src/combat/` | the battlefield, the combatants, the fight engine, laying a fight out, the monsters' stand-in behaviour | 4 |
| `src/party/` | the roster of saved characters, the party picked from it, the session shared by the screens | 3 |
| `src/art/` | portraits and combat icons, the default look of a new character, the monsters' figures | 3, 4 |
| `src/states/` | the screens: title, exploration, creation, sheet, icon editor, party menu, combat, the screen after a fight, and the font demo | 1-4 |
| `src/demo/` | placeholder content: a test area, a ready-made party, the practice fight, stand-in art | until 10 |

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
Title or Explore → Combat → AfterCombat → back (the practice fight)
Combat → Sheet (VIEW)
```

To come:

```
Explore → Event → Encounter → Combat → AfterCombat → Treasure → back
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

## Combat

Built in milestone 4: turn order, movement, melee and going down. Missiles, spells, morale, fleeing and the computer's choices come with milestone 5.

- **Rules** (`rules/attack.ts`, `rules/dice.ts`) are functions of numbers and dice: whether a roll hits, initiative, surprise, attacks in a round, whether a blow lands on the back, the backstab multiplier, the experience bonus.
- **Gear** (`rules/items.ts`) is a table of melee weapons and armour and a `gear` field on the character: one weapon, one armour, a shield. It stands in for the item list, which comes with treasure and shops. Armour class, damage and movement on the sheet are worked out from it.
- **Monsters** (`rules/monsters.ts`) are rows with the figures in play. Three kinds are filled in for the practice fights.
- **`Battlefield`** (`combat/battlefield.ts`) is a grid of floor and wall tiles, 50 by 25, with the eight directions, distance with diagonals at one and a half, and line of sight by a line walk.
- **`Combatant`** (`combat/combatant.ts`) is one figure in a fight, made from a character or a monster, with its numbers worked out once at the start.
- **`Combat`** (`combat/combat.ts`) is the engine. `next()` picks who acts, starting and ending rounds as needed; `step`, `attack`, `guard`, `delay`, `quit` and `bandage` are the commands; `settle()` writes hit points, condition and experience back to the characters. It draws nothing: what happened comes out as a list of events (`drain()`). The dice are the one seeded generator, so a fight replays exactly, and the tests script the rolls.
- **Laying out** (`combat/setup.ts`): `fieldFromArea` makes the battlefield from the map around the party, five tiles to a map square with the wall line on its north and west edge; `setUpFight` stands the party in ranks of three and the monsters in front of it.
- **Monsters' turns** (`combat/monsterTurn.ts`) are a stand-in: walk at the nearest enemy and attack. One call is one step or one attack, so the screen can show them singly.
- **`CombatScreen`** (`states/combat.ts`) takes the player's commands, runs the monsters and tells the events as "beats": a block of message lines shown for a time that the `SPEED` setting scales, skipped by any key. It follows the acting figure with the 7x7 window.
- **The practice fight** (`demo/testFight.ts`) is how a fight is reached until events exist: from the title on an open field, or with `F` in the test area on a battlefield made from the map. It heals the party first and lends gear to characters who have none.

## Planned

Decisions taken for the milestones ahead. Each becomes a section above once built.

**Combat complete (5).** Tiles get a "blocks sight" of their own where it differs from "blocks movement". Area effects as tile masks over the battlefield. The computer's choices replace `combat/monsterTurn.ts` and also drive `QUICK`. Morale, surrender and fleeing add ways for a combatant to leave the fight other than going down.

**Camp and saving (6).** A saved game is one JSON document: the party, the clock, the position and the flags and counters of every area. Ten slots in the browser's storage, with export and import as a file.

**Events (7).** An event is a list of steps (text, picture, choice, encounter, treasure, flag tests, moves between areas), interpreted by one small runner. The step list is derived from the original's instruction set in [spec/events.md](spec/events.md). Flags are named, not numbered.

**Content tables (7-10).** Monsters, items and spells as typed tables, filled from `reference/faq/bestiary.md`, `items.md` and `spells.md`. Areas as `AreaData` plus an event list and encounter tables.

**Graphics modes (11).** The classic mode stays as it is. The modern mode swaps the palette, the art and possibly the resolution behind the same `Screen` calls.
