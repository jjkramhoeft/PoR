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

## Early-game flow (C64)

Boot: Nostalgia intro (`SPACE`), cracker's notes (`RUN/STOP`), SSI title (`SPACE`), credits with `PLAY GAME  DEMO` (`RETURN`), code-wheel prompt, then the party menu `CREATE NEW CHARACTER / ADD CHARACTER TO PARTY / LOAD SAVED GAME`.

Character creation order on the C64: race, gender, ability roll (`ROLL AGAIN / KEEP`), class (only the classes the roll qualifies for), alignment, name, `SAVE?`, portrait (`CHANGE: HEAD BODY KEEP`), combat icon (`ICON: PARTS COLOR SIZE EXIT`). Note the roll comes before the class, unlike the DOS order in the design reference. Each new character is written to the save disk at once.

Portrait editor: each `RETURN` on `HEAD` or `BODY` shows the next of 14 heads or 12 bodies, wrapping round; the first press already moves off the default. Combat-icon editor: `PARTS` offers `WEAPON HEAD EXIT` and `COLOR` offers `WEAPON BODY CAP HAIR SHIELD ARM LEG EXIT`; each opens a chooser that steps with LEFT/RIGHT, `RETURN` accepts and `SPACE` aborts. The screen shows the NEW and OLD icon in its ready and action poses. `MODIFY CHARACTER` on the party menu only edits ability scores, not the portrait or icon. `DROP CHARACTER` erases a party member from the save disk without asking.

`ADD CHARACTER TO PARTY` lists the saved characters; `RETURN` toggles a `*` on the highlighted one, `EXIT` adds the marked ones. The full party menu then offers `DROP / MODIFY / VIEW / ADD / REMOVE CHARACTER, SAVE CURRENT GAME, BEGIN ADVENTURING`.

`BEGIN ADVENTURING` starts Rolf's tour at the docks (party at 15,1). The tour moves the party through 11,2 (Temple of Tyr / docks), 5,2 (training halls), 4,3 (City Hall, entrance to the south), 1,4 (Sune's temple and the park) and ends at 0,4 facing the west gate to the Slums. During the tour the position line is hidden.

City Hall: 4,4 is the hallway, 4,5 is outside the clerk's office with a guarded council door to the south (entering it gives a `DO YOU LEAVE? YES NO` prompt). The clerk's office is east of 4,5. The clerk first checks for rewards, then offers three commissions: clear the Slums, clear Sokal Keep on Thorn Island, and bring in books and maps from before the fall.

Slums: entered at 15,4 through the west gate. Locked doors give `BASH PICKLOCK QUIT`. The old Rope Guild (entry south of 6,10) hides the position line; random encounters there include orcs.

Goblins at 11,2: walking 15,4 → 9,2 straight after getting the commissions (game clock about 0:28), the current party met "seedy-looking goblins" at 11,2 on every attempt, with menu `COMBAT WAIT FLEE ADVANCE`. Idling and turning on the spot did not change that. The older party took the same squares later in game time (it had wasted moves at 14,4) and met nothing there, so the encounter looks tied to the game clock rather than the dice. Not confirmed.

New characters start with no armour or bought weapons (AC 10 for an unarmoured fighter) and only their starting gold; nothing in creation or the tour equips them. A party taken from creation straight into the Slums and fought on `QUICK` lost to the goblins. Before the Slums: buy armour, shields and bows in Phlan, memorise Sleep in camp, and rest at the inn. See `../pool-of-radiance-strategy.md` for the reasoning and sources.

Combat menu: `MOVE VIEW AIM TURN QUICK DONE` for the cleric Miro, `MOVE VIEW AIM QUICK DONE` for the thief Fenn, so `TURN` is presumably turn undead, offered to clerics only; `DONE` opens `GUARD DELAY QUIT SPEED EXIT`. `QUICK` hands the current character to the computer for the rest of the fight. Do not leave a whole level-1 party on `QUICK`.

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
