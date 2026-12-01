# Events and encounters

Milestone 7. Not built yet.

## Events

- Every square of a map carries an event number. Stepping onto the square runs that event; `LOOK`, and a step with `SEARCH` on, run the square's search event. `[C64]` for the numbers, `[FAQ 12.3.1]` for the entry points.
- Each area has one script. A script has five entry points: moving on the map, searching a square, before the camp menu opens, when rest is interrupted, and on first entry to the area or loading a game. `[FAQ 12.3.1]`
- The original scripts are bytecode. The full instruction set is in `[FAQ 12.3.3]`, the progress flags in `[FAQ 12.4.1]`.
- What every event in every area does is written out, square by square, in `reference/faq/areas/`. That is the source the remake's events are written from.

The remake does not run the original bytecode. Events are written as data: a list of steps. `[Decision]` The steps needed follow from the original instruction set:

| Step | Original instructions it covers |
|---|---|
| print text, clear the text window, wait for a key | `PRINT`, `PRINTCLEAR`, `CLEAR BOX`, `DELAY` |
| show a picture in the picture window | `PICTURE`, `SPRITE OFF` |
| menu of choices, along the command line or as a list | `HORIZONTAL MENU`, `VERTICAL MENU` |
| ask for a number or a word | `INPUT NUMBER`, `INPUT STRING` |
| pick a party member | `WHO` |
| set, change and test flags and numbers; branch | `SAVE`, `ADD`, `COMPARE`, `IF`, `GOTO`, `ON GOTO`, `RANDOM` |
| start an encounter | `SETUP MONSTER`, `ENCOUNTER MENU`, `APPROACH`, `PARLAY`, `SURPRISE` |
| start a fight with given monsters | `LOAD MONSTER`, `COMBAT`, `CLEARMONSTERS` |
| give treasure, take money and items | `TREASURE`, `ROB`, `FIND ITEM` |
| hurt the party, cast a spell on it | `DAMAGE`, `SPELL` |
| add an NPC to the party | `ADD NPC` |
| move the party, load another area | `NEWECL`, `LOAD FILES`, `LOAD PIECES` |
| read Party Strength | `PARTYSTRENGTH` |
| refer to a journal entry | printed text |

## Encounters

An encounter shows a picture and a line of text, then the encounter menu `COMBAT WAIT FLEE ADVANCE`. `[C64]` `encounter-goblins-street.png`

- Monsters are met at a distance of 0, 1 or 2 squares. `ADVANCE` closes it by one; at distance 0 it becomes `PARLAY`. `[C64]`, `[FAQ 12.3.3]`
- `COMBAT` starts the fight (see [combat.md](combat.md)).
- `WAIT` lets the monsters choose. It avoids the fight when they are surprised and the party is not. `[FAQ 6.13.2]`
- `FLEE` compares the slowest party member with the monster's movement figure, and can only work if neither side is surprised. `[FAQ 7.10]`, `[FAQ 6.13.2]`
- Surprise is rolled before the menu and is kept through a parlay. A surprised party may be attacked at once: `YOU ARE SURPRISED BY GOBLINS`. `[FAQ 7.11.2]`

### Parlay

`PARLAY` picks one of five attitudes: `HAUGHTY SLY NICE MEEK ABUSIVE`. The character on show is the spokesman. `[Manual]`

For random encounters the outcome is: the monster's receptiveness, plus the modifier of the chosen attitude for that monster set, plus the spokesman's charisma reaction modifier, plus 1d31. Up to 99 the monsters attack; 100 to 139 they agree not to fight; 140 and over they wander off. A receptiveness of 0 is always hostile and 50 always friendly. `[FAQ 6.13.2]` Charisma modifiers: `[FAQ 7.5.6]`.

Set encounters give each attitude its own outcome in the area's script.

### Random encounters

- Each area has its own table and its own chance per step. `reference/faq/areas/`
- The number of monsters is usually Party Strength divided by a figure from the table. `[FAQ 6.13.2]`, `[FAQ 7.14]`
- Random encounters also interrupt rest (see [camp-and-magic.md](camp-and-magic.md)).
- An area is cleared when its set fights are won and a quota of random encounters is beaten, or when a particular fight is won. After that its random encounters stop. Each area's rule is in its file.

Seen on the C64: goblins met at 11,2 in the Slums on every walk made straight after taking the commissions, and never by a party that arrived later. It looks tied to the clock or to a counter, not to dice. `[C64]`, not understood.

## Treasure

After a fight, and at treasure found by an event, the treasure screen lists what is there. `[Manual]`

Seen after the goblin fight: the exploration layout with a picture of an open chest in the picture window, the roster beside it with unconscious characters' names and their 0 hit points in red, and the command line `VIEW TAKE POOL SHARE EXIT`. `[C64]` `combat-treasure.png`

- `TAKE` moves items and money to a character. `POOL` gathers the party's coins and `SHARE` deals them out evenly. `[Manual]`
- `DETECT` marks the magic items, using a Detect Magic spell. `[Manual]`
- Monsters' ordinary gear is often not listed at all. `[Manual]`
- Treasure gives experience too. A magic item with a plus is worth 400 per plus; other items have values of their own. `[FAQ 7.4]`, `[FAQ 9.3]`
- Hired NPCs take their share of money before the party sees it. `[FAQ 4.2]`
- Items, their values and where each magic item is found: `reference/faq/items.md`.

Screens `[DOS]`: `048` (open prompt), `049` (experience for treasure), `053`, `118` (item lists).

## Doors and searching

- A locked door gives `BASH PICKLOCK QUIT`. `[C64]`
- Bashing checks each character against the strength table's open-doors chance, by door difficulty. `[FAQ 7.5.1]`
- A thief can pick an easy lock only. `[FAQ 7.7.4]` Knock opens a door by magic.
- Elves and half-elves notice secret doors: 1 in 3 when searching, 1 in 6 otherwise, where a script asks. `[FAQ 7.6]`

## Journal

- The Adventurer's Journal holds numbered journal entries and tavern tales. The game prints "read journal entry N" and the player reads the text on paper. Maps and letters are given this way. Some entries are fakes. `[Manual]`
- Which entries the game uses: `reference/faq/journal-entries.md`. The text is in `reference/journal/` (local only, not in the repository).
- The remake shows the entry on screen, as a page, when the game names it, and keeps the entries already unlocked in a journal the player can open. `[Decision]`
