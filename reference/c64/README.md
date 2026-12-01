# C64 reference (observed in VICE)

Captured 2026-12-01 from the C64 EasyFlash cartridge (`c64-emulator/Pool_of_Radiance-EF-[n0].crt`, a 2021 Nostalgia crack) running in VICE 3.9 PAL. Everything here is **C64**: other resolution, palette and memory layout than the DOS version measured in `pool-of-radiance-design-reference.md`, same rules and menu flow.

The images are copyrighted game imagery (SSI / TSR). Use them to study layout and behaviour, not as shipped assets. The same goes for maps dumped with `por_map.py`.

Save states for every point below are in `c64-emulator/snapshots/` (see `index.json` there), so any of these screens can be reopened in about a second.

## Captures

| File | Shows |
|---|---|
| `tour-01.png` … `tour-08.png` | Rolf's guided tour of civilised Phlan, one capture per stop: docks greeting, Temple of Tyr, passenger dock, training halls, City Hall, Sune's temple and park, gate to the Slums, end of tour |
| `explore-after-tour.png` | Exploration screen with the adventure menu `MOVE VIEW CAST AREA ENCAMP SEARCH LOOK` |
| `encounter-orcs.png` | Orcs in the old Rope Guild (older party), menu `COMBAT WAIT FLEE PARLAY` |
| `encounter-goblins-street.png` | Goblins met in the Slums street at 11,2 (current party), menu `COMBAT WAIT FLEE ADVANCE` |
| `combat-party-icons.png` | Tactical combat screen at the start of the goblin fight: the current party's six icons, each its own colour and pose |
| `codewheel-espruar.png`, `codewheel-dethek.png` | Every rune glyph the copy-protection screen can show, with its letter and wheel number |
| `codewheel-answers.png` | All 36 challenges the game can pose and the code word for each |
| `portrait-heads.png`, `portrait-bodies.png` | The 14 portrait heads and 12 bodies of the character portrait editor, numbered as `por_party.py` uses them |
| `icon-weapons.png` | Combat-icon weapon/pose parts 0–30 (ready and action frames), numbered as RIGHT steps from a new character's start. The loop has 35 parts; 31–34 are not pictured |
| `party-sheets.png` | Character sheets of the current test party (snapshots 05–11b), each with its own portrait |
| `icon-body-colours.png` | The icon body colour choices seen (blue, black, white, red, cyan, purple, green) |
| `view3d-street.png` | The 3-D view (4x) at 0,4 in civilised Phlan, facing W, N, E and S: walls right beside and right in front of the party |
| `view3d-plaza.png` | The 3-D view (4x) at 4,2, facing E, S, W and N: walls one and two squares away, and squares off to the side |
| `area-view.png` | The `AREA` overhead view (6x) with the party at 5,3 |
| `create-race.png`, `create-gender.png`, `create-roll.png`, `create-class-elf.png`, `create-alignment-thief.png`, `create-name.png`, `create-save.png` | The character-creation screens in order: race, gender, ability roll, class list (an elf's), alignment list (a thief's), name entry (15 letters typed), the finished sheet with `SAVE?` |
| `party-view-pick.png`, `party-add-list.png` | Picking a party member (`VIEW WHICH CHARACTER?`) and the `ADD CHARACTER TO PARTY` list with two characters marked |
| `modify-character.png` | `MODIFY CHARACTER`: the sheet without portrait, the score being changed in yellow |
| `icon-size.png` | The combat-icon editor after `SIZE`: `SIZE: LARGE EXIT` |

## Early-game flow (C64)

Boot: Nostalgia intro (`SPACE`), cracker's notes (`RUN/STOP`), SSI title (`SPACE`), credits with `PLAY GAME  DEMO` (`RETURN`), code-wheel prompt, then the party menu `CREATE NEW CHARACTER / ADD CHARACTER TO PARTY / LOAD SAVED GAME`.

