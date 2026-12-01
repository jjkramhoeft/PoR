# Combat

Milestones 4 (core) and 5 (complete). Not built yet; `src/states/combatDemo.ts` only shows the layout.

The rules are in `reference/faq/mechanics.md` sections 7.2 and 7.8 to 7.14, taken from the PC game's code. This file is the summary to build from. Read the FAQ section named in the brackets before coding a rule.

## Screen

Layout: see [screens.md](screens.md). Seen on the C64 in `combat-party-icons.png`. `[C64]`

- The map shows 7x7 tiles of a battlefield of 50 columns by 25 rows. `[FAQ 7.11.1]`
- The view centres on the character whose turn it is and scrolls to follow. `[Manual]`
- The info panel shows the acting character's name, `HIT POINTS n` and `AC n`. `[C64]` Below that come the readied weapon and the action messages. `[DOS]` `106`, `084`
- Player names are cyan in the panel. `[C64]` Monster names are yellow, and a charmed monster's name is blue. `[DOS]`, `[FAQ 7.4]`
- The status line counts `MOVE LEFT = n` while moving and shows `RANGE = n` while aiming. `[DOS]`
- Area spells and missiles use the same targeting cursor. `[DOS]` `045`, `143`

## Setting up a fight

- The battlefield is built from the party's surroundings: walls near the party on the map become walls on the battlefield; open ground gives an open field. `[DOS]` How it is built is in the "Combat map" routines of `reference/faq/executable.md`.
- Enemies are placed in front of the party, never to the sides or behind. One that does not fit is left out. `[FAQ 7.11.1]`
- Enemies start next to the party unless the encounter gives a distance of 1 or 2 squares of the first-person view. `[FAQ 6.1]`
- At most 8 characters and 64 monsters; the game's scripts never send more than 56. `[FAQ 7.11.1]`
- Many encounters scale their numbers by Party Strength (below).
- In the marching order, the first characters form the front rank. The order is set in camp with `ALTER`. `[Manual]`

### Surprise

Each side rolls 1d6 and surprises the other on 1 or 2; an encounter can modify the rolls. If exactly one side is surprised, its members lose 6 points of initiative in the first round. Both sides surprised counts as neither. `[FAQ 7.11.2]`

### Party Strength

Per character: 0.4 x cleric level + 0.8 x magic-user level + 0.5 per point of AC below 0 + 0.5 per point of THAC0 below 21 + 0.1 x current hit points, rounded down. AC and THAC0 are the ones on the character sheet. Party Strength is the sum over the party, about 15 for an equipped level 1 party. `[FAQ 7.14]`

## Rounds

- Every combatant rolls 1d6 each round, modified by dexterity (at least 1), minus 6 if surprised in round one (at least 0). Highest acts first. Ties are broken by 1d100. A combatant at 0 cannot act. `[FAQ 7.11.3]`
- The dexterity modifier is the "React/Miss" column: +1 at 16, +2 at 17, +3 at 18. `[FAQ 7.5.4]`
- On its turn a combatant may spend all its movement and attacks before anyone else acts. `[FAQ 7.11.3]`
- Readying and unreadying items, even body armour, is free. `[FAQ 7.11.3]`
- A round is 1 game minute. `[FAQ 7.3]`

Commands on a turn:

| Command | Does |
|---|---|
| `MOVE` | moves, and attacks by moving into an enemy |
| `VIEW` | opens the character sheet and items |
| `AIM` | picks a target for an attack: `NEXT`, `PREV`, `MANUAL`, `TARGET`, `CENTER`, `EXIT`. Also the way to look around the battlefield |
| `USE` | uses a readied item |
| `CAST` | casts a memorised spell |
| `TURN` | turns undead (clerics) |
| `QUICK` | hands this character to the computer |
| `DONE` | ends the turn: `GUARD DELAY QUIT BANDAGE SPEED EXIT` |

- `DELAY` moves the character to the end of the round by setting its initiative to 1. `[FAQ 7.11.3]` The manual says it lowers initiative by 1.
- `GUARD` ends the turn and gives one attack on the next enemy that moves adjacent, until the character's next turn. It needs a melee weapon. `[FAQ 2.6]`
- `QUIT` gives up the turn. `[FAQ 2.6]`
- `BANDAGE` appears only when someone is dying. It works at any range. `[FAQ 7.2]`
- `SPEED` sets how fast messages pass. `[Manual]`

## Movement

- Eight directions. A diagonal step costs 1.5; fractions may round down. `[FAQ 2.6]`
- Movement allowance comes from load and armour (see [characters.md](characters.md)).
- Moving away from an adjacent enemy gives it a free attack at the mover's back. `[FAQ 7.11.3]`
- A character out of movement next to its target must use `AIM` to attack. `[FAQ 2.6]`
- A square is 10 feet. `[FAQ 2.6]`

### Fleeing

- Leaving by the battlefield's edge always works if no enemy has line of sight. Otherwise it is certain if the character is faster than every enemy, 50% if it ties the fastest, impossible if any enemy is faster. `[FAQ 7.10]`
- `FLEE` on the encounter menu compares the slowest party member with a movement figure set for the monster; equal or better escapes, with no roll. `[FAQ 7.10]`
- A party that flees loses for good every member left unconscious or dead. `[FAQ 7.2]`

## Attacks

