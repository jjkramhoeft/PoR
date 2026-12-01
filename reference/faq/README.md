# Exhaustive Game Information (Stephen S. Lee)

"AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information", version 2.00 (April 2, 2026), by Stephen S. Lee (ssjlee9@gmail.com). Licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): it may be redistributed and adapted with credit, not for commercial gain.

It is written for PC version 1.3. The author says it is mostly accurate for the other computer versions and not for the NES version. Where the C64 game is seen to behave differently, the C64 wins (see `docs/spec/`).

This folder is that document split by chapter so each part can be read on its own. The text of every kept section is unchanged; only a credit line was added at the top of each file. Do not edit these files: write findings and corrections in `docs/spec/`.

## Files

Section numbers are the FAQ's own, so "FAQ 7.11.3" is section 7.11.3 in `mechanics.md`.

| File | Sections | Holds |
|---|---|---|
| `about.md` | 0, 1.1, 15.1, 15.5 | ten frequent questions, what the document is, its references, legal notice |
| `interface-notes.md` | 2.6 | how the PC interface behaves: movement, search, saving, combat commands, distance |
| `party-and-tactics.md` | 3.1, 3.2, 4, 5 | party advice, equipment, NPCs, training, tactics, tips for specific enemies |
| `areas/01-maps-introduction.md` | 6.1 | how to read the maps and the encounter notes |
| `areas/02-…` to `areas/25-…` | 6.2 to 6.25 | one file per area: overview, map, every event, encounter, treasure and reward. The file number is the FAQ subsection (6.3 is `03-slums.md`) |
| `mechanics.md` | 7 | hit points and status, time, experience, statistics, races, classes, THAC0, armour class, damage, saving throws, encumbrance, combat arena, surprise, initiative, turning undead, morale, party strength |
| `spells.md` | 8 | every spell as the game implements it, the spell summary, temple spells |
| `items.md` | 9 | weapons, armour, other items, magic items, random treasure, where the magic items are |
| `bestiary.md` | 10 | statistics of every creature and NPC |
| `file-formats.md` | 12.1, 12.2, 12.5 | program overview, file manifest, DAX archives, creature, effect, item, map, spell and image formats, save file |
| `scripts.md` | 12.3, 12.4 | the event script language: variables, opcodes, flag list, addresses |
| `executable.md` | 12.6 | annotated walk through the DOS executable and overlay code, and the data segment |
| `bugs.md` | 13 | technical, scripting and adaptation bugs, odd programming decisions |
| `journal-entries.md` | 14.1 | which journal entries the game uses |

## Left out

Sections with nothing for the remake: where to get the game (1.2), running it in emulators and transferring characters (2.1 to 2.5, 2.7, 2.8), parties for later games and for hackers (3.3, 3.4), interface and bug abuse (11), novelisation, historical accuracy and criticism (14.2 to 14.4), version history, acknowledgments and wish list (15.2 to 15.4), the table of contents, and the appendix of passages that only appeared in the older v1.50.

The complete single-file version is in git history: `reference/Exhaustive-Game-Information/PoR-Exhaustive-Game-Information.md` at commit `8aba707`.