Character creation order on the C64: race, gender, ability roll (`ROLL AGAIN / KEEP`), class (only the classes the roll qualifies for), alignment, name, `SAVE?`, portrait (`CHANGE: HEAD BODY KEEP`), combat icon (`ICON: PARTS COLOR SIZE EXIT`). Note the roll comes before the class, unlike the DOS order in the design reference. Each new character is written to the save disk at once.

Portrait editor: each `RETURN` on `HEAD` or `BODY` shows the next of 14 heads or 12 bodies, wrapping round; the first press already moves off the default. Combat-icon editor: `PARTS` offers `WEAPON HEAD EXIT` and `COLOR` offers `WEAPON BODY CAP HAIR SHIELD ARM LEG EXIT`; each opens a chooser that steps with LEFT/RIGHT, `RETURN` accepts and `SPACE` aborts. The screen shows the NEW and OLD icon in its ready and action poses. `MODIFY CHARACTER` on the party menu only edits ability scores, not the portrait or icon. `DROP CHARACTER` erases a party member from the save disk without asking.

`ADD CHARACTER TO PARTY` lists the saved characters; `RETURN` toggles a `*` on the highlighted one, `EXIT` adds the marked ones. The full party menu then offers `DROP / MODIFY / VIEW / ADD / REMOVE CHARACTER, SAVE CURRENT GAME, BEGIN ADVENTURING`.

`BEGIN ADVENTURING` starts Rolf's tour at the docks (party at 15,1). The tour moves the party through 11,2 (Temple of Tyr / docks), 5,2 (training halls), 4,3 (City Hall, entrance to the south), 1,4 (Sune's temple and the park) and ends at 0,4 facing the west gate to the Slums. During the tour the position line is hidden.

Temple guards: walking east along row 5, a step east from 9,5 brought up `THE TEMPLE GUARDS INFORM YOU THAT THE BISHOP IS NOT RECEIVING VISITORS AT THIS TIME. WHAT DO YOU DO?` with `LEAVE  FORCE YOUR WAY PAST`. `LEAVE` (the default) left the party at 11,5 in move mode. The prompt came up again on that square after `MOVE` was picked and the party turned round; which of the two brought it back was not separated. `FORCE YOUR WAY PAST` was not tried.

City Hall: 4,4 is the hallway, 4,5 is outside the clerk's office with a guarded council door to the south (entering it gives a `DO YOU LEAVE? YES NO` prompt). The clerk's office is east of 4,5. The clerk first checks for rewards, then offers three commissions: clear the Slums, clear Sokal Keep on Thorn Island, and bring in books and maps from before the fall.

Slums: entered at 15,4 through the west gate. Locked doors give `BASH PICKLOCK QUIT`. The old Rope Guild (entry south of 6,10) hides the position line; random encounters there include orcs.

Goblins at 11,2: walking 15,4 → 9,2 straight after getting the commissions (game clock about 0:28), the current party met "seedy-looking goblins" at 11,2 on every attempt, with menu `COMBAT WAIT FLEE ADVANCE`. Idling and turning on the spot did not change that. The older party took the same squares later in game time (it had wasted moves at 14,4) and met nothing there, so the encounter looks tied to the game clock rather than the dice. Not confirmed.

New characters start with no armour or bought weapons (AC 10 for an unarmoured fighter) and only their starting gold; nothing in creation or the tour equips them. A party taken from creation straight into the Slums and fought on `QUICK` lost to the goblins. Before the Slums: buy armour, shields and bows in Phlan, memorise Sleep in camp, and rest at the inn. See `../pool-of-radiance-strategy.md` for the reasoning and sources.

Combat menu: `MOVE VIEW AIM TURN QUICK DONE` for the cleric Miro, `MOVE VIEW AIM QUICK DONE` for the thief Fenn, so `TURN` is presumably turn undead, offered to clerics only; `DONE` opens `GUARD DELAY QUIT SPEED EXIT`. `QUICK` hands the current character to the computer for the rest of the fight. Do not leave a whole level-1 party on `QUICK`.

## Character creation (C64)

Observed 2026-12-01 by rolling up about 40 throwaway characters and reading some 2,700 ability scores off the roll screen. Answering `NO` at `SAVE?` discards the character and returns to `PICK RACE` without touching the save disk, which is how this was done.

