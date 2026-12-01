# Open questions

The single list of what is not yet known or decided. Each entry says which milestone needs it and how to settle it. When one is settled, write the answer into the spec file and delete the entry here.

## To look at in the C64 game

Screens that have only been seen on DOS, or not at all. Capture them into `reference/screens/c64/` and correct the spec.

| Milestone | Question |
|---|---|
| 4 | Combat screen in detail: monster icons, the messages in the info panel, the status line, the aiming cursor, how the acting character is marked, large monsters. Only the opening position of one fight has been captured. |
| 4 | The experience screen after a fight. |
| 5 | Spell targeting and area effects on the combat map. |
| 6 | The camp menu, `MAGIC` and its screens, `ALTER` and what it offers, the save screen. |
| 6 | Whether the C64 has ten save slots like the PC. |
| 7 | The treasure screen and the item list. |
| 7 | How pictures and portraits are shown by events beyond the tour. |
| 8 | Shop, temple, training hall, inn and tavern screens. |
| 9 | The wilderness view. |
| 10 | First-person view indoors: ceilings and floors, doors and archways, the wall sets of each area. Only New Phlan's streets have been measured. |
| 10 | Areas where the area view is switched off. |

## Where the C64 and the FAQ differ

The remake follows the C64, but each of these rests on few samples. More samples, or a look at the C64 code, would settle them.

| Milestone | Question |
|---|---|
| 3 | THAC0 at level 1 is 21 for magic-users and thieves on the C64 sheet, 20 in the FAQ's table. Is the whole table shifted, or only level 1? Needs a character trained to level 2 or more. |
| 3 | Hit points of a new cleric/fighter and fighter/magic-user/thief. Four other class combinations fit "dice averaged, plus the best constitution bonus"; these two usually come out one point lower (table in [spec/characters.md](spec/characters.md)). Averaging per class, a penalty for spell-casters and the FAQ's level-up rule were tried and each fails on at least one combination. Needs the C64 routine read in the monitor, or cleric/fighter/magic-users and more triple-class elves rolled with `por_roll.py`. |
| 3 | Halflings reached constitution 19 on the C64; the FAQ's limit is 18. |
| 3 | The class list is said to hide classes the roll does not qualify for. No roll was low enough to show it. |

## To read in the code walk-through

`reference/faq/executable.md` describes the PC game's routines. These rules are in there and have not been read yet.

| Milestone | Question |
|---|---|
| 4 | When an attack counts as "from behind". The manual's rule is in [spec/combat.md](spec/combat.md). |
| 4 | How the battlefield is built from the map around the party, and where the two sides are placed. |
| 4 | How load and armour combine into movement. The FAQ says "the greater of" the two, which reads oddly beside the armour table's "max move". |
| 5 | The computer's choices in combat: whom it attacks, how it moves, when it shoots. |
| 5 | The range bands (short, medium, long) of each missile weapon. |
| 7 | The chance of a random encounter per step in each area, and how `SEARCH` changes it. |
| 7 | What decided the goblins at 11,2 in the Slums: met on every walk made straight after taking the commissions, never by a party that came later. |

## To decide

| Milestone | Question |
|---|---|
| 6 | Offer "memorise the same spells as last time"? The original makes the player pick again. |
| 6 | Save from camp only, as the original, or anywhere? Currently: camp only. |
| 7 | How the journal page looks on screen. |
| 10 | Which of the original's bugs to keep (`reference/faq/bugs.md`). |
| 10 | Whether pictures, portraits and icons are redrawn in the C64 style or taken closer to the originals. |
| 11 | The modern graphics mode: what is redrawn, at what size, and how the two modes are switched. |
| 11 | Sound: the C64 game's effects and music have not been catalogued. |
| later | The title screen and intro sequence. The code wheel is left out. |
