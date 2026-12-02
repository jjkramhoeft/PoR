# Combat

Milestones 4 (core) and 5 (complete). Both are built, in `src/combat/`, `src/rules/` and `src/states/combat.ts`: turn order, movement, melee, attacks from behind, guard and delay, going down and bandaging, the experience screen (4); missiles, spells and their areas, turning undead, morale, fleeing and the computer's play for monsters and for characters on `QUICK` (5).

Little of milestone 5 has been seen on the C64: the spell menu and Sleep's targeting (below, "Casting on the C64"), missiles shot by characters on `QUICK`, and nothing turned. The rest of its rules are the FAQ's and its words the PC game's, in capitals, until the C64 shows otherwise (see [../open-questions.md](../open-questions.md)).

The rules are in `reference/faq/mechanics.md` sections 7.2 and 7.8 to 7.14, taken from the PC game's code. The C64 facts come from one goblin fight in the Slums, played on 2026-12-01 from save state `11b-slums-goblins` to the treasure screen (save states 17 to 23). Hit points were changed in memory to get through it, so nothing here rests on who won. Read the FAQ section named in the brackets before coding a rule.

## Screen

Layout: see [screens.md](screens.md). Captures: `combat-goblins-start.png`, `combat-attack-hit.png` and the other `combat-*.png` files.

- The map shows 7x7 tiles of a battlefield of 50 columns by 25 rows. `[FAQ 7.11.1]`
- The view centres on the figure whose turn it is and follows every step; while aiming it centres on the target or the cursor. `[C64]`
- The acting figure's tile has a black box round it, two pixels thick. The box is left off while the figure strikes. `[C64]`
- A figure has two poses and shows the action pose while its attack is told. It turns to face its target. `[C64]`
- The info panel shows, on every other row from row 2: the name, `HIT POINTS n`, `AC n` and the readied weapon. An unarmed character has no weapon line. The goblins' `SHORT SWORD` showed only after their first turn. `[C64]`
- Player names are cyan and monster names yellow; everything else in the panel is green. The hit-point figure alone turns yellow below the maximum. `[C64]` A charmed monster's name is blue. `[FAQ 7.4]`
- Messages use rows 10 to 17 of the panel, one short line per row. `[C64]`
- There is no status line. `MOVE/ATTACK, MOVE LEFT = n` is written on the command line. `[C64]` `RANGE = n` while aiming with a missile weapon is `[DOS]` until seen; the remake writes it on the panel's first message row while a character with a missile weapon, or a spell in hand, aims at another square. `[Decision]`
- A monster's turn looks the same: the view centres on it, the panel shows its figures, and the command line counts its movement down and then reads `GUARDING` if it ends on guard. `[C64]`

## Setting up a fight

- Before the combat screen opens, `A BATTLE BEGINS` is typed into the text window of the exploration screen. `[C64]` `combat-battle-begins.png`
- The battlefield is made from the party's surroundings. On the C64 it is an oblique view of the map: walls running east-west are horizontal lines one tile thick, five rows apart, and walls running north-south are diagonals. `[C64]` `combat-goblins-battlefield.png`
- The remake makes every map square a block of 5x5 tiles with straight wall lines on its north and west edges, a two-tile gap for a door that is not barred, and solid ground off the map. `[Decision]` The diagonals are an open question.
- Enemies are placed in front of the party, never to the sides or behind. One that does not fit is left out. `[FAQ 7.11.1]`
- Enemies start next to the party unless the encounter gives a distance of 1 or 2 squares of the first-person view. `[FAQ 6.1]` Met at `ADVANCE` distance in a street, six goblin guards stood four empty tiles from the party's front. `[C64]`
- The remake puts the monsters' first rank two tiles in front of the party's, five more for each square of distance, seven abreast. `[Decision]`
- At most 8 characters and 64 monsters; the game's scripts never send more than 56. `[FAQ 7.11.1]`
- Many encounters scale their numbers by Party Strength (below).
- In the marching order, the first characters form the front rank. The order is set in camp with `ALTER`. `[Manual]` The six of the test party, facing west, stood in two staggered rows of three. `[C64]` The remake uses ranks of three across the line of march, the first three in front. `[Decision]`
- Only characters who are OK take part.