Screens. All use the outer frame only; lists start on row 2 and the highlighted line is white, the rest green.

- `PICK RACE`: `DWARF ELF GNOME HALF-ELF HALFLING HUMAN EXIT` at column 2; the prompt stands three rows under the list. `PICK GENDER`: `MALE FEMALE`.
- Roll: `RACE x` and `GENDER x` on rows 2-3, the six scores on rows 5-10 with full names and the figures ending in column 16, then `ROLL AGAIN` / `KEEP` on rows 12-13.
- `PICK CLASS`: the list starts at column 1, the prompt two rows under it. `PICK ALIGNMENT`: column 2 again.
- `INPUT NAME OF CHARACTER` on row 2, the name typed on row 3 from column 2 with a block cursor; 15 characters at most, `DEL` rubs out.
- Then the sheet, without portrait, with `SAVE?` at column 28 row 13 and `YES` / `NO` on rows 15-16. `YES` writes the character to the disk and goes on to the portrait and the icon editor; afterwards the screen is back at `PICK RACE`.
- A new character is **not** in the party: after `EXIT` from `PICK RACE` the party menu still showed an empty party, and the character was in the `ADD CHARACTER TO PARTY` list.

Class lists, in menu order:

| Race | Classes offered |
|---|---|
| Human | cleric, fighter, magic-user, thief |
| Dwarf, gnome, halfling | fighter, thief, fighter/thief |
| Elf | fighter, magic-user, thief, fighter/magic-user, fighter/thief, fighter/magic-user/thief, magic-user/thief |
| Half-elf | cleric, fighter, magic-user, thief, cleric/fighter, cleric/fighter/magic-user, cleric/magic-user, fighter/magic-user, fighter/thief, fighter/magic-user/thief, magic-user/thief |

No roll seen was low enough to hide a class, so the rule that only qualifying classes are listed was not seen at work.

Alignments are listed lawful good, lawful neutral, lawful evil, neutral good, true neutral, neutral evil, chaotic good, chaotic neutral, chaotic evil. Any combination with thief loses lawful good and chaotic good; any with cleric loses true neutral; fighters and magic-users get all nine.

Starting age depends on race only: human 21, dwarf 51, elf 176, gnome 91, half-elf 41, halfling 34. Each is the first year of AD&D's "mature" age band for the race.

Ability rolls:

- Intelligence, wisdom and charisma (1,260 values, dwarf charisma left out) average 14.19, with 18 turning up 1.7% of the time and a single value under 10. That is the spread of the best of six 3d6 rolls (average 14.23, 18 at 2.7%), not of "best three of six dice" (18 at 6.2%).
- Strength and constitution run one point higher for every race (human averages 14.9 and 15.2, 18 about 12% of the time). Read as the +1 strength, +1 constitution of a mature character. Inferred from the numbers, not seen in code.
- Racial adjustments and limits match AD&D: dwarf constitution +1 (up to 19), charisma -1 (up to 16), dexterity up to 17; elf dexterity +1 (up to 19), constitution -1; halfling strength -1, dexterity +1. Female strength stops at 17 for dwarves and half-elves, 16 for elves, 15 for gnomes and 14 for halflings; male halflings stop at 17.
- Halflings reached constitution 19 three times in 90 rolls; the PC fan FAQ in `reference/Exhaustive-Game-Information/` gives their limit as 18.

What a new, unarmoured level-1 character shows:

