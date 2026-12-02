# Camp and magic

Milestone 6. Built in `src/states/camp.ts`, `src/states/spellBook.ts`, `src/rules/rest.ts`, `src/rules/campMagic.ts` and `src/save/`. The camp screens were looked at on the C64 on 2026-12-02, in New Phlan from save state `07-phlan-on-your-own`, without resting (resting in the street brings the guard).

Spells as the game implements them are in `reference/faq/spells.md`: notes (8.1), every cleric spell (8.2), every magic-user spell (8.3), a summary table (8.4) and the temple spells (8.5). This file is the summary to build from.

## Encamp

`ENCAMP` on the adventure menu (`MOVE VIEW CAST AREA ENCAMP SEARCH LOOK`) opens the camp. `[C64]` `camp-menu.png`

- The exploration layout stays: a picture of a camp fire and a bedroll in the picture window, the roster beside it, `YOU SET UP CAMP...` on the second row of the text window. The status line under the roster is blank while camping. `[C64]` On DOS it reads `CAMPING`. `[DOS]` `014`
- The command line is `ENCAMP:SAVE VIEW MAGIC REST ALTER EXIT`, the prompt in green. `[C64]`
- Up and Down pick the character the commands are for, as on the adventure menu. `[C64]`

| Command | Does |
|---|---|
| `SAVE` | `SAVE GAME  EXIT`, then the slot (below) `[C64]` |
| `VIEW` | the character sheet |
| `MAGIC` | `CAST MEMORIZE SCRIBE DISPLAY REST EXIT`, with no prompt `[C64]` `camp-magic.png` |
| `REST` | the rest menu (below) |
| `ALTER` | `ALTER:ORDER DROP SPEED ICON PICS EXIT` `[C64]` `camp-alter.png` |

### Magic menu

`[C64]` unless marked.

- `CAST` with nothing in memory does nothing. With spells it lists them and casts the one picked (see "Casting outside a fight").
- `MEMORIZE` opens the book of the chosen character (below). For a character who knows no spells it does nothing. `[Decision]`
- `SCRIBE` with no scroll does nothing. Scrolls come with the item list (milestone 8); until then the command is there and idle.
- `DISPLAY` asks `DISPLAY SPELLS ON WHOM?` on the command line, with `THE WHOLE PARTY` and `EXIT` as rows under the names in the roster. It then shows a full screen headed `OSWIN IS AFFECTED BY:` with `PRESS ANY KEY TO CONTINUE`. `camp-display.png` The remake lists the names of the magic at work under the heading, and for the whole party shows a page per character. `[Decision]`
- `REST` is the same rest menu as the camp's.

### Alter menu

`[C64]` unless marked.

- `ORDER` asks `WHO TAKES POSITION #1?` on the command line, with `EXIT` as a row under the names, and goes on to the next position after each pick. `camp-alter-order.png` The remake does not let a character be placed twice and changes nothing if left early. `[Decision]`
- `DROP` takes a character out of the party. The remake asks whom and then `DROP NAME: YES NO`, and does not drop the last one. `[Decision]`; not tried on the C64, where it erases the character from the disk.
- `SPEED` is the game speed, as in a fight: `GAMESPEED (2) :SLOWER FASTER EXIT`. `[C64]` for the combat menu; the camp's was not opened.
- `ICON` opens the icon editor for the chosen character.
- `PICS` gives `PICS:CHARACTERS ON   MONSTERS ON   EXIT`; picking a word switches it between `ON` and `OFF`. The remake keeps both settings and saves them with the game, but they change nothing yet: there are no portraits in events, and the monster pictures are placeholders (milestone 10).

## Rest