### Surprise

Each side rolls 1d6 and surprises the other on 1 or 2; an encounter can modify the rolls. If exactly one side is surprised, its members lose 6 points of initiative in the first round. Both sides surprised counts as neither. `[FAQ 7.11.2]`

### Party Strength

Per character: 0.4 x cleric level + 0.8 x magic-user level + 0.5 per point of AC below 0 + 0.5 per point of THAC0 below 21 + 0.1 x current hit points, rounded down. AC and THAC0 are the ones on the character sheet. Party Strength is the sum over the party, about 15 for an equipped level 1 party. `[FAQ 7.14]` Built as `partyStrength` in `src/rules/money.ts`; event scripts scale their numbers by it.

Seen 2026-12-02: a level 1 party at AC -1 with five magic-users (Party Strength about 20 by the formula) met a Slums random group of 14 orcs and 4 orc leaders with long bows. That is the FAQ's 2/3 of Party Strength plus leaders [FAQ 6.3.2]. The group beat the party three times. `[C64]` Better armour and more casters make random fights bigger.

## Rounds

- Every combatant rolls 1d6 each round, modified by dexterity (at least 1), minus 6 if surprised in round one (at least 0). Highest acts first. A combatant at 0 cannot act. `[FAQ 7.11.3]` Seen: the order is per figure, new every round, with monsters and characters mixed. `[C64]`
- Ties are broken by 1d100 each, and after that the one further down the list goes first, which favours the monsters. `[FAQ 7.11.3]`, code walk-through
- The dexterity modifier is the "React/Miss" column: +1 at 16, +2 at 17, +3 at 18. `[FAQ 7.5.4]`
- On its turn a combatant may spend all its movement and attacks before anyone else acts. `[FAQ 7.11.3]`
- Readying and unreadying items, even body armour, is free. `[FAQ 7.11.3]`
- A round is 1 game minute. `[FAQ 7.3]`

Commands on a turn. The C64 menu for the unequipped test party read `MOVE VIEW AIM QUICK DONE`, with `TURN` before `QUICK` for a cleric. `[C64]` For equipped characters with spells in memory it read `MOVE VIEW AIM USE CAST QUICK DONE`, and `MOVE VIEW AIM USE CAST TURN QUICK DONE` for a cleric. `DONE` for a magic-user early in a round offered only `DELAY QUIT SPEED EXIT`. `[C64]` 2026-12-02

| Command | Does |
|---|---|
| `MOVE` | moves, and attacks by moving into an enemy |
| `VIEW` | opens the character sheet without its portrait, on the combat screen's dark grey, with `VIEW: EXIT` `[C64]` |
| `AIM` | picks a target (below). Also the way to look around the battlefield |
| `USE` | uses a readied item. Not built: it comes with the things that can be used (milestone 10) |
| `CAST` | casts a memorised spell (below). Shown only to a character with a spell in memory that can be cast now |
| `TURN` | turns undead. Shown only to a cleric who has not turned in this fight |
| `QUICK` | hands this character to the computer (below) |
| `DONE` | ends the turn: `GUARD DELAY QUIT BANDAGE SPEED EXIT` |

- `DELAY` moves the character to the end of the round by setting its initiative to 1. `[FAQ 7.11.3]`, seen `[C64]`. The manual says it lowers initiative by 1.
- `GUARD` ends the turn and gives one attack on the next enemy that moves adjacent, until the character's own next turn. `[FAQ 2.6]`, code walk-through. It works with bare hands. `[C64]`
- `QUIT` gives up the turn. `[FAQ 2.6]`
- `BANDAGE` appears only when someone is dying, after `QUIT`. It works at any range, ends the turn, and one use stopped the bleeding of both of two dying characters. `[C64]` The FAQ says it treats the first one only; the remake follows the C64.
- `GUARD`, `DELAY`, `QUIT` and `BANDAGE` say nothing when a player picks them: the next turn just starts. `[C64]`
- `SPEED` gives `GAMESPEED (2) :SLOWER FASTER EXIT`. The setting runs from 0 to 9, starts at 2, and a higher number is slower: at 9 a message stays about 3.8 seconds. `[C64]`

### Aim

`[C64]` `combat-aim.png`, `combat-aim-goblin.png`, `combat-aim-manual.png`

