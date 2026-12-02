# Open questions

The single list of what is not yet known or decided. Each entry says which milestone needs it and how to settle it. When one is settled, write the answer into the spec file and delete the entry here.

## To look at in the C64 game

Screens that have only been seen on DOS, or not at all. Capture them into `reference/screens/c64/` and correct the spec.

| Milestone | Question |
|---|---|
| 10 | Combat as built from the FAQ and the PC game's words, none of it seen on the C64 yet: the spell list after `CAST`, spell targeting and how an area is shown, `RANGE = n` while aiming a missile weapon, the words for casting, missing with a spell, turning undead, fleeing and a lost spell, the keys for whole-party `QUICK` and for its magic. Needs an equipped party with spells in memory and a fight with undead ([spec/combat.md](spec/combat.md)). |
| 10 | Large monsters: whether a figure two tiles high also takes up two tiles. The remake gives every figure one. |
| 10 | An attack from behind: when the game calls one, and the wording of `(FROM BEHIND)`, a backstab, a sweep, a kill outright and a death from bleeding. The remake follows the manual's rule and the PC game's words ([spec/combat.md](spec/combat.md)). Needs a fight with four or more of the party round one monster. |
| 10 | What `TARGET: NO` in `AIM` `MANUAL` offers when the target is in reach, and whether the turn still ends at 0 movement with an enemy adjacent. |
| 10 | Camp, the parts not seen yet: `CAST` with spells in memory (the list and the question whom it is for), `SCRIBE` with a scroll, `DISPLAY` with magic at work, a rest as it passes and one that is interrupted, `CANCEL` on the choice of spells, `ALTER` `DROP` and `SPEED`. Needs spells memorised at an inn ([spec/camp-and-magic.md](spec/camp-and-magic.md)). |
| 10 | How the original disk version asks for a save slot. The cartridge in use asks `SELECT SLOT: DISK EF1 EF2 EF3`, which is its own. Not answerable with this cartridge; the manual's ten letters are followed. |
| 10 | The treasure screen's `DETECT`, and what `POOL` and `SHARE` do to the coins exactly (who gets the odd ones, whether the dead take a share). |
| 10 | How the party is lined up at the start of a fight for each facing and party size. Seen once: six characters facing west in two staggered rows of three. |
| 10 | How pictures and portraits are shown by events beyond the tour, and the pictures themselves. The remake shows a monster's combat figure, large, until then. |
| 10 | What the game says when `LOOK` finds nothing, when the party gets away from an encounter, and how a list of choices (`VERTICAL MENU`) is laid out. |
| 10 | Town, the parts not seen yet: a temple and a tavern, what follows `WHO WILL PAY?` at an inn, a hall training someone who is ready and what it says, hiring, `APPRAISE`, `TAKE` and `SHARE` in a shop, the general, silver and jewellery shops' lists, and `SELL`, `ID`, `TRADE`, `DROP`, `HALVE` and `JOIN` in the item list. Needs money and experience on the test party ([spec/town.md](spec/town.md)). |
| 10 | The movement shown on the sheet of a character in heavy armour with a light load, to settle how load and armour combine. The remake takes the slower of the two. |
| 10 | What a thing the class cannot use does when `READY` is tried, and whether a bow and a sword can be readied together. The remake keeps one hand weapon and one missile weapon readied at once. |
| 9 | The wilderness view. |
| 10 | First-person view indoors: ceilings and floors, doors and archways, the wall sets of each area. Only New Phlan's streets have been measured. |
| 10 | How the battlefield is drawn from the map. One has been stitched together (`combat-goblins-battlefield.png`): an oblique view, east-west walls as horizontal runs five rows apart, north-south walls as diagonals. The width of a map square, the gap in the street's south wall and the wall pieces of each area are not known. The remake uses straight walls until then. |
| 10 | Areas where the area view is switched off. |

## Where the C64 and the FAQ differ

The remake follows the C64, but each of these rests on few samples. More samples, or a look at the C64 code, would settle them.

| Milestone | Question |
|---|---|
| 3 | THAC0 at level 1 is 21 for magic-users and thieves on the C64 sheet, 20 in the FAQ's table. Is the whole table shifted, or only level 1? Needs a character trained to level 2 or more. |
| 3 | Hit points of a new cleric/fighter and fighter/magic-user/thief. Four other class combinations fit "dice averaged, plus the best constitution bonus"; these two usually come out one point lower (table in [spec/characters.md](spec/characters.md)). Averaging per class, a penalty for spell-casters and the FAQ's level-up rule were tried and each fails on at least one combination. Needs the C64 routine read in the monitor, or cleric/fighter/magic-users and more triple-class elves rolled with `por_roll.py`. |
| 3 | Halflings reached constitution 19 on the C64; the FAQ's limit is 18. |
| 3 | The class list is said to hide classes the roll does not qualify for. No roll was low enough to show it. |
| 10 | The experience share: the remake divides the monsters' and the money's experience among those who are OK, which gives the 22 seen after the goblin fight ([spec/combat.md](spec/combat.md)); the FAQ has all six share. One fight is thin ground. Needs another fight with someone down and known treasure. |
| 10 | Six goblin guards left 84 silver, 14 each; the bestiary gives them 18. Check monsters' money as they are met. |
| 10 | Goblin guards moved 9 on the C64 and 6 in the FAQ's bestiary. Check the other monsters' movement as they are met. |

## To read in the code walk-through

`reference/faq/executable.md` describes the PC game's routines. These rules are in there and have not been read yet. The walk-through lists each routine with a line or two on what it does; it named the routines for attacks from behind, the battlefield and movement without giving their rules, so those three questions moved to the tables above.

| Milestone | Question |
|---|---|
| 10 | The computer's choices in combat: whom it attacks and how it moves. The walk-through gives the order of a turn and the choice of spell and weapon, which are built; the rest is the remake's own ([spec/combat.md](spec/combat.md), "Computer control"). Only reading the PC code itself would settle it. |
| 10 | What decided the goblins at 11,2 in the Slums: met on every walk made straight after taking the commissions, never by a party that came later. The Slums' chance is 1 in 14 a step ([spec/events.md](spec/events.md)), so a run of meetings in the same place looks scripted. |

## To decide

| Milestone | Question |
|---|---|
| 6 | Offer "memorise the same spells as last time"? The original makes the player pick again. |
| 6 | Save from camp only, as the original, or anywhere? Currently: camp only. |
| 10 | How the journal page looks on screen. For now it is a plain page of text with its number as heading. |
| 10 | Which of the original's bugs to keep (`reference/faq/bugs.md`). |
| 10 | Whether pictures, portraits and icons are redrawn in the C64 style or taken closer to the originals. |
| 11 | The modern graphics mode: what is redrawn, at what size, and how the two modes are switched. |
| 11 | Sound: the C64 game's effects and music have not been catalogued. |
| later | The title screen and intro sequence. The code wheel is left out. |
