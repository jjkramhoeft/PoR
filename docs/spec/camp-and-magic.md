# Camp and magic

Milestone 6. Not built yet.

Spells as the game implements them are in `reference/faq/spells.md`: notes (8.1), every cleric spell (8.2), every magic-user spell (8.3), a summary table (8.4) and the temple spells (8.5). This file is the summary to build from.

## Encamp

`ENCAMP` on the adventure menu opens the camp menu: `SAVE VIEW MAGIC REST ALTER EXIT`. `[Manual]` The status line then reads `CAMPING`. `[DOS]` `014`

| Command | Does |
|---|---|
| `SAVE` | saves the game |
| `VIEW` | character sheets and items |
| `MAGIC` | `CAST MEMORIZE SCRIBE DISPLAY REST EXIT` |
| `REST` | passes time: healing and memorising |
| `ALTER` | changes the marching order, a character's icon, and game settings such as speed |

None of the camp screens has been captured on the C64 yet (see [../open-questions.md](../open-questions.md)).

## Rest

- Natural healing: 1 hit point for the whole party every 24 hours in camp. `[FAQ 12.6]`, `[Manual]`
- Rest can be interrupted by a random encounter. Each area sets how long the party may rest undisturbed and the chance of an interruption. `[FAQ 12.4.2]`
- Each area says where rest is safe: after a set encounter is beaten, after a number of patrols, or only once the block is cleared. The rules are with each area in `reference/faq/areas/`.
- In New Phlan the party can only rest at an inn (see [town.md](town.md)).
- Disease stops normal healing. Mummy rot slows it to 1 hit point every 10 days and blocks magical healing. `[FAQ 7.2]`
- Rest runs in ticks of 5 minutes. `[FAQ 7.3]`

## Memorising

`[FAQ 8.1]`

- A spell is used up when cast and must be memorised again in camp.
- Memorising takes a base time set by the highest spell level being memorised (4 hours for levels 1-2, 6 hours for level 3) plus 15 minutes per spell level.
- Spells are learned in the order chosen. If rest is interrupted, only those finished are kept. `[Manual]`
- The game does not remember the last set of spells; the player picks them again each time. The remake may offer "same as before". `[Decision]`, still to take.

Spells a character can hold per level: the class tables in `[FAQ 7.7.1]` and `[FAQ 7.7.3]`. A level 1 magic-user holds one spell. Clerics get bonus spells for wisdom 13 and up. `[FAQ 7.5.3]` Intelligence gives none.

## Learning spells

- Clerics know every spell of a level as soon as they can cast that level. `[FAQ 7.7.1]`
- Magic-users start with Detect Magic, Read Magic, Shield and Sleep, add one spell of their choice per level gained, and `SCRIBE` others from scrolls. Scribing takes time like memorising. Learning never fails. `[FAQ 7.7.3]`, `[FAQ 8.1]`
- A scroll must be read with Read Magic before it can be scribed or cast. `[Manual]`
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

Spells with rules of their own worth knowing before milestone 5:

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
- A saved game holds the party, the clock, the position and the state of every area. The fields the original keeps are listed in `[FAQ 12.5]`; the flags that record progress are in `[FAQ 12.4.1]`.
- The remake saves to the browser, in ten slots, from camp only, and can export and import a save as a file. `[Decision]`
