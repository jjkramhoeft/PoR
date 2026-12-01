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

The four map pages match the layout of the PC version's map files (`reference/faq/file-formats.md`). `por_map.py` prints them as a map; `por_walk.py` uses them to walk the party to a square.

## Save disk and save states

- `por-saves.d64` is the save disk in drive 8. Every new character is written to it at once, and `DROP CHARACTER` erases one without asking. Back the file up before dropping anyone.
- A save state holds no disk contents: the characters themselves are on the disk.
- Save states 05 to 11b hold the current test party (Brand, Miro, Ilsa, Fenn, Torg, Oswin); 12 to 14 hold an earlier party. `snapshots/index.json` has a note for each.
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
