# Specification

What the browser game must do to be Pool of Radiance. One file per topic, in milestone order. A file is brought up to date before its milestone starts and corrected whenever the original turns out to behave differently.

| File | Milestone | Covers |
|---|---|---|
| [screens.md](screens.md) | 1 | palette, font, frame, the three layouts, the command line, controls |
| [exploration.md](exploration.md) | 2 | map blocks, the first-person view, the area view, the game clock |
| [characters.md](characters.md) | 3 | creation, races, classes, the character sheet, portrait and icon editors, the party menu |
| [combat.md](combat.md) | 4, 5 | the combat screen, initiative, movement, attacks, damage, dying, morale, fleeing, computer control |
| [camp-and-magic.md](camp-and-magic.md) | 6 | encamp, rest, memorising, spells, healing, saving |
| [events.md](events.md) | 7 | event scripts, encounters, parlay, treasure, the journal |
| [town.md](town.md) | 8 | the council clerk and commissions, shops, temples, training halls, inns, taverns, hirelings |
| [wilderness.md](wilderness.md) | 9 | the overland map, travel, lairs and sites |
| [areas.md](areas.md) | 10 | the list of areas, the order they are built in, what each needs |

Unknowns are collected in [../open-questions.md](../open-questions.md), not scattered through these files.

## Where a statement comes from

Every rule names its source in square brackets.

| Mark | Meaning |
|---|---|
| `[C64]` | Seen in the C64 game running in VICE. The captures are in `reference/screens/c64/`. |
| `[FAQ 7.11.3]` | Section 7.11.3 of the Exhaustive Game Information in `reference/faq/`. It describes the PC version 1.3 and is drawn from the game's code and data. |
| `[Manual]` | SSI's rule book, Adventurer's Journal or clue book. It says what SSI printed, which is not always what the program does. |
| `[DOS]` | Measured from a DOS screenshot in `reference/screens/dos/`. A stand-in until the same screen is captured on the C64. |
| `[Decision]` | Our choice for the remake, where it differs from the original or the original does not settle it. |

## Which source wins

1. `[C64]` beats everything: the remake follows the C64 game.
2. `[FAQ]` beats `[Manual]`: it describes what the code does.
3. `[DOS]` is used for looks only, and only where there is no C64 capture yet.

When two sources disagree, the file states both and says which one the game follows.