| Value | Seen |
|---|---|
| THAC0 | cleric and fighter 20, magic-user and thief 21, a multi-class character the best of its classes; one lower with strength 17 or 18 |
| Damage | `1D2`, `1D2+1` at strength 16 and 17, `1D2+2` at 18 (a magic-user, so no percentile strength) |
| AC | 10 with dexterity 11-13, 9 with 14 and 15, 8 with 16, 7 with 17, 6 with 18. The step at 14 is one point earlier than AD&D's table (three characters) |
| Hit points | die plus constitution bonus (+1 at 15, +2 at 16; fighters +3 at 17 and +4 at 18, others stay at +2). The die itself was 9 or 10 for nine fighters, 7 or 8 for six clerics, 5 or 6 for six thieves and 4 for seven magic-users. The PC FAQ says the minimum is two thirds of the die, which is lower than anything seen here |
| Multi-class hit points | dwarf fighter/thief (con 15) 8, gnome fighter/thief (con 17) 10, halfling fighter/thief (con 14) 7, elf fighter/magic-user/thief (con 15) 7, half-elf magic-user/thief (con 16) 6: all fit "average of the classes, rounded down". Half-elf cleric/fighters do not: 9, 9, 9 (con 16) and 11 (con 18), a point or two under that rule. Not understood |
| Gold | tens of gold pieces inside the AD&D ranges: cleric 30-180, fighter 50-200, magic-user 20-80, thief 20-120. A fighter/thief had 180, so a multi-class character is not limited to its poorest class |
| Level | `LEVEL 1` also for a fighter/magic-user/thief, not `1/1/1` |

Sheet layout (text rows; the lines sit on the 8-pixel grid, one pixel higher than a glyph cell): name on row 1 in cyan; `MALE HUMAN AGE 21`, alignment and class on rows 3-5 in white; `STR` to `CHR` on rows 7-12 with `GOLD` at column 12 and its figure from column 21; `LEVEL n    EXP n` (white) on row 14; `HITPOINTS` (white) and the figure (green) on row 15; `AC` on row 17; `THACO n  DAMAGE xDy` on row 20; `OK` on row 22. The portrait box takes columns 27-39, rows 0-12, with the 88x88 picture at column 28, row 1. No movement or encumbrance line is shown for a character without equipment.

Party menu details:

- `VIEW CHARACTER` and the other commands that need a character replace the menu with the party list plus `EXIT`, the cursor line in white, and a question on the command line: `VIEW WHICH CHARACTER?`, `CHANGE CHARACTER STATS FOR ?`. The sheet opened from here offers only `VIEW: EXIT`.
- `MODIFY CHARACTER` shows the sheet without portrait and `LEFT-, RIGHT+, RETURN OR BUTTON=KEEP`; up and down pick a score (drawn in yellow), left and right change it by one. It was left without keeping.
- `ADD CHARACTER TO PARTY` lists every saved character from column 4, oldest first, with `EXIT` last and the title two rows under the list; `RETURN` puts a `*` in column 3.
- Icon editor: `SIZE` gives `SIZE: LARGE EXIT` for a small figure and `SIZE: SMALL EXIT` for a large one. A chooser's command line reads `<CR>,BUTTON TO ACCEPT, <SP> TO ABORT`. Layout: `NEW` on row 1, its two poses in columns 4-6 and 10-12 of rows 3-5, `READY ACTION` on row 6; `OLD` on row 8 with poses on rows 10-12 and labels on row 13.

## 3-D view (C64)

Measured in the 88x88 picture window (11x11 character cells; the view is built from a custom character set). Coordinates are pixels from the window's top-left corner.

- Three squares deep. A wall facing the party is a flat rectangle: 56 pixels across (x 16–71) on the far side of the party's own square, 24 across (x 32–55) one square further, 8 across (x 40–47) two squares further. Nothing is drawn beyond that.
- Squares to the side are drawn too, at the same sizes: one to either side at 56 pixels (16 visible), two at 24, five at 8. A row of far walls can fill the whole width.
- Walls along the line of sight are slanted pieces between those rectangles: x 0–15, 16–31 and 32–39 on the left, mirrored on the right. Their top edge drops one pixel per pixel (top at y = x − 1, bottom at y = 86 − x), so the view is symmetric about y = 42.5.
- Facing walls stand about two pixels higher than the slanted ones (black top line at y 13–14 for the nearest, 29–30 for the next).
- Backdrop outdoors: sky to y 41, a black line at y 42, two grey rows, ground from y 45. Row 87 is black.
- The view is flip-screen: one redraw per step or turn.
- The status line reads facing, time, position, e.g. `W 0:00 0,4`, then ` SEARCH` when searching. It is hidden during scripted sequences.

