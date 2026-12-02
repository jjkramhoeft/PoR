# C64 captures

Captured from the C64 game running in VICE 3.9 (PAL), native 320x200 unless a scale is given. What was learned from them is written in `docs/spec/`. Save states for the same points are in `c64-emulator/snapshots/`, so any of these screens can be reopened in about a second.

The images are copyrighted game imagery (SSI / TSR), kept to study layout and behaviour.

| File | Shows | Spec file |
|---|---|---|
| `create-race.png`, `create-gender.png`, `create-roll.png`, `create-class-elf.png`, `create-alignment-thief.png`, `create-name.png`, `create-save.png` | the character-creation screens in order: race, gender, ability roll, class list (an elf's), alignment list (a thief's), name entry (15 letters typed), the finished sheet with `SAVE?` | characters |
| `party-sheets.png` | character sheets of the test party, each with its own portrait | characters |
| `modify-character.png` | `MODIFY CHARACTER`: the sheet without portrait, the score being changed in yellow | characters |
| `party-view-pick.png`, `party-add-list.png` | picking a party member (`VIEW WHICH CHARACTER?`) and the `ADD CHARACTER TO PARTY` list with two characters marked | characters |
| `portrait-heads.png`, `portrait-bodies.png` | the 14 portrait heads and 12 bodies of the portrait editor, numbered as `por_party.py` uses them | characters |
| `icon-weapons.png` | combat-icon weapon and pose parts 0-30 (ready and action frames), numbered as RIGHT steps from a new character's start. The loop has 35 parts; 31-34 are not pictured | characters |
| `icon-body-colours.png` | the icon body colours seen: blue, black, white, red, cyan, purple, green | characters |
| `icon-size.png` | the icon editor after `SIZE`: `SIZE: LARGE EXIT` | characters |
| `tour-01.png` to `tour-08.png` | Rolf's tour of New Phlan, one capture per stop: docks greeting, Temple of Tyr, passenger dock, training halls, City Hall, Sune's temple and park, gate to the Slums, end of tour | town |
| `explore-after-tour.png` | the exploration screen with the adventure menu `MOVE VIEW CAST AREA ENCAMP SEARCH LOOK` | screens |
| `view3d-street.png` | the first-person view (4x) at 0,4 in New Phlan, facing W, N, E and S: walls right beside and right in front of the party | exploration |
| `view3d-plaza.png` | the first-person view (4x) at 4,2, facing E, S, W and N: walls one and two squares away, and squares off to the side | exploration |
| `area-view.png` | the `AREA` overhead view (6x) with the party at 5,3 | exploration |
| `encounter-goblins-street.png` | goblins met in the Slums street at 11,2, menu `COMBAT WAIT FLEE ADVANCE` | events |
| `encounter-orcs.png` | orcs in the old Rope Guild (an earlier party), menu `COMBAT WAIT FLEE PARLAY` | events |
| `combat-party-icons.png` | the combat screen at the start of the goblin fight: the party's six icons, each its own colour and pose | combat |
| `combat-battle-begins.png` | `A BATTLE BEGINS` typed into the text window of the exploration screen before the combat screen opens; the goblins stand in the first-person view | combat |
| `combat-goblins-start.png` | the same fight at its first menu (Fenn's turn, `MOVE VIEW AIM QUICK DONE`); the goblins are out of view | combat |
| `combat-goblins-battlefield.png` | the battlefield of that fight, columns 11-38 and rows 2-23, stitched from twelve 7x7 views panned with `AIM` `MANUAL`. The small boxes are the aim cursor at each view's centre. Party at the right, six goblin guards along the diagonal wall | combat |
| `combat-move.png` | `MOVE`: the command line reads `MOVE/ATTACK, MOVE LEFT = 10` after one diagonal step | combat |
| `combat-aim.png`, `combat-aim-goblin.png`, `combat-aim-manual.png` | `AIM`: an adjacent goblin picked with `NEXT` (`NEXT PREV MANUAL TARGET EXIT`), a goblin out of reach (no `TARGET`), and `MANUAL` (`PRESS BUTTON TO TARGET`) | combat |
| `combat-attack-hit.png`, `combat-attack-miss.png` | the attack messages in the info panel: a hit by Brand (action pose) and a miss by Oswin | combat |
| `combat-monster-turn.png` | a goblin guard's turn: its name in yellow, hit points, AC and `SHORT SWORD`, the goblin boxed in the centre of the view | combat |
| `combat-monster-killed.png`, `combat-character-down.png` | `GOES DOWN AND IS DYING` for a goblin and for Torg, with the skull tile where the figure stood | combat |
| `combat-done-menu.png` | `DONE`: `GUARD DELAY QUIT SPEED EXIT` | combat |
| `combat-view.png` | `VIEW` in combat: the sheet without portrait, `VIEW: EXIT` | combat |
| `combat-continue-battle.png` | `CONTINUE BATTLE : YES NO` once no hostile monster is left | combat |
| `combat-experience.png` | the experience screen: `THE PARTY HAS WON !`, `EACH SHARE IS 22 EXPERIENCE POINTS` | combat |
| `combat-treasure.png` | the treasure screen that follows: chest picture, roster with the two unconscious characters in red, `VIEW TAKE POOL SHARE EXIT` | events |
| `camp-menu.png` | the camp in New Phlan: fire and bedroll in the picture window, `YOU SET UP CAMP...`, `ENCAMP:SAVE VIEW MAGIC REST ALTER EXIT` | camp-and-magic |
| `camp-magic.png` | `MAGIC`: `CAST MEMORIZE SCRIBE DISPLAY REST EXIT` | camp-and-magic |
| `camp-memorize.png`, `camp-memorize-pick.png` | `MEMORIZE`: `OSWIN'S BOOK OF SPELLS` with the first-level cleric spells, `MEMORIZE EXIT`; then `PICK A SPELL TO MEMORIZE` with a highlight and an `EXIT` row | camp-and-magic |
| `camp-chosen-spells.png`, `camp-spells-confirm.png` | leaving the book: `OSWIN'S CHOSEN SPELLS`, then `ARE YOU SURE ABOUT YOUR CHOICE OF SPELLS?` with `CONFIRM: OKAY CANCEL` | camp-and-magic |
| `camp-rest.png` | `REST`: `REST TIME =  0 DAYS  4 HRS 30 MINS`, `REST  INCREASE  DECREASE  EXIT` | camp-and-magic |
| `camp-display.png` | `DISPLAY` for one character: `OSWIN IS AFFECTED BY:`, `PRESS ANY KEY TO CONTINUE` | camp-and-magic |
| `camp-alter.png`, `camp-alter-order.png` | `ALTER:ORDER DROP SPEED ICON PICS EXIT`, and `ORDER` asking `WHO TAKES POSITION #1?` with `EXIT` under the names | camp-and-magic |
| `camp-save.png`, `camp-save-slots.png` | `SAVE`: `SAVE GAME  EXIT`, then the cartridge's own `SELECT SLOT: DISK EF1 EF2 EF3` | camp-and-magic |
| `treasure-take-money.png`, `treasure-take-amount.png` | `TAKE` `MONEY`: `TREASURE AVAILABLE` with ` SILVER   84`, `EXIT` and `WEIGHT LEFT YOU CAN CARRY :1580`; then `TAKE HOW MUCH SILVER 0` on the command line | events |
| `treasure-take-items.png` | `TAKE` `ITEMS`: the goblins' gear as a full-screen list with `EXIT`, `ITEMS: NEXT TAKE EXIT` | events |
| `treasure-left.png` | `EXIT` with treasure left: `THERE IS STILL TREASURE LEFT`, `GO BACK  LEAVE TREASURE` | events |
| `shop-arms.png`, `shop-menu.png` | the arms shop at 8,11: `THE SHOP SPECIALIZES IN ARMS AND ARMOR. 'CAN I SHOW YOU OUR WARES?'` with `YES NO`, then `BUY VIEW POOL APPRAISE EXIT` | town |
| `shop-buy.png` | `BUY`: the first page of goods with prices, `ITEMS: NEXT BUY EXIT` | town |
| `sheet-items-menu.png`, `sheet-with-item.png` | the sheet in a shop: `PLATINUM 23`, `GOLD 4`, `VIEW:ITEMS TRADE DROP EXIT`; and with a quarter staff readied, named above `THACO` | characters |
| `items-list.png`, `items-readied.png` | the item list: `EQUIPPED ITEM`, ` NO  QUARTER STAFF`, `READY TRADE DROP HALVE JOIN SELL ID EXIT`; and `READY` with its highlight and `EXIT` row | characters |
| `hall-ask.png`, `hall-menu.png` | the clerics' training hall at 5,0: `'WE TRAIN ONLY CLERICS HERE. DO YOU WANT TO TRAIN?'`, then the party menu with `TRAIN CHARACTER` | town |
| `inn-ask.png`, `inn-who-pays.png` | an inn at 2,14: `'IT WILL COST YOU 1 PLATINUM PIECE TO REST HERE.  DO YOU WANT TO STAY?'`, then `WHO WILL PAY?` | town |
| `codewheel-espruar.png`, `codewheel-dethek.png`, `codewheel-answers.png` | the code wheel's rune glyphs with their letters and numbers, and all 36 challenges with their answers. Not part of the remake; see `c64-emulator/NOTES.md` | none |

When adding a capture, add its row here and name the spec file it informs.
