# C64 emulator notes

Facts about the C64 build and how to drive it. What the game itself does (rules, screens, flow) is in `docs/spec/`. How to use the scripts is in `.claude/skills/run-pool-of-radiance/SKILL.md`.

The build is the EasyFlash cartridge `Pool_of_Radiance-EF-[n0].crt` (a 2021 Nostalgia release), run in VICE 3.9 as PAL.

## Boot chain

Nostalgia intro (`SPACE`), release notes (`RUN/STOP`), SSI title (`SPACE`), credits with `PLAY GAME  DEMO` (`RETURN`), the code-wheel prompt, then the party menu. Save states 01 to 04 hold these points; start from the nearest one instead of booting.

## Keys

- Menus: cursor keys and `RETURN`. Letter hotkeys do nothing (tried on the credits, the portrait editor and the party menu).
- Walking, after choosing `MOVE`: `I` forward, `J` turn left, `K` turn right, `M` turn around. The command line reads `I,J,K,M, RETURN OR BUTTON`. `RETURN` leaves move mode.
- Text entry (names, the code word) takes letters; `DEL` rubs out.
- The command line at the bottom is a separate screen area; the text dump shows it as the last line.

- Combat: Space, pressed while the computer plays a character on `QUICK`, gives that character's menu back. `QUICK` otherwise carries over into later fights.
- Combat: in `MOVE` mode the command line blinks between `MOVE/ATTACK, MOVE LEFT = n` and the turn menu without a highlight, so one read of the text screen can mislead. `RETURN` leaves `MOVE` mode; ESC does not. Outside menus the text screen's command line can also lag behind what is shown (a money list was up while it still read `TAKE: MONEY ITEMS EXIT`).
- Combat: `MOVE` and `AIM` `MANUAL` take the digits `1` to `8` for the eight directions, clockwise from north (`1` N, `2` NE, `3` E, `4` SE, `5` S, `6` SW, `7` W, `8` NW). Cursor keys and `I J K M` do nothing there. `RETURN` is the button.
- Combat messages pass quickly at the default game speed (2). `DONE`, `SPEED`, `SLOWER` up to 9 makes each message stay about 3.8 emulated seconds. Poll the screen in slices of 0.05 s at normal speed to catch them.

## Walking to places in New Phlan

- `por_walk.py X Y` stops at every event message. Shops, halls and inns are entered by walking onto their square: the arms shop at 8,11 from 7,11, the clerics' hall at 5,0 from 5,1, an inn at 2,14 from 3,14. Press `RETURN` at a message and walk on.
- A shop leaves the party on its own square when it is left; a training hall is left with `BEGIN ADVENTURING`.
- Buying changes the save state only, not the save disk.

## Saving

- `ENCAMP`, `SAVE`, `SAVE GAME` asks `SELECT SLOT: DISK EF1 EF2 EF3`. This prompt is the EasyFlash release's: `DISK` writes the saved game to the disk in drive 8 (`por-saves.d64`), the others to the cartridge's flash. Picking `DISK` saves at once, with no further question, and returns to the camp menu.
- A save changes `por-saves.d64`. Copy the file first if the disk should stay as it is, stop VICE, and copy it back.
- `por_party.choose()` does not find the `EXIT` row of roster questions such as `DISPLAY SPELLS ON WHOM?`; step to it with `DOWN` and press `RETURN`.

## Memory map

