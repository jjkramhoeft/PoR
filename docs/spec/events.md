# Events and encounters

Milestone 7. Built in `src/events/` (scripts and their runner), `src/states/explore.ts` (the events' side of the screen), `src/states/treasure.ts` and `src/rules/money.ts`. The treasure screen was gone through on the C64 on 2026-12-02 from save state `23-combat-goblins-experience`.

## Events

- Every square of a map carries an event number. Stepping onto the square runs that event; `LOOK`, and a step with `SEARCH` on, run the square's search event. `[C64]` for the numbers, `[FAQ 12.3.1]` for the entry points.
- Each area has one script. A script has five entry points: moving on the map, searching a square, before the camp menu opens, when rest is interrupted, and on first entry to the area or loading a game. `[FAQ 12.3.1]`
- The original scripts are bytecode. The full instruction set is in `[FAQ 12.3.3]`, the progress flags in `[FAQ 12.4.1]`.
- What every event in every area does is written out, square by square, in `reference/faq/areas/`. That is the source the remake's events are written from.

The remake does not run the original bytecode. Events are written as data: a list of steps (`src/events/script.ts`), gone through by one runner (`src/events/runner.ts`). `[Decision]` The steps follow from the original instruction set:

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

How the remake's steps are named, and what is not built yet:

| Step | Does |
|---|---|
| `text`, `pause`, `picture` | text in the window under the picture (paged, `PRESS <RETURN> OR BUTTON TO CONTINUE`), a wait for Return, a picture in the picture window |
| `menu`, `ask` | a choice along the command line or, with `vertical`, as a list in the text window; `YES NO` |
| `set`, `add`, `if` | flags are named and hold numbers; tests are on flags, a chance "n in m", SEARCH being on, the facing, who is in the party, what it carries, and `all`, `any`, `not` of these |
| `encounter` | the encounter menu and what follows (below) |
| `combat` | a fight with no menu before it |
| `treasure` | the treasure screen |
| `damage` | dice of damage to everyone, the leader or one at random, halved by a saving throw if one is named |
| `experience` | experience to everyone who is OK |
| `journal` | a journal entry or tavern tale (below) |
| `move`, `back` | put the party on another square or in another area; step back to where it came from |
| `call`, `stop` | run another event of the area; end the event |
| `shop`, `temple`, `training`, `inn` | open a place of business (see [town.md](town.md)) and go on when the party leaves it |
| `pay` | ask `WHO WILL PAY?` and take a price in gold |
| `rob`, `wager`, `tale` | theft, a bet by the leader, a tavern tale |

A `menu` option may carry a test and is then only offered while it holds; the clerk's list of commissions is made that way. A test `daytime` is true from 0:00 to 14:00, when shops and City Hall are open. `[FAQ 7.3]`

Numbers in a script can be plain, a flag's value, a dice roll, or a share of Party Strength, which the original scales its encounters by. `[FAQ 7.14]`

- An area's events are: its scripts by name; the squares that set them off, each `enter` or `search`; its random encounters; an entry event; and an event for an interrupted rest. Of the original's five entry points, "before the camp menu opens" has no counterpart yet: where resting is allowed is still a setting of the area. `[FAQ 12.3.1]`
- Stepping onto a square runs its `enter` event, then its `search` event if `SEARCH` is on. `LOOK` runs the `search` event and takes ten minutes; with nothing there it says `YOU LOOK AROUND AND FIND NOTHING.` `[C64]` for the triggers, our words for the message
- Not built: asking for a word, picking a party member for anything but paying, casting a spell on the party, an NPC joining by the story, and treasure by the original's numbered lists and random magic items (milestone 10).
- An event cannot be left with Escape, and walking waits until it is over. `[Decision]`

## Encounters

An encounter shows a picture and a line of text, then the encounter menu `COMBAT WAIT FLEE ADVANCE`. `[C64]` `encounter-goblins-street.png`

Built as the `encounter` step. A script gives the monsters and their number, the distance, a line of text for each distance, the modifiers to surprise, what the monsters do in answer to each command, the movement needed to get away, their morale, what each way of speaking leads to, treasure, and the steps that follow a win, a flight and the monsters' leaving. `[FAQ 12.3.3]` for the parts

- Until pictures are made, the picture is the first monster's combat figure, drawn large. `[Decision]`
- Where the script does not say, the monsters fight when attacked or waited for, let the party come closer, and will hear it out. `[FAQ 6.13.2]`, `[Decision]`
- A fight that follows starts with the sides as far apart as the menu left them, and with the surprised side slow in the first round. `[FAQ 12.3.3]`
- `A BATTLE BEGINS` stands in the text window for a moment before the combat screen opens. `[C64]`
- After a won fight come the experience screen and the treasure screen, then the script's own steps. A lost fight ends with the party's destruction and the start screen. `[C64]` for the order, `[Decision]` for the return

- Monsters are met at a distance of 0, 1 or 2 squares. `ADVANCE` closes it by one; at distance 0 it becomes `PARLAY`. `[C64]`, `[FAQ 12.3.3]`
- `COMBAT` starts the fight (see [combat.md](combat.md)).
- `WAIT` lets the monsters choose. It avoids the fight when they are surprised and the party is not. `[FAQ 6.13.2]` They then leave with `THE MONSTERS FLEE.` `[FAQ]` code walk-through
- `FLEE` compares the slowest party member with the monster's movement figure, and can only work if neither side is surprised. `[FAQ 7.10]`, `[FAQ 6.13.2]`
- Surprise is rolled before the menu and is kept through a parlay. A surprised party may be attacked at once: `YOU ARE SURPRISED BY GOBLINS`. `[FAQ 7.11.2]`

### Parlay

`PARLAY` picks one of five attitudes: `HAUGHTY SLY NICE MEEK ABUSIVE`. The character on show is the spokesman. `[Manual]`

For random encounters the outcome is: the monster's receptiveness, plus the modifier of the chosen attitude for that monster set, plus the spokesman's charisma reaction modifier, plus 1d31. Up to 99 the monsters attack; 100 to 139 they agree not to fight; 140 and over they wander off. A receptiveness of 0 is always hostile and 50 always friendly. `[FAQ 6.13.2]` Charisma modifiers: `[FAQ 7.5.6]`.

Set encounters give each attitude its own outcome in the area's script. In the remake each attitude has its own list of steps; `fight` and `leave` inside them stand for "it comes to blows after all" and "the monsters go their way". An attitude the script has no answer to leads to a fight. `[Decision]` The formula above is there for scripts to use (`parleyOutcome`).

### Random encounters

- Each area has its own table and its own chance per step, greater with `SEARCH` on: in the Slums' streets 1 in 14, and 4 in 14 more while searching. `[FAQ 6]`, `reference/faq/areas/`. The remake gives an area a chance "n in m" with an addition for searching, an event to run, and a counter flag with a quota after which nothing more is met.
- A random encounter is only rolled for on a square with no event of its own. `[Decision]`
- The number of monsters is usually Party Strength divided by a figure from the table. `[FAQ 6.13.2]`, `[FAQ 7.14]`
- Random encounters also interrupt rest (see [camp-and-magic.md](camp-and-magic.md)).
- An area is cleared when its set fights are won and a quota of random encounters is beaten, or when a particular fight is won. After that its random encounters stop. Each area's rule is in its file.

Seen on the C64: goblins met at 11,2 in the Slums on every walk made straight after taking the commissions, and never by a party that arrived later. It looks tied to the clock or to a counter, not to dice. `[C64]`, not understood.

## Treasure

After a fight, and at treasure found by an event, the treasure screen lists what is there. `[Manual]`

Seen after the goblin fight: the exploration layout with a picture of an open chest in the picture window, the roster beside it with unconscious characters' names and their 0 hit points in red, and the command line `VIEW TAKE POOL SHARE EXIT`. `[C64]` `combat-treasure.png`

Gone through on the C64: `[C64]` `treasure-take-money.png`, `treasure-take-amount.png`, `treasure-take-items.png`, `treasure-left.png`

- Up and Down pick the character the commands are for.
- `TAKE` gives `TAKE: MONEY ITEMS EXIT`. With only money left it opens the money list at once, and with only items the item list. `[C64]` 2026-12-02
- Magic items are listed without their plus until identified: after the Slums goblin trainer's fight, whose loot holds Leather Armor +1 `[FAQ 6.3.2]`, the list showed a plain `LEATHER ARMOR` among the goblins' studded leather. `[C64]` 2026-12-02
- `MONEY` opens a full screen headed `TREASURE AVAILABLE`: a row for each kind of money with its amount (` SILVER   84`), an `EXIT` row, and under them `WEIGHT LEFT YOU CAN CARRY :1580`. Return on a kind asks `TAKE HOW MUCH SILVER 0` on the command line; the number typed is taken and the list stays, with the weight left reduced by one for each coin. `EXIT` goes back to the first menu.
- `ITEMS` opens a full-screen list of the items, sixteen to a page, with an `EXIT` row and `ITEMS: NEXT TAKE EXIT`. `TAKE` asks `TAKE WHICH ITEM` and moves a highlight over the list; Return takes the item, the list closes up, and the highlight stays for the next.
- The six goblin guards' own gear was all in the list: six short swords, shields and suits of studded leather. The manual's "ordinary gear is often not listed" did not hold here.
- `POOL` asks `POOL MONEY : YES NO`, with `YES` first.
- `SHARE` deals the money out at once; the word then leaves the menu (`VIEW TAKE POOL EXIT`).
- `EXIT` with something still there says `THERE IS STILL TREASURE LEFT` and asks `GO BACK  LEAVE TREASURE`.

The remake follows this. Its own choices: `[Decision]`

- Asking for more money than is there, or than can be carried, takes what is there and can be carried.
- An item is not taken by a character with sixteen things already, or who could not bear its weight.
- `SHARE` deals the heap out evenly among those of the party who are alive; coins that do not divide go to the first in line.
- `POOL` puts every character's money on the heap, as the manual says. `[Manual]`
- `DETECT` is not built; it comes with the magic items. `[Manual]`
- What a fight leaves is the beaten monsters' money and gear from the bestiary, and whatever the event adds. `[FAQ 10.2]`

### Money, weight and experience

- Seven kinds of money: copper, silver, electrum, gold, platinum, gems and jewelry. 200 copper, 20 silver or 2 electrum make a gold piece, and a platinum piece is worth 5. `[FAQ 9.1]` The remake keeps gold as before and the other kinds in a purse; the sheet lists every kind a character has.
- A coin weighs one; items weigh what `[FAQ 9.2]` gives. A character can carry what its strength allows without being slowed and 988 more at most. `[FAQ 7.5.1]` Beyond the allowance movement drops to 9, 6 and 3. `[FAQ 7.10]`
- A character carries sixteen things at most; arrows and the like share a place. `[FAQ 7.10]`
- Money found in a fight counts for experience: 1 for a gold piece, 5 for platinum, 0.5, 0.05 and 0.005 for the smaller coins, 250 for a gem and 2200 for a piece of jewelry. `[FAQ 9.1]` It is added to the monsters' experience before the shares are worked out (see [combat.md](combat.md)).
- The pack holds what is taken; readying is in [characters.md](characters.md).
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
- Built: the `journal` step writes `READ JOURNAL ENTRY n` (or `READ TAVERN TALE n`) in the text window, waits for Return and then shows the entry as a full page. `J` on the adventure menu lists the entries met so far and shows them again. The entries met are flags, so they are saved with the game.
- The booklet's text is not in the repository. Entries are registered by number when the game's content is added; an entry with no text is only named, as in the original. How the page should look is still to be decided.