- The rest menu writes `REST TIME =  0 DAYS  4 HRS 30 MINS` on the first row of the text window, with `REST  INCREASE  DECREASE  EXIT` on the command line. `[C64]` `camp-rest.png`
- The time starts at what the party needs to memorise what it has chosen: 4 hours 30 minutes for two first-level spells. `[C64]` With nothing chosen it starts at nothing. `[Decision]`
- `INCREASE` and `DECREASE` change it by 5 minutes. `[C64]` The remake also takes Page Up and Page Down for an hour and Home and End for a day. `[Decision]` The most is 99 hours. `[FAQ]` code walk-through
- While the party rests, the remake counts the time down on that row and writes `NAME HAS MEMORIZED SPELL` under it. Any key asks `STOP RESTING? YES NO`. An interruption says `THE PARTY IS RUDELY INTERRUPTED!` and breaks camp. The words are the PC game's. `[FAQ]` code walk-through; the C64's rest has not been watched.
- What interrupts a rest is the area's event for it, or else its random encounter, as in the Slums. `[FAQ 12.3.1]`, `[FAQ 6]` Only an area with neither falls back on a practice band. `[Decision]`
- Natural healing: 1 hit point for the whole party every 24 hours in camp. `[FAQ 12.6]`, `[Manual]`
- Rest can be interrupted by a random encounter. Each area sets how long the party may rest undisturbed and the chance of an interruption. `[FAQ 12.4.2]`
- Each area says where rest is safe: after a set encounter is beaten, after a number of patrols, or only once the block is cleared. The rules are with each area in `reference/faq/areas/`.
- In New Phlan the party can only rest at an inn (see [town.md](town.md)).
- Disease stops normal healing. Mummy rot slows it to 1 hit point every 10 days and blocks magical healing. `[FAQ 7.2]` Neither exists yet; they come with the monsters that cause them.
- Rest runs in ticks of 5 minutes. `[FAQ 7.3]`
- An unconscious character who gains a hit point is OK again. `[Decision]`, after `[FAQ 7.2]`
- Magic at work on the party runs down as the clock moves, in camp and on the march. `[FAQ]` code walk-through ("Advance clock")

## Memorising

`MEMORIZE` on the C64, seen with a cleric: `[C64]` `camp-memorize.png`, `camp-memorize-pick.png`, `camp-chosen-spells.png`, `camp-spells-confirm.png`

1. A full screen headed `OSWIN'S BOOK OF SPELLS` in cyan, then `1ST LEVEL` in white on the third row and the spells of that level under it, green and indented two columns. The command line is `MEMORIZE EXIT`.
2. `MEMORIZE` puts `PICK A SPELL TO MEMORIZE` on the command line, adds an `EXIT` row under the spells and highlights the first spell. Up and Down move the highlight; Return takes the spell and nothing is shown or said. `EXIT` gives the command line back.
3. `EXIT` on the command line shows `OSWIN'S CHOSEN SPELLS` with the same layout and the one command `EXIT`.
4. That asks, in a window under the list, `ARE YOU SURE ABOUT` / `YOUR CHOICE OF SPELLS?` with `CONFIRM: OKAY CANCEL`.