- The menu is `NEXT PREV MANUAL EXIT`, with `TARGET` before `EXIT` only while the figure aimed at can be attacked. There is no `CENTER`.
- `NEXT` and `PREV` go through everyone else on the field, friend and foe, nearest first, and the aimer itself last. Those who have gone down are not offered.
- The box moves to the target, the view centres on it and the panel shows its name, hit points, armour class and weapon.
- `MANUAL` puts `PRESS BUTTON TO TARGET` on the command line and moves the box a tile at a time. The panel shows whoever is under it, or nothing.
- `TARGET` on an adjacent enemy makes a melee attack and ends the turn. On an enemy further off it shoots, if the character has a missile weapon and the shot is allowed. With a spell in hand it casts the spell at the figure or square. `[FAQ 7.8.1]`, `[Decision]` for the menu
- `RETURN` in `MANUAL` on a goblin out of reach asked `TARGET: NO`. The remake goes back to the aim menu instead. `[Decision]`

## Movement

- Eight directions. A straight step costs 1 and a diagonal one 1.5; the game counts halves and shows the figure with the half dropped. A run of steps read 12, 10, 9, 8, 7, 5, 4, 2, 1. `[C64]`, `[FAQ 2.6]`
- An unarmoured character has 12. `[C64]` Body armour sets a lower limit (see [characters.md](characters.md)).
- On the C64 the digits `1` to `8` step clockwise from north (`1` north, `2` north-east ... `8` north-west); the cursor keys do nothing. `[C64]` The remake takes the cursor keys and the number pad's layout (`7` north-west, `9` north-east and so on), and a click on a neighbouring tile. `[Decision]`
- A wall stops a step without a word and at no cost. `[C64]`
- Walking into an ally asks `ATTACK ALLY: YES NO`, with `NO` first. `[C64]`
- Walking into an enemy attacks it. After one attack the turn was over, hit or miss, with movement still left. `[C64]` In the code, a turn ends when no blow landed or no attack is left. `[FAQ]` code walk-through
- When the movement shown reaches 0 the turn ends by itself. `[C64]`, seen with no enemy near. The remake keeps the turn if an enemy is within reach of a blow, so that `AIM` can still be used. `[Decision]`, after `[FAQ 2.6]`
- Moving away from an adjacent enemy gives it a free attack at the mover's back. `[FAQ 7.11.3]` The remake gives it to every enemy that was adjacent before the step and is not after it. `[Decision]`
- A square is 10 feet. `[FAQ 2.6]`
- Goblin guards had movement 9 on the C64; the FAQ's bestiary gives them 6. The remake follows the C64.

### Fleeing

- Leaving by the battlefield's edge always works if no enemy has line of sight. Otherwise it is certain if the character is faster than every enemy, 50% if it ties the fastest, impossible if any enemy is faster. `[FAQ 7.10]`
- A step off the edge asks `FLEE: YES NO`, with `NO` first. Success says `GOT AWAY`; failure says `ESCAPE IS BLOCKED` and ends the turn. The words are the PC game's (`Flee:`, `Got Away`, `Escape is blocked`); that the question is asked at the edge is a `[Decision]`.
- The fight ends as soon as nobody of the party is left standing on the field. If someone got away, the party has fled: no experience, and the screen goes back to where the party was. `[Decision]` for the missing screen
- Enemies that are helpless neither see nor chase. `[Decision]`
- `FLEE` on the encounter menu compares the slowest party member with a movement figure set for the monster; equal or better escapes, with no roll. `[FAQ 7.10]`
- A party that flees loses for good every member left unconscious or dead. `[FAQ 7.2]`

## Attacks

To hit: roll 1d20. A 1 always misses and a 20 always hits. Otherwise the attack hits when the roll is at least the attacker's THAC0 minus the defender's AC. There are no critical hits. `[FAQ 7.8.3]`

