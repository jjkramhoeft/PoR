# Characters

Milestone 3. Built in `src/rules/`, `src/party/`, `src/art/` and the creation, sheet, editor and party-menu states.

The C64 facts here come from rolling up about 40 throwaway characters and reading some 2,700 ability scores off the roll screen, and from 112 more characters rolled to the `SAVE?` sheet and thrown away to settle hit points, armour class and gold (both 2026-12-01). The full tables for every level are in `reference/faq/mechanics.md`, sections 7.4 to 7.7.

## The party

- Up to 6 player characters, plus 2 places for NPCs. `[Manual]`
- A new character is saved to the roster but is not in the party. It joins through `ADD CHARACTER TO PARTY`. `[C64]`
- The roster on the save disk holds 12 characters. With 12 there, a 13th could not be saved: `SAVE?` `YES` went through the portrait and icon editors and came back to `SAVE?`, over and over, until `NO` threw the character away. Dropping one made room. `[C64]` 2026-12-02
- `DROP CHARACTER` erases a party member for good, without asking. `[C64]` The remake asks `ERASE name FOR GOOD?` first, with `NO` as the default. `[Decision]`
- Loading a saved game deletes any character that had been removed from that party. `[FAQ 2.6]` The remake does not copy this. `[Decision]`

## Creation

Order: race, gender, ability roll, class, alignment, name, `SAVE?`, portrait, combat icon. `[C64]`

All creation screens use the outer frame only. Lists start on row 2; the highlighted line is white, the rest green. `[C64]`

| Step | Screen |
|---|---|
| Race | `PICK RACE`: `DWARF ELF GNOME HALF-ELF HALFLING HUMAN EXIT` at column 2, the prompt three rows under the list |
| Gender | `PICK GENDER`: `MALE FEMALE` |
| Roll | `RACE x` and `GENDER x` on rows 2-3, the six scores on rows 5-10 with full names and figures ending in column 16, `ROLL AGAIN` / `KEEP` on rows 12-13 |
| Class | `PICK CLASS`: the list starts at column 1, the prompt two rows under it |
| Alignment | `PICK ALIGNMENT`: column 2 |
| Name | `INPUT NAME OF CHARACTER` on row 2, the name on row 3 from column 2 with a block cursor; 15 characters at most |
| Save | the sheet without portrait, `SAVE?` at column 28 row 13, `YES` / `NO` on rows 15-16 |

`NO` at `SAVE?` throws the character away and returns to `PICK RACE`. `YES` saves it and goes on to the portrait and the icon editor, then back to `PICK RACE`. `[C64]`

Captures: `create-race.png`, `create-gender.png`, `create-roll.png`, `create-class-elf.png`, `create-alignment-thief.png`, `create-name.png`, `create-save.png`.

### Ability scores

- Each score is the best of six rolls of 3d6. Intelligence, wisdom and charisma averaged 14.19 over 1,260 values, with 18 turning up 1.7% of the time and a single value under 10. `[C64]`, inferred from the spread.
- Strength and constitution run one point higher for every race. Read as the +1 strength, +1 constitution of a "mature" character. `[C64]`, inferred.
- Racial adjustments: dwarf constitution +1, charisma -1; elf dexterity +1, constitution -1; halfling strength -1, dexterity +1. `[C64]`, `[FAQ 7.6]`
- Racial limits are in `[FAQ 7.6]`. Seen on the C64: female strength stops at 17 for dwarves and half-elves, 16 for elves, 15 for gnomes, 14 for halflings; male halflings stop at 17.
- A fighter with strength 18 rolls a percentile for exceptional strength. `[FAQ 7.5.1]` So does a multi-class character with a fighter class: seen on half-elf cleric/fighters and an elf fighter/magic-user/thief. `[C64]`
- Difference: halflings reached constitution 19 three times in 90 rolls on the C64; the FAQ gives 18 as their limit. The remake follows the C64.
- Minimum scores for a class are checked only when the character is rolled. `[FAQ 7.5]`

### Races and classes

Class lists, in menu order. `[C64]`

| Race | Classes offered |
|---|---|
| Human | cleric, fighter, magic-user, thief |
| Dwarf, gnome, halfling | fighter, thief, fighter/thief |
| Elf | fighter, magic-user, thief, fighter/magic-user, fighter/thief, fighter/magic-user/thief, magic-user/thief |
| Half-elf | cleric, fighter, magic-user, thief, cleric/fighter, cleric/fighter/magic-user, cleric/magic-user, fighter/magic-user, fighter/thief, fighter/magic-user/thief, magic-user/thief |