Found with the monitor. Addresses are in C64 RAM (bank `ram` in VICE's monitor).

| Address | Contents |
|---|---|
| `$C04B` / `$C04C` / `$C04D` | party x, y, facing (0 N, 1 E, 2 S, 3 W) |
| `$0400`-`$04FF` | area walls, 16x16, index y*16+x: high nibble north wall type, low nibble east |
| `$0500`-`$05FF` | high nibble south wall type, low nibble west |
| `$0600`-`$06FF` | per-square byte: low values (01-1F) on squares with a scripted event, values of $80 and over inside buildings |
| `$0700`-`$07FF` | door flags, 2 bits per side: bits 0-1 N, 2-3 E, 4-5 S, 6-7 W (non-zero = door) |
| `$CC00` / `$D000` | text screen / character set in VIC bank 3 while the menus are shown |
| `$1376` / `$1377` | code-wheel challenge: word 0-11, path 0-2 |
| `$1039` | the 12 code words, 7 bytes apart |
| `$12F7` / `$133F` | Espruar (2 characters, index w*6+2p) and Dethek (1 character, index w*3+p) glyph tables; character code = value + $3F |

| `$4D00`-`$52FF` | the party's character records, `$100` each, last roster place first (Brand `$4D00` ... Oswin `$5200` for the test party). Name at +0, the six scores at +`$14`, maximum hit points at +`$76` |
| `$5300`-`$55FF` | monster records of the current fight, same layout (`GOBLIN GUARD`, 4 hit points at +`$76`) |
| `$6B00` | working copy of the record of the creature whose turn it is; written back to its place afterwards. Its name at +0 is plain ASCII (`WREN`), the surest way to tell whose turn it is |
| `$8300`+n*`$20` | combat table, one entry per combatant: n 0-5 the party in record order, 6-7 empty, 8 and up the monsters. +`$00` state (`$01` in play, `$84` down and dying, `$85` out of play: bandaged, or surrendered), +`$0A`/+`$0B` x and y where it went down, +`$0C` `$81` for a hostile monster, +`$0E` 60 minus THAC0, +`$0F` 60 minus AC, +`$10` 60 minus AC from behind, +`$13` and +`$15` damage dice and sides, +`$17` damage bonus, +`$19` current hit points, +`$1B` movement |
| `$8B00`+n*4 | position of combatant n on the battlefield: x (0-49), y (0-24), then two more bytes; `$FF $FF` once it has left the field |

In the combat table, party entry n is roster place 5 - n for a party of six: the last on the roster is n 0. Seen 2026-12-02 with Selene (last) at n 0 and Wren (first) at n 5. A Slums random group of 18 orcs filled n 8 to 25. Battlefield squares are counted like the map: x grows to the east, y to the south, so `MANUAL` digit `3` is x+1 and `5` is y+1.

Poking +`$19` in the combat table changes a combatant's hit points at once (the info panel follows). Poking the maximum in the record turns the panel's hit-point figure yellow, as it is for a hurt character.

The four map pages match the layout of the PC version's map files (`reference/faq/file-formats.md`). `por_map.py` prints them as a map; `por_walk.py` uses them to walk the party to a square.

## Save disk and save states

- `por-saves.d64` is the save disk in drive 8. Every new character is written to it at once, and `DROP CHARACTER` erases one without asking. Back the file up before dropping anyone.
- The roster holds 12 characters; a 13th is not saved (see `docs/spec/characters.md`). On 2026-12-02 the throwaway `TEST` was dropped to make room for the playthrough party; the disk before that is kept as `por-saves.backup-before-playthrough.d64`.
- Reading the disk with `c1541` while VICE writes to it can show a half-written file (`0 ".selene" *prg`); the character loaded fine in the game.
- A save state holds no disk contents: the characters themselves are on the disk.
- Save states 05 to 11b hold the current test party (Brand, Miro, Ilsa, Fenn, Torg, Oswin); 12 to 14 hold an earlier party. 17 to 23 follow that party through the goblin fight at Slums 11,2 to the experience screen; from 19 on, hit points were poked (see the notes in the index). `snapshots/index.json` has a note for each.
- Answering `NO` at `SAVE?` in character creation throws the character away without touching the disk, which makes creation safe to study.

## Code wheel

Not part of the remake. Kept because the prompt has to be passed on every boot.

- The prompt asks for the word under one of three paths for an Espruar rune (outer ring) and a Dethek rune (inner ring). The routine is at `$11DF`.
- It picks one of 12 words (BEWARE, COPPER, DRAGON, EFREET, FRIEND, JUNGLE, KNIGHT, NOTNOW, TEMPLE, VULCAN, WYVERN, ZOMBIE) and one of 3 paths, so there are 36 challenges. The wheel's 24 nonsense words are never asked.
- This build accepts any word: the compare at `$12D9` was patched out.
- `vicectl.py codewheel` prints the right answer from memory. All 36 are in `reference/screens/c64/codewheel-answers.png`, and the rune alphabets in `codewheel-espruar.png` and `codewheel-dethek.png`.
- The wheel's rule: number the 36 wheel words in alphabetical order (letters, then digits). With E and D the numbers of the two runes' letters and P the path (0 dots, 12 dots and dashes, 24 dashes), the answer is word number E - (36 - D) + P, wrapped into 1-36.

## VICE quirks

Listed under "Speed" and "Gotchas" in the skill file.