- A cleric with wisdom that gives two first-level spells could take two; a third Return took nothing. `[C64]` The remake counts spells in memory and spells already chosen against what the character can hold. `[Decision]`
- Seen 2026-12-02 with six level 1 characters: `[C64]`
  - The pick mode ended by itself once the character was full: the highlight went and the command line went back to `MEMORIZE EXIT`.
  - A human cleric with wisdom 18 took three Cure Light Wounds.
  - An elf fighter/magic-user took one spell. The book held `DETECT MAGIC`, `READ MAGIC`, `SHIELD` and `SLEEP`.
  - A half-elf cleric/fighter/magic-user with wisdom 18 took one cleric spell and one magic-user spell. The cleric's wisdom bonus did not show at level 1.
  - That character's book listed the cleric's first-level spells, then the magic-user's (`DETECT MAGIC` appears twice), under one `1ST LEVEL` header.
  - With the spells chosen, `MEMORIZE` showed the `CHOSEN SPELLS` list again instead of the book until the party had rested.
  - `REST` started at `REST TIME = 0 DAYS 4 HRS 45 MINS` for a party choosing eight first-level spells, at most three for one character (the cleric's three Cure Light Wounds). That is 4 hours plus 15 minutes per spell level of the busiest character, so the characters memorise side by side.
- `CANCEL` throws the new choice away and opens the book again. `[Decision]`; not tried.
- A character with both cleric and magic-user spells gets headers such as `CLERIC 1ST LEVEL`. `[Decision]`; not seen.
- Spells chosen are memorised during the next rest; choosing again before resting starts the preparation afresh. `[Decision]`

The rules: `[FAQ 8.1]`

- A spell is used up when cast and must be memorised again in camp.
- Memorising takes a base time set by the highest spell level being memorised (4 hours for levels 1-2, 6 hours for level 3) plus 15 minutes per spell level.
- Spells are learned in the order chosen. If rest is interrupted, only those finished are kept. `[Manual]`
- The game does not remember the last set of spells; the player picks them again each time. The remake does the same for now; offering "same as before" is still to be decided ([../open-questions.md](../open-questions.md)).

Spells a character can hold per level: the class tables in `[FAQ 7.7.1]` and `[FAQ 7.7.3]`. A level 1 magic-user holds one spell. Clerics get bonus spells for wisdom 13 and up. `[FAQ 7.5.3]` Intelligence gives none.

## Learning spells

- Clerics know every spell of a level as soon as they can cast that level. `[FAQ 7.7.1]`
- Magic-users start with Detect Magic, Read Magic, Shield and Sleep, add one spell of their choice per level gained, and `SCRIBE` others from scrolls. Scribing takes time like memorising. Learning never fails. `[FAQ 7.7.3]`, `[FAQ 8.1]`
- A scroll must be read with Read Magic before it can be scribed or cast. `[Manual]` Scrolls and scribing come with the item list (milestone 8).
- A multi-class elf or half-elf casts magic-user spells in any armour; a single-class magic-user cannot cast in armour. `[FAQ 7.6]`, `[FAQ 7.7.3]`

## Spell list

Level caps limit the game to cleric spells of levels 1-3 and magic-user spells of levels 1-3.

| Class and level | Spells |
|---|---|
| Cleric 1 | Bless, Curse, Cure Light Wounds, Cause Light Wounds, Detect Magic, Protection from Evil, Protection from Good, Resist Cold |
| Cleric 2 | Find Traps, Hold Person, Resist Fire, Silence 15' Radius, Slow Poison, Snake Charm, Spiritual Hammer |
| Cleric 3 | Animate Dead, Cure Blindness, Cause Blindness, Cure Disease, Cause Disease, Dispel Magic, Prayer, Remove Curse, Bestow Curse |
| Magic-user 1 | Burning Hands, Charm Person, Detect Magic, Enlarge, Reduce, Friends, Magic Missile, Protection from Evil, Protection from Good, Read Magic, Shield, Shocking Grasp, Sleep |
| Magic-user 2 | Detect Invisibility, Invisibility, Knock, Mirror Image, Ray of Enfeeblement, Stinking Cloud, Strength |
| Magic-user 3 | Blink, Dispel Magic, Fireball, Haste, Hold Person, Invisibility 10' Radius, Lightning Bolt, Protection from Evil 10' Radius, Protection from Good 10' Radius, Protection from Normal Missiles, Slow |

Range, area, duration, casting time and effect of each: the table in `[FAQ 8.4]`, with the details in 8.2 and 8.3. Restoration (cleric 7) exists on scrolls only.

## How spells work

`[FAQ 8.1]`

- Range is in combat squares. Duration is in minutes, which are combat rounds.
- An area given as a diameter of 3, 5 or 7 squares is a rounded blob around the target square; the shapes are drawn in `[FAQ 8.1]`. A wall blocks the effect.
- A buff with an area cast outside combat affects the whole party.
- A buff or debuff does not stack with itself.
- Casting outside combat takes no time. In combat, see [combat.md](combat.md).
- Spells that depend on a target's hit dice use whole numbers; for a character that is its level, the highest for a multi-class character.
- Where a spell may be cast (camp, combat, treasure screen, at a door) is given per spell in the clue book's chart. `[Manual]`

## Casting outside a fight

- `CAST` in camp and on the adventure menu lists the chosen character's spells in memory that can be cast outside a fight, on a full screen with `CAST EXIT`, as in a fight. `[Decision]`; the C64's list has not been seen.
- A spell for one creature asks `CAST SPELL ON WHOM?` with the roster. `[FAQ]` code walk-through for the words
- A spell with an area reaches the whole party; Dispel Magic only the one chosen. `[FAQ 8.1]`, `[FAQ 8.2.3]`
- The text window then says `NAME CASTS SPELL`. `[Decision]`
- Cure Light Wounds gives back 1d8 hit points. Bless, the protections and resistances, Enlarge, Strength, Haste, Invisibility, Shield-like magic and the detections stay on the character for their minutes; Enlarge and Strength show in the sheet's strength, THAC0 and damage. `[FAQ 8.2]`, `[FAQ 8.3]`
- Find Traps, Read Magic, Knock and Detect Magic only mark the character until there are traps, scrolls, locked doors by magic and magic items to work on (milestones 7 and 8). Slow Poison and Animate Dead do nothing until poison and the dead exist in play.

Spells with rules of their own in a fight:

| Spell | Rule |
|---|---|
| Sleep | diameter 3; puts 4d4 points of living creatures to sleep, counted by hit dice, no save; no effect on undead or on 6 hit dice and more `[FAQ 8.3.1]`, `[FAQ 7.9.1]` |
| Stinking Cloud | 2x2 squares with the target square at the top left, lasts 1 round per level; a save against poison decides between nausea and choking `[FAQ 8.3.2]` |
| Fireball | diameter 5 outdoors and 7 indoors; 1d6 per level, save for half; hits friends too `[FAQ 8.3.3]` |
| Lightning Bolt | starts on the target square and runs 8 squares on; a wall sends it straight back towards the caster, so it can hit twice; 1d6 per level, save for half `[FAQ 8.3.3]` |
| Hold Person | cleric: range 6, up to 3 targets; magic-user: range 12, up to 4 targets `[FAQ 8.4]` |
| Haste | doubles movement and attacks, ages each target one year `[FAQ 8.3.3]` |
| Bless | +1 to hit, +5 morale; diameter 5 `[FAQ 8.4]` |
| Enlarge | raises strength with the caster's level `[FAQ 8.3.1]` |

## Healing and the dead

- Cure Light Wounds restores 1d8 and is the only healing spell the party can cast. `[FAQ 8.4]`
- Anything else is bought at a temple (see [town.md](town.md)).
- Raise Dead always works, also on elves, and costs the character one point of constitution. `[FAQ 8.5]` The manual describes a survival roll that the game does not make.

## Saving

- The game is saved from camp only. `[FAQ 2.6]` Ten slots, lettered A to J. `[Manual]`
- On the C64, `SAVE` gives `SAVE GAME  EXIT`. The cartridge the project runs then asks `SELECT SLOT: DISK EF1 EF2 EF3`: the disk, or one of three slots in the cartridge's own flash. `[C64]` `camp-save.png`, `camp-save-slots.png` That prompt belongs to the EasyFlash release, so how the original disk version asks for its letter is not known from it.
- A saved game holds the party, the clock, the position and the state of every area. The fields the original keeps are listed in `[FAQ 12.5]`; the flags that record progress are in `[FAQ 12.4.1]`.
- The remake asks `SAVE GAME: A B C D E F G H I J EXIT` and says `GAME SAVED IN SLOT A`. It saves to the browser's storage, from camp only. `[Decision]`
- `LOAD SAVED GAME` on the start screen lists the ten slots with the leader, the size of the party and the game's day and time. `OUT TO FILE` hands a slot out as a file and `IN FROM FILE` reads one into the highlighted slot. `[Decision]`
- A saved game carries its own copy of the party, apart from the saved characters of the party menu. `[Decision]`, as the original
- A saved game is one JSON document: party, clock, area and position, the search switch, the door tables of the areas visited, the event flags, the settings and the state of the dice.