- THAC0 by class and level, and every modifier: `[FAQ 7.8.1]`. In short: class table, minus the weapon's bonus, strength for melee or dexterity for missiles, racial bonuses, +2 at medium range and +5 at long range, +4 against an invisible target, spells.
- AC and every modifier: `[FAQ 7.8.2]`. In short: 10 minus the armour's value, magic bonuses, shield, dexterity, spells.
- Attacked from behind, a defender loses its shield and dexterity bonuses and takes a further +2 to AC. `[FAQ 7.8.2]` Monsters have their rear AC in the bestiary.
- A helpless defender (put out by Sleep, Hold Person or Stinking Cloud) is hit automatically and set to dying at -5 hit points; the attacker's other attacks that round are used up. `[FAQ 7.8.3]`, `[FAQ 7.2]`
- An attack command uses every attack the combatant has left on the one target, until it goes down. `[FAQ]` code walk-through

### From behind

- The manual's rule: the first two attackers in a round strike the front, the third strikes the rear unless all attackers are adjacent to each other, the fourth and later strike the rear. `[Manual]` The remake follows it, counting the different enemies that have attacked the defender this round and where they stand. `[Decision]`
- The code walk-through names the routine that decides it but does not describe its test, and the C64 fight showed no attack from behind. See [../open-questions.md](../open-questions.md).
- The free attack on someone who walks away is always from behind. `[FAQ 7.11.3]`

### Messages

Each message is a block in the panel from row 10, one part per row. Names take their side's colour; the rest is green. `[C64]`

| Event | Rows |
|---|---|
| Hit | `BRAND` / `ATTACKS` / `GOBLIN GUARD` / `AND HITS FOR 2` / `POINTS OF DAMAGE` |
| Hit for 1 | the same, still `POINTS OF DAMAGE` |
| Miss | `OSWIN` / `ATTACKS` / `GOBLIN GUARD` / `AND MISSES...` |
| Brought to exactly 0 | two more rows: `GOBLIN GUARD` / `GOES DOWN` |
| Brought below 0 | three more rows: `TORG` / `GOES DOWN` / `AND IS DYING` |
| Monster gives up | `GOBLIN GUARD` / `SURRENDERS` |

- While a fall is told, the tile of the one who fell shows a dark red skull and crossed bones. Afterwards the tile is bare floor: nothing is left of a figure that went down, friend or foe. `[C64]`
- The PC game's other wordings are `-Backstabs-`, `(from behind)`, `slays helpless ... with one cruel blow`, `is killed`, `sweeps`. `[FAQ]` code walk-through. The remake uses them in capitals until they are seen on the C64. `[Decision]`

### Damage

Roll the weapon's dice for the defender's size, add the magic bonus, add the strength bonus for melee, multiply for a backstab, halve for monsters that take half. `[FAQ 7.8.4]` Weapon dice: `reference/faq/items.md` 9.2.1. Bare hands do 1d2. `[C64]`

### Backstab

A thief in no armour heavier than leather, with a club, dagger or one-handed sword, backstabs when it attacks from directly opposite an ally who has attacked the same enemy, after a second ally has also attacked it, and before the enemy has acted since. The attack gets +4 to hit and multiplies damage by 2 at levels 1-4, 3 at 5-8, 4 at 9-12. `[FAQ 7.7.4]` The THAC0 steps in `[FAQ 7.8.1]` list 2 for the backstab itself; the other 2 is the rear-attack penalty to the defender's AC, and the remake applies both that way.

### Missiles

- A bow, crossbow or sling cannot be used with an enemy adjacent, and needs a target the attacker can see. `[FAQ 7.8.1]` Darts and javelins are thrown and can be used at any time.
- Bows fire twice a round, darts three times; the rate, the range bands and the damage of each: `[FAQ 9.2.1]`. An attack looses every missile left this round at the one target, until it falls, and ends the turn.
- THAC0 for a shot is the class figure, with dexterity's "React/Miss" for launchers and javelins instead of strength, 2 worse at medium range and 5 at long. `[FAQ 7.8.1]`, `[FAQ 7.5.4]` Strength adds nothing to the damage.
- Skeletons take half from arrows, quarrels and darts as from edged weapons, full from sling stones. `[FAQ 10.2]`
- A character keeps a hand weapon and a missile weapon both at hand, and the right one is used: readying is free in a fight anyway. `[Decision]`, `[FAQ 7.11.3]` Ammunition is counted, and what is shot is gone from the pack after the fight. The item list cannot be opened during a fight yet.
- Distance is counted with diagonals at 1.5: 12 west and 5 south is 14. `[FAQ 2.6]`
- Friends in the line of fire do not get in the way. `[FAQ 7.8.1]`