## Area view (C64)

`AREA` on the adventure menu toggles the picture window between the 3-D view and an overhead map. The manual says walking works in both; that was not checked here.

- 11x11 squares of 8x8 pixels, so only part of the 16x16 block shows. The window is centred on the party and stops at the block's edges (party at 5,3: columns 0–10; party at 11,5: columns 5–15).
- Walls are white lines two pixels thick on black, lying on the edge between two squares. Doors are not marked: a wall with a door is a plain line.
- The party is a blinking 8x8 block with no facing shown.
- An event that takes over the screen switches back to the 3-D view.

## Time (C64)

- A step costs 1 minute and turning is free (seen on every walk). The manual's 10 minutes a step with `SEARCH` on was not re-checked.
- `LOOK` took 10 minutes and printed nothing (seen once, with `SEARCH` on).
- `SEARCH` is a toggle: it prints nothing and only adds `SEARCH` to the status line.

## Controls (C64)

- Menus are navigated with the cursor keys and `RETURN`; the highlighted item is drawn in white. Letter hotkeys did not work in any menu tried (credits, portrait, party menu).
- Exploration `MOVE` mode uses `I` forward, `J` turn left, `K` turn right, `M` turn around (the bottom line says `I,J,K,M, RETURN OR BUTTON`). `RETURN` leaves move mode.
- Text entry (names, code word) takes letters normally.
- The bottom command line is a separate screen area; the text dump shows it as the last line.

## Memory map (C64 EasyFlash build)

Found with the monitor; addresses are in C64 RAM (bank `ram` in VICE's monitor).

| Address | Contents |
|---|---|
| `$C04B` / `$C04C` / `$C04D` | party x, y, facing (0 N, 1 E, 2 S, 3 W) |
| `$0400`–`$04FF` | area walls, 16x16, index y*16+x: high nibble north wall type, low nibble east |
| `$0500`–`$05FF` | high nibble south wall type, low nibble west |
| `$0600`–`$06FF` | per-cell byte: low values (01–1F) on scripted event cells, values ≥ $80 inside buildings |
| `$0700`–`$07FF` | door flags, 2 bits per side: bits 0-1 N, 2-3 E, 4-5 S, 6-7 W (non-zero = door) |
| `$CC00` / `$D000` | text screen / character set in VIC bank 3 while the menus are shown |
| `$1376` / `$1377` | code-wheel challenge: word 0–11, path 0–2 |
| `$1039` | the 12 code words, 7 bytes apart |
| `$12F7` / `$133F` | Espruar (2 chars, index w*6+2p) and Dethek (1 char, index w*3+p) glyph tables, char code = value + $3F |

A wall side is passable when its wall type is 0 or its door flag is set. In both city maps checked, east/west and north/south walls of neighbouring cells agree (228/240 and 199/240 cells; the rest are one-sided building fronts).

## Code wheel

The screen asks for the word under a path for an Espruar rune (outer ring) and a Dethek rune (inner ring). The routine is at `$11DF`.

- Word: random 0–11 from the 12 readable words of the wheel: BEWARE, COPPER, DRAGON, EFREET, FRIEND, JUNGLE, KNIGHT, NOTNOW, TEMPLE, VULCAN, WYVERN, ZOMBIE. The 24 nonsense words on the wheel (AXEIAX and so on) are never asked.
- Path: random 0–2 = dots, dots/dashes, dashes (P = 0, 12, 24).
- The method in `resources/poolradiance_codewheel.txt` holds for all 36 combinations: word number = E − (36 − D) + P, wrapped into 1–36. Use the two rune charts here to read E and D. Example 1 in that text says the Dethek letter G is 6; going by its own word list, G is 7.
- The rune letters were solved from the game's tables: all 36 challenges fit the formula with one free offset, and that offset is the one that puts both alphabets in A–Z order in the character set (Dethek A–Z at chars 57–82).
- The crack turned the answer compare at `$12D9` into a branch to the next instruction, so **this build accepts any word**. The correct word is still what the original expects; `vicectl.py codewheel` prints it from memory.