- The manual says only the classes the roll qualifies for are listed. No roll seen was low enough to hide one. `[C64]`
- A class needs 9 in its prime score: wisdom for clerics, strength for fighters, intelligence for magic-users, dexterity for thieves. `[FAQ 7.7]`
- Starting age depends on race only: human 21, dwarf 51, elf 176, gnome 91, half-elf 41, halfling 34. `[C64]`

### Alignment

Listed lawful good, lawful neutral, lawful evil, neutral good, true neutral, neutral evil, chaotic good, chaotic neutral, chaotic evil. Any class combination with thief loses lawful good and chaotic good; any with cleric loses true neutral; fighters and magic-users get all nine. `[C64]`

### What a new character starts with

Level 1, unarmoured, as shown on the C64 sheet. `[C64]`

| Value | Rule |
|---|---|
| THAC0 | cleric and fighter 20, magic-user and thief 21; a multi-class character gets the best of its classes; one lower with strength 17 or 18, also with `18(5)` and `18(24)`; two lower with `18(59)` to `18(72)` |
| Damage | `1D2`, `1D2+1` at strength 16 and 17, `1D2+2` at 18 |
| AC | 10 with dexterity 11-13, 9 with 14 and 15, 8 with 16, 7 with 17, 6 with 18 and with an elf's 19 |
| Hit points | one hit die plus the constitution bonus: +1 at 15, +2 at 16; fighters +3 at 17 and +4 at 18, others stay at +2 |
| Hit die | cleric d8, fighter d10, magic-user d4, thief d6. The first die never came up low in 60 single-class characters: 9 or 10 for 21 fighters, 7 or 8 for 16 clerics, 5 or 6 for 12 thieves, 4 for 11 magic-users. The lower figure is the usual one: 9 for all of the last 12 fighters, 7 for 9 of the last 10 clerics |
| Multi-class hit points | the classes' dice averaged, rounded down, plus the best constitution bonus among the classes in full (see below) |
| Gold | tens of gold pieces: cleric 30-180, fighter 50-200, magic-user 20-80, thief 20-120. A multi-class character rolls as its richest class |
| Level | `LEVEL 1`, also for a multi-class character |
| Equipment | none: no armour and no weapons |
| Spells | a magic-user knows Detect Magic, Read Magic, Shield and Sleep `[FAQ 7.7.3]` |

Differences from the FAQ, where the remake follows the C64:

- THAC0 at level 1 is 20 for every class in the FAQ; the C64 sheet shows 21 for magic-users and thieves.
- The dexterity bonus to AC starts at 15 in the FAQ; the C64 gave AC 9 at dexterity 14 to all 22 characters rolled with it.
- The FAQ puts the lowest first-level hit die at two thirds of the die; every C64 roll was higher than that.
- The FAQ averages a multi-class character's starting gold. On the C64 all 80 multi-class characters had a multiple of ten, and fighter/magic-user/thieves had up to 190 and fighter/magic-users up to 160, more than an average of their classes can reach.

### Multi-class hit points

80 multi-class characters were rolled on the C64. "Before constitution" is the hit points less the best constitution bonus among the classes; "dice" is the average of the usual single-class dice (cleric 7, fighter 9, magic-user 4, thief 5), rounded down. `[C64]`

| Classes | Dice | Seen before constitution |
|---|---|---|
| Fighter/thief | 7 | 7 in 14 of 14 |
| Fighter/magic-user | 6 | 6 in 7 of 8, 7 once |
| Magic-user/thief | 4 | 4 in 7 of 8, 5 once |
| Cleric/magic-user | 5 | 5 in 6 of 8, 6 twice |
| Cleric/fighter | 8 | 7 in 24 of 30, 8 twice, 9 four times |
| Fighter/magic-user/thief | 6 | 5 in 10 of 12, 6 twice |

- The constitution bonus is not averaged. Fighter/thieves had 7, 8, 9, 10 and 11 hit points at constitution 14 and below, 15, 16, 17 and 18: the fighter's bonus in full. Cleric/fighters ran the same way from 7. Magic-user/thieves and cleric/magic-users stopped at +2.
- The first four rows are the rule the remake uses. The odd higher figure is a die that came up at its top.
- Cleric/fighters and fighter/magic-user/thieves came out one point under the rule most of the time. No rule tried explains all six rows; see [../open-questions.md](../open-questions.md). The remake gives these two combinations a point more than the C64 usually does.

## Levels and experience

