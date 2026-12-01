# Exploration

Milestone 2. Built in `src/world/` and `src/states/explore.ts`.

## Map blocks

- An area is a block of 16x16 squares. (0,0) is the north-west corner, x grows east and y grows south. `[C64]`
- Walls lie on the edges between squares, not in the squares. Every square has four sides (N, E, S, W), each with its own wall type (0-15, 0 = no wall) and its own door. `[C64]`, `[FAQ 12.2]`
- A wall is stored once from each side, so the two sides can differ. In the two city maps checked, the two sides agreed on 228 and 199 of 240 squares; the rest are one-sided building fronts. `[C64]`
- A side can be walked through when its wall type is 0 or it has a door. `[C64]`
- Each side has one of four door states: none, a door, a barred door that is easy to open, a barred door that is hard to open. `[FAQ 12.2.5.1]` A barred door gives `BASH PICKLOCK QUIT`. `[C64]` The chance to bash one is set by strength, with a column for easy doors and one for hard doors, and Knock always opens one. `[FAQ 7.5.1]`, `[FAQ 8]` Built: both kinds stop the party and open at the same stand-in odds until characters have the strength and thief rules behind them.
- Every square carries an event number (0 = none) and a flag for being indoors. `[C64]`
- The maps also have illusionary walls, secret doors and rubbled walls; the map legends in `reference/faq/areas/` mark them.
- The maps of all areas are in `reference/faq/areas/`. The C64 game's own wall data can be dumped with `por_map.py` (see `c64-emulator/NOTES.md`) to check a map.

## First-person view

Measured on the C64 in the 88x88 picture window (`view3d-street.png`, `view3d-plaza.png`). Coordinates are pixels from the window's top-left corner. `[C64]`

- The view is drawn three squares deep. A wall facing the party is a flat rectangle: 56 pixels across (x 16-71) on the far side of the party's own square, 24 across (x 32-55) one square further, 8 across (x 40-47) two squares further. Nothing is drawn beyond that.
- Squares to the side are drawn at the same sizes: one to either side at 56 pixels (16 of them visible), two at 24, five at 8. A row of far walls can fill the whole width.
- Walls along the line of sight are slanted pieces between those rectangles: x 0-15, 16-31 and 32-39 on the left, mirrored on the right. The top edge drops one pixel per pixel (top at y = x - 1, bottom at y = 86 - x), so the view is symmetric about y = 42.5.
- Facing walls stand about two pixels higher than the slanted ones (black top line at y 13-14 for the nearest, 29-30 for the next).
- Outdoors: sky down to y 41, a black line at y 42, two grey rows, ground from y 45. Row 87 is black.
- The view redraws once per step or turn. There is no movement between squares.
- Doors, objects and figures are drawn into the same view (the goblins in `encounter-goblins-street.png`).

Built: walls are not stored pictures. `src/world/walls.ts` lays the masonry pattern out afresh at each of the three sizes. `[Decision]`

Still to do on the C64: indoor ceilings and floors, door and archway pieces, and the wall sets of other areas. See [../open-questions.md](../open-questions.md).

## Area view

`AREA` on the adventure menu switches the picture window between the first-person view and an overhead map (`area-view.png`). `[C64]`

- 11x11 squares of 8x8 pixels, so only part of the block shows. The window is centred on the party and stops at the block's edges (party at 5,3: columns 0-10; party at 11,5: columns 5-15).
- Walls are white lines two pixels thick on black, on the edge between two squares. Doors are not marked: a wall with a door is a plain line.
- The party is a blinking 8x8 block with no facing shown.
- An event that takes over the screen switches back to the first-person view.
- The map shows squares the party has not visited, and it does not work in every area. `[FAQ 2.6]`
- The manual says the party can walk in the area view as well. Not checked on the C64.

## Time

- A step forward takes 1 minute. Turning is free and cannot trigger a random encounter. `[C64]`, `[FAQ 2.6]`
- `LOOK` searches the current square once and takes 10 minutes. `[C64]`
- `SEARCH` is a toggle shown in the status line: every step then takes 10 minutes and searches the square. It raises the chance of a random encounter, by less than ten times. `[C64]` for the toggle, `[FAQ 2.6]` for the rest.
- The clock shows 24 hours. The sun is up from 00:00 to 14:00, every day. Shops and City Hall are open only by day. `[FAQ 7.3]`
- 10 minutes make a turn, 6 turns an hour, 24 hours a day, 30 days a month, 12 months a year. A combat round is 1 minute. `[FAQ 7.3]`
- A step on the overland map takes 12 hours. `[FAQ 7.3]`

## Walking

- `BEGIN ADVENTURING` starts Rolf's tour at the docks, with the party at 15,1 in New Phlan. `[C64]`
- Walking into a wall does nothing but can still trigger a random encounter. `[FAQ 2.6]`
- Stepping onto a square with an event runs it (see [events.md](events.md)).
