# Screens and controls

Milestone 1. Built in `src/gfx/` and `src/ui/`.

## Screen

- 320x200 pixels, on a grid of 40x25 cells of 8x8 pixels. Panels, frames and text line up with the grid. `[C64]`
- 16 colours: the C64 palette. `[Decision]` The values are in `src/gfx/palette.ts`. Everything is drawn as palette indices, so the later modern graphics mode can swap the table.
- The canvas is scaled by the largest whole number that fits the window, so every game pixel stays square and the same size. `[Decision]`

## Font

- One 8x8 cell per character, upper case only, one colour per glyph. `[C64]`
- The game draws its own bitmap font (`src/gfx/font.ts`): glyphs 7x7 with two-pixel stems. `[Decision]`
- Characters seen so far: letters, digits and `, . : ' " ! ? ( ) < > / + - = *`.

## Frame

A braided rope border one cell thick, in red and light red, with a stud at every corner and junction. The same braid divides the panels inside the screen. `[C64]`

## The three layouts

Positions are (column, row) in cells, from 0. The values in use are in `src/ui/layout.ts`.

### Exploration

Seen on the C64 in `explore-after-tour.png` and `encounter-goblins-street.png`. `[C64]`

| Region | Cells | Content |
|---|---|---|
| Outer frame | rows 0 and 23, columns 0 and 39 | braid |
| Picture frame | columns 2-14, rows 2-14 | braid |
| Picture window | 88x88 pixels at (24,24) | first-person view, area view, a portrait or picture, the overland view |
| Vertical divider | column 16, rows 0-16 | braid |
| Party roster | from column 17 | header `NAME`, `AC`, `HP`; one line per character, AC and HP right-aligned; up to 8 lines |
| Status line | under the roster, from column 17 | facing, time, position, then ` SEARCH` when searching: `W 0:28 11,2` |
| Horizontal divider | row 16 | braid |
| Text window | columns 1-38, rows 17-22 | 6 lines of 38 characters |
| Command line | row 24 | outside the frame |

- The roster and the status line sit half a cell off the grid. `[C64]`
- The status line is hidden during scripted sequences such as Rolf's tour, and in some areas (the old Rope Guild). `[C64]`
- The picture window is shared: walking shows the first-person view, and an event swaps in a portrait or a scene. The roster and text window stay put. `[C64]`

### Combat

Seen on the C64 in `combat-party-icons.png`. `[C64]` for what the capture shows, `[DOS]` for the rest.

| Region | Cells | Content |
|---|---|---|
| Outer frame | rows 0 and 22, columns 0 and 39 | braid |
| Combat map | 168x168 pixels at (8,8) | 7x7 tiles of 24x24 pixels |
| Vertical divider | column 22 | braid |
| Info panel | columns 23-38 | name, `HIT POINTS n`, `AC n`, then the readied weapon and messages |
| Status line | row 23 | `[DOS]` e.g. `RANGE = 3`, `MOVE LEFT = n` |
| Command line | row 24 | the combat menu |

- The whole screen is dark grey, the panel included. `[C64]`
- An icon is 24x24, one tile. Large creatures take more than one tile. `[DOS]`
- The acting character's tile is boxed. `[C64]`
- Walls are drawn as masonry, straight or as diagonal runs. `[C64]`

Details of the combat screen are in [combat.md](combat.md).

### Full screen

Outer frame only (rows 0 and 23), black background, command line on row 24. Used by character creation, the character sheet, the party menu, item lists, shops, spell lists and result messages. `[C64]` for creation, sheet and party menu; the rest are `[DOS]` until captured.

| Screen | Looks like | Source |
|---|---|---|
| Item list | `NAME'S ITEMS`, a `READY` column of `YES`/`NO`, then item names | `[DOS]` `053`, `118` |
| Shop | centred title, names left, prices right, paged with `NEXT`/`PREV` | `[DOS]` `010`, `023` |
| Spell list | spells under level headings, with the count still to memorise | `[DOS]` `061` |
| Money | one line per coin type | `[DOS]` `019`, `051` |
| Result | short centred messages such as experience awards | `[DOS]` `028`, `049`, `042` |

## Command line

- A row of words on row 24. The highlighted word is white, the others green. `[C64]`
- A prompt label, when there is one, comes first: `ITEMS: BUY NEXT EXIT`. `[DOS]`
- Commands a character cannot use are left out, not greyed. `[Manual]` Seen in combat: `TURN` showed for the cleric only, and `USE` and `CAST` were missing for a party with no usable items and nothing memorised. `[C64]`
- Vertical lists (race, class, party menu) work the same way: the highlighted line is white, the rest green. `[C64]`
- Story choices use the same line: `YES NO`, `LEAVE  FORCE YOUR WAY PAST`, `BASH PICKLOCK QUIT`. `[C64]`
- A command that needs a character replaces the menu with the party list plus `EXIT` and asks on the command line: `VIEW WHICH CHARACTER?`. `[C64]`

## Controls

On the C64, menus take the cursor keys and `RETURN` only; letter hotkeys do nothing. Walking is a mode entered with `MOVE`: `I` forward, `J` left, `K` right, `M` about face, `RETURN` to leave. `[C64]`

The remake is easier on the hands. `[Decision]`

- Cursor keys and Return work as on the C64.
- A command's first letter also picks it, as in the DOS version.
- Clicking or tapping a command picks it.
- Walking uses the cursor keys directly: up steps forward, left and right turn, down turns about.
- Text entry (a character's name) takes letters, with Backspace to rub out.

## Menus

The menus of the game. A milestone confirms its own menus on the C64 before building them.

| Menu | Commands | Source |
|---|---|---|
| Adventure | `MOVE VIEW CAST AREA ENCAMP SEARCH LOOK` | `[C64]` |
| Encamp | `SAVE VIEW MAGIC REST ALTER EXIT` | `[Manual]` |
| Magic | `CAST MEMORIZE SCRIBE DISPLAY REST EXIT` | `[Manual]` |
| Items | `READY USE TRADE DROP HALVE JOIN SELL ID EXIT`, by place | `[DOS]` |
| Shop | `BUY VIEW TAKE POOL SHARE APPRAISE EXIT` | `[Manual]` |
| Temple | `HEAL VIEW TAKE POOL SHARE APPRAISE EXIT` | `[Manual]` |
| Encounter | `COMBAT WAIT FLEE ADVANCE`; `ADVANCE` becomes `PARLAY` when adjacent | `[C64]` |
| Parlay | `HAUGHTY SLY NICE MEEK ABUSIVE` | `[Manual]` |
| Combat | `MOVE VIEW AIM USE CAST TURN QUICK DONE` | `[C64]` for `MOVE VIEW AIM TURN QUICK DONE` |
| Aim | `NEXT PREV MANUAL TARGET CENTER EXIT` | `[Manual]` |
| Done | `GUARD DELAY QUIT BANDAGE SPEED EXIT`; `BANDAGE` only when someone is dying | `[C64]` for `GUARD DELAY QUIT SPEED EXIT` |
| Locked door | `BASH PICKLOCK QUIT` | `[C64]` |
| Party | `CREATE NEW CHARACTER`, `DROP`, `MODIFY`, `VIEW`, `ADD`, `REMOVE CHARACTER`, `LOAD SAVED GAME`, `SAVE CURRENT GAME`, `BEGIN ADVENTURING` | `[C64]` |