- Experience needed per level, spells per level, thief skills and hit dice: `[FAQ 7.7]`.
- Level caps in this game: cleric 6, fighter 8, magic-user 6, thief 9. `[FAQ 7.7]`
- Racial caps depend on the prime score. Fighter: dwarf 9, elf 7, half-elf 8 with strength 18, one lower at 17 and two lower at 16 or less; gnome and halfling 6 with strength 18. Magic-user: elf 11, half-elf 8 with intelligence 18. Cleric: half-elf 5. Thieves have no racial cap. `[FAQ 7.7]`
- A multi-class character splits experience evenly between its classes, rounded down, also after one class is capped. `[FAQ 7.4]`
- A single-class character with 16 or more in its prime score earns 10% more experience. `[FAQ 7.4]` The manual says 15.
- Gaining a level needs the experience, 1,000 gold and a visit to that class's training hall (see [town.md](town.md)).
- Only one level is gained per class at a time. Surplus experience is cut to 1 point short of the level after. `[FAQ 7.4]`
- Hit points on a new level: roll the class's die, add the constitution bonus of every class the character has, divide by the number of classes rounding down, at least 1. `[FAQ 7.4]`

## Character sheet

Layout in text rows; the lines sit on the 8-pixel grid, one pixel higher than a glyph cell. `[C64]`

- Row 1: the name, in cyan.
- Rows 3-5: `MALE HUMAN AGE 21`, alignment, class, in white.
- Rows 7-12: `STR` to `CHR`, with `GOLD` at column 12 and its figure from column 21. `[C64]` A character with other kinds of money gets a row for each, in the same two columns, from row 7 down. `[Decision]`; only gold has been seen.
- Row 14: `LEVEL n    EXP n`, in white.
- Row 15: `HITPOINTS` in white, the figure in green.
- Row 17: `AC`.
- Row 20: `THACO n  DAMAGE xDy`.
- Row 22: `OK` (the status).
- The portrait box takes columns 27-39, rows 0-12, with the 88x88 picture at column 28, row 1.
- A character without equipment shows no movement or encumbrance line.
- A fighter with exceptional strength shows it as `18(72)`, and a percentile under ten without a leading zero: `18(5)`. `[C64]`

`MODIFY CHARACTER` shows the sheet without the portrait and `LEFT-, RIGHT+, RETURN OR BUTTON=KEEP`. Up and down pick a score, drawn in yellow; left and right change it by one. It changes ability scores only. `[C64]` It is allowed only before the character's first level-up. `[Manual]`

Seen raising every score as far as it goes, for six characters (2026-12-02): `[C64]`

- Each score stops at the racial maximum: 18 for a human woman's strength, 19 for an elf's dexterity, 18 elsewhere.
- A fighter's strength runs on through the percentiles one step per press, up to 18(75) for an elf and 18(90) for a half-elf.
- Below the scores, `HITPOINTS` can be picked too, but left and right do not change it. Raising constitution raised hit points, by the constitution bonus: a cleric went from 7 to 9 with CON 14 to 18.
- AC on the sheet follows the new dexterity only after `KEEP`.

Captures: `party-sheets.png`, `modify-character.png`.

## Portrait editor

`CHANGE: HEAD BODY KEEP`. Each `RETURN` on `HEAD` or `BODY` shows the next of 14 heads or 12 bodies, wrapping round. The first press already moves off the default. `[C64]`

Captures: `portrait-heads.png`, `portrait-bodies.png`. The remake draws its own heads and bodies in code (`src/art/portraits.ts`). `[Decision]`

## Combat icon editor

`ICON: PARTS COLOR SIZE EXIT`. `[C64]`

- `PARTS` offers `WEAPON HEAD EXIT`. The weapon loop has 35 parts.
- `COLOR` offers `WEAPON BODY CAP HAIR SHIELD ARM LEG EXIT`. Body colours seen: blue, black, white, red, cyan, purple, green.
- `SIZE` gives `SIZE: LARGE EXIT` for a small figure and `SIZE: SMALL EXIT` for a large one.
- Each choice opens a chooser that steps with left and right; `RETURN` accepts, `SPACE` aborts. Its command line reads `<CR>,BUTTON TO ACCEPT, <SP> TO ABORT`.
- Layout: `NEW` on row 1, its two poses in columns 4-6 and 10-12 of rows 3-5, `READY ACTION` on row 6; `OLD` on row 8 with poses on rows 10-12 and labels on row 13.
- An icon has two poses, ready and action.

Captures: `icon-weapons.png`, `icon-body-colours.png`, `icon-size.png`, `combat-party-icons.png`. The remake draws its own icons (`src/art/icons.ts`). `[Decision]`

Every character gets a portrait and icon of its own that fit its race, gender and class, so six characters can be told apart (`src/art/looks.ts`). `[Decision]`

## Party menu

`[C64]`