### Several attacks

- A fighter of level 7 or more gets two melee attacks every other round. `[FAQ 7.7.2]` The game stores attacks times two, adds 1 every other round and halves; the remake takes the second round as the first with two. `[Decision]`
- A fighter of level 2 or more "sweeps": against adjacent enemies of 0 hit dice it attacks one per level in a single round. `[FAQ 7.7.2]`

## Hit points and conditions

`[FAQ 7.2]`

- At 0 hit points or fewer a character is unconscious. From -1 to -9 it loses 1 hit point a round until bandaged, cured, or the fight is won; any of these brings it to 0. At -10 it is dead.
- Monsters go down the same way: a goblin brought to -1 `GOES DOWN AND IS DYING`. `[C64]`
- Nothing else can hurt an unconscious character. Whoever goes down leaves the map. `[C64]`
- Only characters who are OK at the end get experience, and the shares are counted among them alone. `[C64]`; the FAQ has the others take a share that is lost. See "After the fight".
- Conditions: dead, animated, stoned, gone, poisoned, blinded, diseased, mummy rot, charmed, helpless. Each is described in `[FAQ 7.2]`.
- Poison kills on a failed save. Slow Poison revives for its duration; only a temple's Neutralize Poison cures.
- Level drain takes one or two levels and the experience for them. `[FAQ 7.4]`

## Saving throws and magic resistance

- Saving throw table by class and level, and the modifiers: `[FAQ 7.9.3]`. Roll 1d20; 1 always fails, 20 always succeeds.
- Monsters' saves are stored with the monster. `[FAQ 7.9.3]`
- Sleep does not affect undead or anything of 6 or more levels or hit dice. `[FAQ 7.9.1]`
- Elves resist sleep and charm 90% of the time, half-elves 30%. `[FAQ 7.6]`
- Tyranthraxus is the only monster with magic resistance. `[FAQ 7.9.2]`

## Spells in combat

A spell takes a number of initiative segments equal to its tabletop casting time divided by 3, rounded down, so most go off at once. A caster who takes any damage before the spell goes off loses it. `[FAQ 7.11.3]`, `[FAQ 8.1]` Spells themselves are in [camp-and-magic.md](camp-and-magic.md). Area spells and missiles use the same targeting cursor. `[DOS]` `045`, `143`

- `CAST` opens a list of the spells in memory, each named once with the number held, and `CAST EXIT`. The list is a full screen on the combat screen's dark grey, like `VIEW`. `[Decision]`; the C64's has not been seen.
- A spell on the caster or on everyone is cast at once. Any other is aimed with the `AIM` menu: `TARGET` shows while the figure or square under the box is in range and in sight. The squares an area spell would cover are marked on the map. `[Decision]`
- A spell for several targets (Hold Person) takes them one `TARGET` at a time; `EXIT` casts it at those picked so far. Picking one twice says `ALREADY BEEN TARGETED`. `[FAQ]` code walk-through for the words
- Leaving the aim menu with nothing picked keeps the spell.
- A delayed spell says `BEGINS CASTING`; the caster's initiative drops by the delay (not below 1) and the spell goes off when its turn comes round again. Going off, it says `CASTS A SPELL`, `SPELL:` and the name. Hurt in between, the caster `LOSES THE SPELL` (our wording). `[FAQ 7.11.3]`, `[FAQ]` code walk-through
- Results are told as `IS HIT FOR n POINTS OF DAMAGE`, `FALLS ASLEEP`, `IS HELD`, `IS CHARMED`, `IS UNAFFECTED`, `STARTS TO COUGH`, `CHOKES AND GAGS FROM NAUSEA`. `[FAQ]` code walk-through
- The silenced and those coughing in a Stinking Cloud cannot cast. `[FAQ 8.2.2]`, `[FAQ 8.3.2]`

### Casting on the C64

Seen casting Sleep in a Slums fight, 2026-12-02: `[C64]`

