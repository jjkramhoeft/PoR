# Architecture

How the browser game is put together, and why. It describes the code as it stands after milestone 8 and the choices already made for what comes next.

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
| `src/rules/` | ability scores, races, classes, the character, rolling one up; dice, weapons and armour, monsters, the attack rules; spells, saving throws, turning undead | 3, 4, 5 |
| `src/combat/` | the battlefield, the combatants, the fight engine, laying a fight out; spell areas, spell effects, the computer's play | 4, 5 |
| `src/party/` | the roster of saved characters, the party picked from it, the session shared by the screens | 3 |
| `src/save/` | the saved game, its ten slots, out to a file and back | 6 |
| `src/events/` | event scripts as data, the runner that goes through them, the journal | 7 |
| `src/art/` | portraits and combat icons, the default look of a new character, the monsters' figures | 3, 4 |
| `src/states/` | the screens: title, exploration (with the events' side of it), creation, sheet, the list of things, icon editor, party menu, combat, the screen after a fight, treasure, the camp, the spell book, shop and temple, training hall, a list picker, a page of text, and the font demo | 1-8 |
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
Combat → Sheet (VIEW), Picker (CAST)
Explore → Camp (save, view, magic, rest, alter) → SpellBook, Picker, TextScreen
Title → Picker (saved games) → Explore
Explore (event) → Combat → AfterCombat → Treasure → back to the event
Explore → Picker (journal) → TextScreen
Explore (event) → Shop / Temple → Sheet → ItemList
Explore (event) → TrainingHall → Picker (new spell, hiring)
Explore (event) → Camp (the room of an inn)
Sheet → ItemList, MoneyScreen
```

To come:

```
Explore ⇄ Wilderness
```

`GameState` has `onEnter`, `onExit`, `onKey`, `onPointer`, `update` and `draw`. Modal screens are pushed and popped; a change of place replaces the top state.

## Menus and input

- A menu is data: items with a label, an optional hotkey and an optional `visible` test. Items a character cannot use are hidden. `MenuBar` is the command line; `ListMenu` is a vertical list (`ui/menu.ts`).
- Keys are translated once into logical names (`core/input.ts`): `up`, `down`, `left`, `right`, `enter`, `escape`, `space`, `backspace`, or one upper-case character.
- A click or tap arrives as a pointer with pixel and cell coordinates. Menus pick the word under it.
- The differences from the C64's controls are listed in [spec/screens.md](spec/screens.md).

## World

- `AreaData` (`world/area.ts`) is plain data: per square, four sides, each with a wall type, a door state and a passability override, plus an indoor flag; per area, the wall set, the sky, ground, ceiling and floor colours, whether the area view is offered, and the starting position. `Area` wraps it with queries such as "what happens when the party leaves this square through that side". An area also carries its events (`events`) and how safely the party rests in it (`rest`).
- Passability is separate from looks, so an illusionary wall is a wall that can be walked through and a blocked opening is the reverse.
- `AreaBuilder` (`world/builder.ts`) builds areas from boxes, rooms and wall runs, and `areaToText` prints one as a map for tests.
- The first-person view (`world/view3d.ts`) draws the planes of the squares zero to three steps ahead, back to front, with no ray casting. Wall patterns are laid out per distance (`world/walls.ts`).
- The clock counts game minutes (`world/clock.ts`).

## Characters

- `Character` (`rules/character.ts`) is plain data that can be saved as it is. Derived numbers (AC, THAC0, damage) are functions of it, never stored.
- The roster keeps saved characters in the browser's local storage behind a small `CharacterStore` interface; tests use an in-memory store. The party is a list picked from the roster (`party/roster.ts`).
- Besides what it is, a character holds what it has and knows: `gear` (what it fights with), `items` and `purse` (the pack and the money besides gold), `book`, `memorised` and `learning` (spells), and `effects` (magic still at work).
- `Session` carries what the screens share: the roster, the dice, the saved games and the settings.

## Combat

Built in milestones 4 and 5: turn order, movement, melee and going down; then missiles, spells, turning undead, morale, fleeing and the computer's choices.

- **Rules** (`rules/attack.ts`, `rules/dice.ts`) are functions of numbers and dice: whether a roll hits, initiative, surprise, attacks in a round, whether a blow lands on the back, the backstab multiplier, the experience bonus.
- **Gear** (`rules/items.ts`) is the tables of hand weapons, missile weapons and armour, and a `gear` field on the character: a hand weapon, something to shoot with its ammunition, one armour, a shield. Armour class, damage and movement are worked out from it. Since milestone 8 `gear` is itself worked out from the things readied in the pack (`syncGear` in `rules/money.ts`); the practice fight and tests may still set it directly.
- **Monsters** (`rules/monsters.ts`) are rows with the figures in play, what kind of creature each is, its saving throws and any spells. Ten kinds are filled in for the practice fights.
- **Spells** (`rules/spells.ts`) are rows too: class, level, range, what it is aimed at, duration, casting time, how keen the computer is on it, and an `effect` key. What an effect does in a fight is one `switch` in `combat/magic.ts`. A character has `memorised` (one entry per casting) and, for magic-users, a `book`.
- **Effects**: magic at work on a combatant is a list of `{ kind, rounds, level }`. The rules ask `has(c, "bless")` where it matters (to hit, armour class, saving throws, movement). At the end of a fight what is left goes to the character's `effects`, in minutes.
- **Saving throws** (`rules/saves.ts`) and **turning** (`rules/turning.ts`) are the FAQ's tables.
- **Areas** (`combat/area.ts`): the blobs of 3, 5 and 7 squares, the 2x2 cloud and the lightning bolt's path with its reflection, as lists of squares.
- **`Battlefield`** (`combat/battlefield.ts`) is a grid of floor and wall tiles, 50 by 25, with the eight directions, distance with diagonals at one and a half, and line of sight by a line walk.
- **`Combatant`** (`combat/combatant.ts`) is one figure in a fight, made from a character or a monster, with its numbers worked out once at the start.
- **`Combat`** (`combat/combat.ts`) is the engine. `next()` picks who acts, starting and ending rounds as needed; `step`, `attack`, `shoot`, `cast`, `turnUndead`, `flee`, `guard`, `delay`, `quit` and `bandage` are the commands; `settle()` writes hit points, condition, spells, lasting magic and experience back to the characters. A spell with a casting time is held in `casting` and let off by `next()` when the caster's lowered initiative comes up. It draws nothing: what happened comes out as a list of events (`drain()`). The dice are the one seeded generator, so a fight replays exactly, and the tests script the rolls.
- **Laying out** (`combat/setup.ts`): `fieldFromArea` makes the battlefield from the map around the party, five tiles to a map square with the wall line on its north and west edge; `setUpFight` stands the party in ranks of three and the monsters in front of it.
- **The computer's play** (`combat/ai.ts`) runs every monster and any character on `QUICK`: morale, turning, a spell by AI priority, then strike, shoot, walk (cheapest path over free squares) or guard. One call is one step, blow or spell, so the screen can show them singly.
- **`CombatScreen`** (`states/combat.ts`) takes the player's commands, runs the monsters and tells the events as "beats": a block of message lines shown for a time that the `SPEED` setting scales, skipped by any key. It follows the acting figure with the 7x7 window.
- **The practice fight** (`demo/testFight.ts`) is how a fight is reached until events exist: from the title on an open field, or with `F` in the test area on a battlefield made from the map. It heals the party first and lends gear to characters who have none.

## Camp, magic outside a fight and saved games

Built in milestone 6.

- **Rest** (`rules/rest.ts`) is a function of the party and a tick: five minutes pass, chosen spells are studied (`learning` and `studied` on the character), everyone gains a hit point per 24 hours, magic runs down, and after the area's quiet time each tick may bring an interruption. `passTime` is also called for every step on the map.
- **Casting outside a fight** (`rules/campMagic.ts`) takes a spell out of memory and puts its effect on the character's `effects` list, in minutes, or heals. The character functions (`effectiveStrength`) read that list, so the sheet and the next fight see it.
- **`Camp`** (`states/camp.ts`) is one state with the camp, magic, alter, save and rest menus as modes. Questions answered from the roster (`WHO TAKES POSITION #1?`) are a `WhoPrompt` (`ui/roster.ts`), which exploration uses too for `CAST`.
- **`SpellBook`** (`states/spellBook.ts`) is the C64's `MEMORIZE` screens: the book, the pick, the chosen spells, the confirmation.
- **A saved game** (`save/saveGame.ts`) is one JSON document: the party (its own copies), the clock, the area's id and the position, the door tables of areas visited, the event flags, the settings and the seed of the dice. `SaveStore` keeps ten of them, A to J, in anything with `getItem` and `setItem`; the browser gives it local storage. `Explore.toSave()` makes one and `new Explore(game, { restore })` goes on from one. Areas are found by id through `world/areas.ts`.
- **`Session`** carries the roster, the dice, the save store, the settings and, in the browser, file access for handing a slot out or reading one in.

## Events, encounters and treasure

Built in milestone 7.

- **Scripts** (`events/script.ts`) are plain data: an event is a list of steps, a step is an object with a `do`. Numbers can come from flags, dice or Party Strength; tests branch on flags, chances and the party. An area carries its scripts, the squares that set them off, its random encounters and its entry and interrupted-rest events in `AreaData.events`.
- **`EventRunner`** (`events/runner.ts`) keeps a stack of step lists and goes through them until a step needs the player. It then calls the host and waits; the host calls back with the answer. The encounter (surprise, the menu, the monsters' answers, flight, the five ways of speaking) is logic of the runner; the host only shows text, offers choices and runs fights. The runner knows nothing of screens, so scripts are tested with a host that answers from a list.
- **`Explore` is the host.** It shows event text in its pager, choices as a `MenuBar` or a list in the text window, pictures by name (`art/pictures.ts`), and turns a fight into `CombatScreen` → `AfterCombat` → `TreasureScreen`. Flags live on `Explore` and go into the saved game; an event in progress is not saved (saving is from camp only).
- **Money and things** (`rules/money.ts`): seven kinds of coins, a catalogue of items with weights and values, the pack (`items` on the character), what can be carried and how a load slows. `gear` is still what a character fights with; the pack and `gear` are joined by `READY` in milestone 8.
- **Loot**: `Combat.settle()` gathers the beaten monsters' money and gear and the fight's own treasure into the award, counts the money's experience in, and divides among those who are OK.
- **The journal** (`events/journal.ts`) is a registry of texts by number; entries met are flags.

## Town services

Built in milestone 8.

- **The catalogue** (`rules/money.ts`): `ITEMS` is built from the weapon, missile and armour tables plus a few other things, each with a weight, a price and, for arrows and the like, the bundle a shop sells. `canUse` holds the classes' limits, `toggleReady` the readying, `sellPrice`, `changeUp`, `gemValue` and `jewelryRange` the shop's arithmetic.
- **`ItemList`** and **`MoneyScreen`** (`states/items.ts`) are the character's things and the handing over of money, reached from the sheet when it is opened with the party (`SheetViewOptions`).
- **`Shop`** (`states/shop.ts`) is a shop when it is given goods and a temple when it is not. It holds the pool of money.
- **`TrainingHall`** (`states/hall.ts`) trains and hires. The rules of levels are in `rules/levels.ts`: thresholds, caps, THAC0 by level, hit points gained.
- **Services are event steps** (`shop`, `temple`, `training`, `inn`, `pay`, `rob`, `wager`, `tale`): the runner asks the host for the service and goes on when the party leaves, so a script decides what leads up to a place and what follows. The inn is the camp with a safe rest.
- **Commissions and hirelings** (`events/commissions.ts`): `clerkSteps` makes a clerk's visit out of a list of commissions; hirelings are registered by id and named by a `training` step. A hireling is a `Character` with `npc` set, which the fight hands to the computer.

## Planned

Decisions taken for the milestones ahead. Each becomes a section above once built.

**Content tables (8-10).** Monsters, items and spells as typed tables, filled from `reference/faq/bestiary.md`, `items.md` and `spells.md`. Areas as `AreaData` plus an event list and encounter tables.

**Graphics modes (11).** The classic mode stays as it is. The modern mode swaps the palette, the art and possibly the resolution behind the same `Screen` calls.