- Empty party: `CREATE NEW CHARACTER`, `ADD CHARACTER TO PARTY`, `LOAD SAVED GAME`.
- With a party: `DROP`, `MODIFY`, `VIEW`, `ADD` and `REMOVE CHARACTER`, `SAVE CURRENT GAME`, `BEGIN ADVENTURING`.
- `VIEW CHARACTER` and the other commands that need a character replace the menu with the party list plus `EXIT` and ask on the command line: `VIEW WHICH CHARACTER?`, `CHANGE CHARACTER STATS FOR ?`. The sheet opened from here offers only `VIEW: EXIT`.
- `ADD CHARACTER TO PARTY` lists every saved character from column 4, oldest first, with `EXIT` last and the title two rows under the list. `RETURN` puts a `*` in column 3; `EXIT` adds the marked ones.

Captures: `party-view-pick.png`, `party-add-list.png`.

## Money and weight

- Coins: 200 copper = 20 silver = 2 electrum = 1 gold = 1/5 platinum. Gems and jewellery also count as money. `[Manual]`
- Everything carried has a weight in coins. A character carries up to the limit for its strength at full movement (12), and up to 988 coins more at reduced movement: 9, 6 or 3. `[FAQ 7.10]`, table in `[FAQ 7.5.1]`
- Body armour sets a highest movement of its own: 12 for leather and padded, 9 for studded, ring, chain and banded, 6 for scale, splint and plate. `[FAQ 9.2.2]` The slower of load and armour applies. `[Decision]` The FAQ says "the greater of" the two, and the code walk-through names the two routines without saying how they combine (see [../open-questions.md](../open-questions.md)).
- A character has a pack of things carried (`items`), gold, and a purse for the other kinds of money (`src/rules/money.ts`). Both count towards its load. Things come into the pack on the treasure screen and in shops.
- What a character fights with (`gear`: a hand weapon, something to shoot with its ammunition, one armour, a shield) is worked out from the things marked as readied in the pack. The sheet takes AC, damage and movement from it. The practice fight still lends a `gear` directly to characters with nothing readied. `[Decision]`

### The list of things

`[C64]` `sheet-items-menu.png`, `items-list.png`, `items-readied.png`, `sheet-with-item.png`, seen in a shop

- The sheet's command line is `VIEW:ITEMS TRADE DROP EXIT` for a character with something; for one with nothing it was `VIEW: EXIT`.
- `ITEMS` opens a full screen: the name, a header `EQUIPPED ITEM` in white, and a row for each thing with `YES` or `NO` before its name (` NO  QUARTER STAFF`). The command line is `READY TRADE DROP HALVE JOIN SELL ID EXIT`.
- `READY` puts a highlight on the list, with an `EXIT` row under it, and leaves the command words up with none lit. Return turned `NO` into `YES`; the highlight stayed.
- With a quarter staff readied the sheet names it on the row above `THACO` and shows `DAMAGE 1D6`.
- Money is listed at column 11 with the amounts from column 20: `PLATINUM 23` above `GOLD 4`.

Built (`src/states/items.ts`), with these choices: `[Decision]`

- `SELL` and `ID` show in shops only. `USE` is not built: there is nothing to use until magic items, potions and scrolls exist (milestone 10).
- Every command works like `READY`: a highlight, Return applies it, `EXIT` gives the command line back.
- Readying one thing puts away whatever was readied of the same kind: one hand weapon, one missile weapon, one armour, one shield, one pile of each kind of ammunition. A shield does nothing beside a two-handed weapon. A bow shoots the arrows that are readied, a crossbow quarrels; a sling needs none; darts and javelins are thrown from their own pile.
- A thing the character's classes do not allow is not readied, and nothing is said. Fighters use everything; clerics club, flail, hammer, mace and staff with any armour; magic-users dagger, darts and staff and no armour or shield; thieves club, dagger, darts, short bow, sling and the one-handed swords, leather armour and a shield. `[FAQ 7.7]`
- `TRADE` asks `TRADE WITH WHOM?` with the other members' names. `DROP` drops at once. `HALVE` makes two piles of one and `JOIN` one pile of all of a kind.
- `SELL` asks `SELL FOR n GOLD: YES NO`: half the value, a twentieth for arrows and quarrels. `[FAQ 9.1]`
- `ID` does nothing yet.
- The sheet's `TRADE` and `DROP` are for money: whom (for `TRADE`), which kind, how much. Their screens are laid out like the treasure screen's list of money; the C64's have not been opened.
- The sheet lists every kind of money a character has, dearest first.
- A character holds at most 16 items. `[FAQ 7.10]`
- Weapons, armour and prices: `reference/faq/items.md`.