1. `CAST` shows a full screen headed `KAEL'S SPELLS`, `1ST LEVEL` and the spells in memory, with `SPELLS: CAST EXIT`.
2. `CAST` there puts `SPELL:` on the command line, adds an `EXIT` row and highlights the first spell; Up and Down move, Return picks.
3. Sleep then opens the aim menu `NEXT PREV MANUAL TARGET EXIT`, with the box on the caster. With no enemy in view, `NEXT` stepped through the party members.
4. `MANUAL` moves the box with the digits `1` to `8`, as in `MOVE`. The command line reads `PRESS BUTTON TO TARGET`; Return picks the square.
5. The game then asks `TARGET: YES NO`; `YES` casts.

- Sleep's range at level 1 was seven squares, as `[FAQ 8.3.1]` says (3 + 4 per level).
- Leaving the aim menu with `EXIT` went back to the turn menu with the spell still in memory.
- Every spell of levels 1 to 3 that can be cast in a fight is built (`src/combat/magic.ts`), with these gaps: Slow Poison does nothing until poison exists; Mirror Image only draws off spells aimed at the caster, as in the PC game without its patch `[FAQ 7.8.3]`; Detect Magic and Friends only matter outside a fight.
- A charmed creature fights for the other side under the computer; a blow from its own side frees it. Charmed monsters still standing when the fight ends count for nothing. A charm on a party member ends when no monster is left. `[FAQ 7.2]`, the last `[Decision]`
- Magic that outlasts the fight (Shield, Bless, Enlarge and the like) stays on the character with its minutes left. `[Decision]`

## Turning undead

Once per fight, with line of sight. Roll 1d20 against the table for the cleric's level and the undead's type; on success 1d12 undead are turned, weakest first. `T` turns without a roll, `D` destroys. Turned undead flee. `[FAQ 7.12]` The words are `TURNS UNDEAD...`, then `IS TURNED` or `IS DESTROYED` for each, or `NOTHING HAPPENS...`. `[FAQ]` code walk-through

## Morale

Player characters never check morale. Each monster group and each NPC has a morale rating from 0 to 100. Between rounds, a hostile group that has lost that percentage of its starting total hit points breaks; an NPC ally breaks on losing that share of its own. There is no dice roll. Bless adds 5, Curse takes 5, a charmed creature is at 100. `[FAQ 7.13]`

A creature that breaks either runs for the edge at full speed or surrenders. Only hostile monsters with intelligence 6 or more surrender. Monsters that got away give no experience or treasure; those that surrendered do. `[FAQ 7.13]` Seen: four goblin guards at 1 hit point each surrendered one after another with `SURRENDERS` and left the field. `[C64]`

- The FAQ says the choice between running and giving up "depends on mobility". The remake's rule: a monster that is faster than everyone in the party still on their feet runs (`FLEES IN PANIC`); any other gives up if it has the wits, and runs if it has not. `[Decision]`
- A fight is given its monsters' morale when it is set up; without one they fight to the end. The practice fights use 50. `[Decision]`
- Whoever runs away gets no free blows at those passing, and takes none for leaving an enemy's side from enemies that are themselves running. `[Decision]`

## Computer control

- `QUICK` hands one character to the computer. `[C64]` Alt-Q does it for the whole party and Space takes control back on the PC. `[FAQ 2.6]` The remake uses the same keys: Alt-Q on the combat menu, Space while the computer is playing. Alt-M switches the party's magic on and off (`MAGIC ON`, `MAGIC OFF`); it starts off. `[Decision]`, the C64's keys are not known
- A computer-run character with a readied bow shoots until engaged, then fights hand to hand; others charge. It uses readied magic items. With magic switched on it casts, but cancels area spells that would catch friends. It never guards or backstabs. `[Manual]` On the C64 a character on `QUICK` ended a turn with `GUARDING`.
- On the C64, seen 2026-12-02: `[C64]`
  - `QUICK` lasts past the end of the fight. In the next fight the computer plays those characters from the start and the player never gets their menu.
  - Space, pressed after `COMBAT` while the computer plays, gives the menu back for the character whose turn it is.
  - Characters on `QUICK` readied their short bows for the fight, taking the shield off: AC -1 became 0 on the roster, and stayed so after the fight.
  - With magic not switched on, characters on `QUICK` cast nothing, not even with Sleep in memory against 18 orcs.