To hit: roll 1d20. A 1 always misses and a 20 always hits. Otherwise the attack hits when the roll is at least the attacker's THAC0 minus the defender's AC. There are no critical hits. `[FAQ 7.8.3]`

- THAC0 by class and level, and every modifier: `[FAQ 7.8.1]`. In short: class table, minus the weapon's bonus, strength for melee or dexterity for missiles, racial bonuses, +2 at medium range and +5 at long range, +4 against an invisible target, spells.
- AC and every modifier: `[FAQ 7.8.2]`. In short: 10 minus the armour's value, magic bonuses, shield, dexterity, spells.
- Attacked from behind, a defender loses its shield and dexterity bonuses and takes a further +2 to AC. `[FAQ 7.8.2]`
- A helpless defender (put out by Sleep, Hold Person or Stinking Cloud) is hit automatically and set to dying at -5 hit points; the attacker's other attacks that round are used up. `[FAQ 7.8.3]`, `[FAQ 7.2]`
- Facing: the manual says the first two attackers in a round strike the front, the third strikes the rear unless all attackers are adjacent to each other, the fourth and later strike the rear. `[Manual]` The code's own test is the routine that decides "whether attack is from behind" in `reference/faq/executable.md`; read it before building.

### Damage

Roll the weapon's dice for the defender's size, add the magic bonus, add the strength bonus for melee, multiply for a backstab, halve for monsters that take half. `[FAQ 7.8.4]` Weapon dice: `reference/faq/items.md` 9.2.1.

### Backstab

A thief in no armour heavier than leather, with a club, dagger or one-handed sword, backstabs when it attacks from directly opposite an ally who has attacked the same enemy, after a second ally has also attacked it, and before the enemy has acted since. The attack gets +4 to hit and multiplies damage by 2 at levels 1-4, 3 at 5-8, 4 at 9-12. `[FAQ 7.7.4]` The THAC0 steps in `[FAQ 7.8.1]` list 2 for the backstab itself; the other 2 is probably the rear-attack penalty to the defender's AC.

### Missiles

- A bow, crossbow or sling cannot be used with an enemy adjacent, and needs a target the attacker can see. `[FAQ 7.8.1]`
- Bows fire twice a round. `[Manual]`
- Distance is counted with diagonals at 1.5: 12 west and 5 south is 14. `[FAQ 2.6]`
- Friends in the line of fire do not get in the way. `[FAQ 7.8.1]`

### Several attacks

- A fighter of level 7 or more gets two melee attacks every other round. `[FAQ 7.7.2]`
- A fighter of level 2 or more "sweeps": against adjacent enemies of 0 hit dice it attacks one per level in a single round. `[FAQ 7.7.2]`

## Hit points and conditions

`[FAQ 7.2]`

- At 0 hit points or fewer a character is unconscious. From -1 to -9 it loses 1 hit point a round until bandaged, cured, or the fight is won; any of these brings it to 0. At -10 it is dead.
- Nothing else can hurt an unconscious character.
- Only characters who are OK at the end get experience. The others still take a share, which is lost. `[FAQ 7.4]`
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

A spell takes a number of initiative segments equal to its tabletop casting time divided by 3, rounded down, so most go off at once. A caster who takes any damage before the spell goes off loses it. `[FAQ 7.11.3]`, `[FAQ 8.1]` Spells themselves are in [camp-and-magic.md](camp-and-magic.md).

## Turning undead

Once per fight, with line of sight. Roll 1d20 against the table for the cleric's level and the undead's type; on success 1d12 undead are turned, weakest first. `T` turns without a roll, `D` destroys. Turned undead flee. `[FAQ 7.12]`

## Morale

Player characters never check morale. Each monster group and each NPC has a morale rating from 0 to 100. Between rounds, a hostile group that has lost that percentage of its starting total hit points breaks; an NPC ally breaks on losing that share of its own. There is no dice roll. Bless adds 5, Curse takes 5, a charmed creature is at 100. `[FAQ 7.13]`

A creature that breaks either runs for the edge at full speed or surrenders. Only hostile monsters with intelligence 6 or more surrender. Monsters that got away give no experience or treasure; those that surrendered do. `[FAQ 7.13]`

## Computer control

- `QUICK` hands one character to the computer. `[C64]` Alt-Q does it for the whole party and Space takes control back on the PC. `[FAQ 2.6]` The remake needs its own keys for both. `[Decision]`
- A computer-run character with a readied bow shoots until engaged, then fights hand to hand; others charge. It uses readied magic items. With magic switched on it casts, but cancels area spells that would catch friends. It never guards or backstabs. `[Manual]`
- Monsters and NPCs choose spells by an "AI priority" per spell, 0 to 7. `[FAQ 8.1]`
- How the computer acts is in the "Combat AI" routines of `reference/faq/executable.md` (action control, spell and item choice, morale). Read them before milestone 5; where they do not settle the behaviour, design it and mark it `[Decision]`.

## After the fight

1. Anyone still dying is bandaged. `[Manual]`
2. The experience screen gives each surviving character its share. `[DOS]` `028`
3. The treasure screen follows (see [events.md](events.md)).

Monster experience values: `reference/faq/bestiary.md`. Monsters killed while charmed give nothing. `[FAQ 7.4]`

## Area-specific rules

Some fights add rules of their own, such as +2 to THAC0 and less movement in the low tunnels of the Kobold Caves. They are listed with the area in `reference/faq/areas/`. `[FAQ 7.8.1]`