- Monsters and NPCs choose spells by an "AI priority" per spell, 0 to 7. `[FAQ 8.1]`
- The order of a computer turn is the PC game's: check morale; use an item (not built); let a spell begun earlier go off; turn undead if there are any to turn; pick a spell; attack, move or guard. `[FAQ]` code walk-through, "Combat AI"
- Picking a spell: roll 1d7 for the lowest AI priority to consider, look at four spells from memory chosen at random, and from priority 7 down cast the first for which a target is found. `[FAQ 8.1]`, code walk-through
- Targets for spells: never an area that catches its own side; at least one enemy in a Stinking Cloud and three in a Fireball `[FAQ 8.3.2]`, `[FAQ 8.3.3]`; healing goes to itself below half its hit points, otherwise to whoever has fewest `[FAQ]` code walk-through. Otherwise the nearest enemy the spell can do something to. `[Decision]`
- A turn with nothing left to do ends on guard, unless the figure carries something to shoot with. `[FAQ]` code walk-through, "Combat AI finish round"
- The walk-through does not say whom the computer attacks or how it walks. The remake: it strikes someone alongside (a helpless one first, then the weakest); with a missile weapon and nobody alongside it shoots the nearest enemy it can; otherwise it walks the shortest way round walls and figures to the nearest enemy it can reach, keeping out of a stinking cloud if it can. `[Decision]` (`src/combat/ai.ts`)

## After the fight

1. The fight is won at the end of the round in which no hostile monster is left. The command line then asks `CONTINUE BATTLE : YES NO`, with `NO` first. `YES` plays another round. `[C64]` `combat-continue-battle.png`
2. Anyone still dying is bandaged. `[Manual]`
3. The experience screen: a black screen with the outer frame, `THE PARTY HAS WON !` on row 6, `EACH SHARE IS n` on row 8 and `EXPERIENCE POINTS` on row 9, all green from column 1, and `PRESS <RETURN> OR BUTTON TO CONTINUE` in white on the command line. There is no line per character. `[C64]` `combat-experience.png`
4. The treasure screen follows (see [events.md](events.md)).

- The share is the experience of the monsters beaten and of the money they leave, divided among the party members who are OK at the end. `[C64]` The share shown after the goblin fight was 22, for six goblin guards (14 each in the bestiary) leaving 84 silver (0.05 each), and a party of six with two unconscious: (84 + 4.2) / 4 = 22. Leaving the money out gives 21, and sharing among all six gives 14, which is the FAQ's rule ("everyone takes a share, but only those who are OK keep it" `[FAQ 7.4]`). The C64 is followed; it rests on this one fight.
- Monster experience values: `reference/faq/bestiary.md`. Monsters killed while charmed give nothing. `[FAQ 7.4]`
- The bestiary gives a goblin guard 18 silver; six of them left 84, which is 14 each. `[C64]`, `[FAQ 10.2]` The remake uses the bestiary's figures until the monsters are gone through one by one (milestone 10).
- A lost fight ends with `THE END!` and `THE MONSTERS REJOICE FOR THE PARTY HAS BEEN DESTROYED`. `[DOS]` `042`

## Area-specific rules

Some fights add rules of their own, such as +2 to THAC0 and less movement in the low tunnels of the Kobold Caves. They are listed with the area in `reference/faq/areas/`. `[FAQ 7.8.1]`

## The practice fight

Besides the fights that events bring (see [events.md](events.md)), a fight can be had at any time from the title screen (`PRACTICE FIGHT`, on an open field) or with `F` in the test area, on a battlefield made from the map around the party. It is for trying fights out and is not part of the game (`src/demo/testFight.ts`). `[Decision]`

- The party is healed before the fight and after one it lost. Experience won is kept.
- A character with nothing readied is lent a weapon and armour for its class for the fight, since there are no shops yet.
- Escape on the combat menu walks away from the fight with nothing changed.
- A spell-caster with nothing in memory is lent spells: Sleep and Magic Missile, Cure Light Wounds and Bless.
- Characters are also lent bows, slings or darts by class.
- The monsters are a band picked by the dice: kobolds with archers, goblin guards, orcs, skeletons and zombies, hobgoblins with a magic-user, or an ogre with goblins. Their morale is 50.
- Nobody is lost for good by running from a practice fight.
