> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

## 8 - Magic Spellbooks

### 8.1 - Notes on Spells

Clerical spells are automatically added to the spellbooks of those eligible to cast them.  Magic-user spells cast by magic-users are not automatically learned; you can add one spell to your spellbook every time you gain a magic- user level, or scribe them from magic-user scrolls that you find.

All spells must be memorized while "E"ncamped before they can be cast. Memorizing or scribing spells takes 15 minutes for each spell level, plus a base preparation time dependent on the highest level spell you are memorizing or scribing:

```text
  Spell Level  Time
  1-2          4 hours
  3-4          6 hours
  5-6          8 hours
  7-8          10 hours
  9            12 hours
```

By tabletop game standards, all spells effectively always have a verbal component, and never have somatic or material components:\
\* magical silence always prevents spellcasting;\
\* there is no way to only have your arms bound so that you cannot cast spells with somatic components;\
\* no spellcasting materials like diamond dust are ever required.

Casting baneful versions of clerical spells does not have the alignment implications or restrictions that it does in the tabletop game.

Some spells depend on the hit dice of the target.  This is always a simple integer in the Gold Box games, unlike in the tabletop game; every 4 fractional hit dice are generally converted to a single whole hit die.  For characters, this is equal to level, or highest level for multi-classed characters; hit dice do not max out at level 9...11 as they do in the tabletop game.

If a diameter of effect is specified, the exact area affected is:

```text
  Diameter 3    Diameter 5     Diameter 7   An intervening wall or other hard
                                            barrier will block the effect.
                                   ***
                    ***           *****     If a buff with a diameter is cast
      ***          *****         *******    outside of combat, by default it
      *X*          **X**         ***X***    affects everyone in the party.
      ***          *****         *******
                    ***           *****
                                   ***
```

Casting times listed below are given in initiative segments, in tabletop rule units, if they are castable in combat.  Casting spells outside combat never takes time, unlike the tabletop game.  Some spells cast faster than the tabletop version; these are marked with asterisks.

The number of segments actually taken is one third of that listed, rounded down.  So a 1-segment or 2-segment spell casts instantly; one taking 3 to 5 segments is only delayed by 1 segment; etc.  This is also capped so any spell will take effect no later than the last initiative segment.  This makes combat spellcasting significantly more powerful than in the tabletop game; it also makes consumable magic items less useful, as one of their main benefits is their speed.

AI priority is how much the AI likes to cast the spell, with higher numbers indicating higher likelihood.  The AI will always attempt to cast a spell with priority 7 if it comes up for consideration and if it can find a target; the AI will never attempt to cast a spell with priority 0.

A buff or debuff does not stack with itself; you cannot make a buff last twice as long by casting it twice in succession.

#### 8.2.1 - 1st Level Cleric Spells

Clerics may memorize and cast the following spells (paladins in later games may learn these starting at level 9):

Bless (Range: 6, Area: diameter 5, Duration: 6 minutes, Casting Time: 10, AI Priority: 2) -- Targets only allies who are not adjacent to enemies; provides a +1 bonus to hit and a +5 bonus to morale.

Curse (Range: 6, Area: diameter 5, Duration: 6 minutes, Casting Time: 10, AI Priority: 3) -- Targets only enemies, even those adjacent to allies. Inflicts a -1 penalty to hit and a -5 penalty to morale (no saving throw).

(Curse targeting rules change in later Gold Box games.)

Cure Light Wounds (Range: 1, Area: 1 target, Casting Time: 5, AI Priority: 1) -- Restores 1d8 hit points to a creature.  This will not actually restore consciousness to unconscious characters until after combat.

(In the tabletop game, this is not supposed to have any effect on undead or incorporeal creatures.  Pool of Radiance also predates the D&D 3E and modern CRPG effect of cure spells inflicting damage on undead.)

Cause Light Wounds (Range: 1, Area: 1 target, Casting Time: 5, AI Priority: 2) -- If a successful melee combat attack roll is made, inflicts 1d8 damage upon creatures affected by Cure Light Wounds (no saving throw).

Detect Magic (Range: caster, Duration: 10 minutes, Casting Time: 1\*, AI Priority: 0) -- All magical items are indicated with an asterisk.  An item is "magical" if it has a positive magical bonus, a positive saving throw bonus, or is cursed.

Protection from Evil (Range: 1, Area: 1 target, Duration: 3 minutes/level, Casting Time: 4, AI Priority: 1) -- Target receives a -2 bonus to Armor Class and to all saving throws if attacked by any creature of an evil alignment.

(This does not have the tabletop game effect of preventing bodily contact by conjured or summoned creatures.)

Protection from Good (Range: 1, Area: 1 target, Duration: 3 minutes/level, Casting Time: 4, AI Priority: 2) -- As Protection from Evil, but protects against creatures of good alignment.

Resist Cold (Range: 1, Area: 1 target, Duration: 10 minutes/level, Casting Time: 10, AI Priority: 0) -- Target receives a +3 bonus to all saving throws against all cold attacks.  All cold damage taken is halved.  (Or it would, if there were any kind of cold attack anywhere in this game.)

#### 8.2.2 - 2nd Level Cleric Spells

Clerics of at least level 3 may memorize and cast the following spells (paladins in later games may learn these starting at level 11):

Find Traps (Range: caster, Duration: 30 minutes, Non-combat only) -- Detects traps on an ad hoc basis.

Hold Person (Range: 6, Area: 1...3 targets, Duration: 4 minutes + 1 minute/ level, Casting Time: 5, AI Priority: 7) -- Holds immobile up to 3 Medium- sized or smaller living humanoid targets.  A saving throw vs. spell (it should be vs. paralyzation) will negate the spell; it is at a -1 penalty if 2 creatures are targeted and at a -2 penalty if 1 creature is targeted.

A creature is, for the purpose of this spell:\
\* Medium-sized or smaller if its icon is 1x1; the separate Large flag is not checked\
\* humanoid if it is type 0 (humanoid) or 1 (monstrous humanoid).  In the Bestiary, "Monster" may be affected, but "Generic Monster" may not.

(This spell got nerfed in 2E, which requires all targets to be close to each other.  It got nerfed hard in 3E, which only allows one target; and targets also get additional saving throws to break free every round; \*and\* high Wisdom now grants a bonus to the saving throw.  And in 5E, it also requires the caster to concentrate to maintain the spell.  It's still a strong spell in 5E!  All this may or may not have anything to do with the infamous usefulness of this spell in the Gold Box games.)

Resist Fire (Range: 1, Area: 1 target, Duration: 10 minutes/level, Casting Time: 5, AI Priority: 2) -- Target receives a +3 bonus to all saving throws against all fire attacks.  All fire damage taken is halved.

Silence, 15' Radius (Range: 12, Area: 1 target, Duration: 2 minutes/level, Casting Time: 5, AI Priority: 4) -- Causes magical silence on the target, which moves with the targeted creature and causes silence in adjacent squares.  A saving throw can negate the spell.  A creature is silenced in a round if in a silenced area at any time in that round.

The AI will not use items if silenced; manually controlled characters are not under this restriction.

(This must specifically take effect upon a creature, unlike in the tabletop game.  The silence effect also does not stay with you for the rest of the round.)

Slow Poison (Range: 1, Area: 1 target, Duration: 1 hour/level, Casting Time: 1, AI Priority: 0) -- Target ally killed by poison will be revived (though with but 1 hit point to start) for the duration of the spell, even in the thick of combat.  The revived character will take 1 point of damage every 10 minutes, though hit points will not drop below 1 from this damage.  If the target does not receive a Neutralize Poison spell by the end of this spell's duration, full-blown death results.

(This does not have the tabletop game requirement of being cast within 1 turn per caster level of the target's death.)

Snake Charm (Range: 3, Area: All, Duration: 4+1d4 minutes, Casting Time: 5, AI Priority: 0) -- Charms snakes and snake-like creatures; may affect any number of snakes, so long as thir current hit point sum does not exceed the caster's current hit points (no saving throw).  There is no limit on area affected. Dragons are not sufficiently ophidian to count as snake-like, but scorpions somehow do count as snakes.

(Targeting does match what the PHB says -- it likewise doesn't set any kind of maximum on area affected.)

Spiritual Hammer (Range: caster, Duration: 1 minute/level, Casting Time: 5, AI Priority: 1) -- Summons a temporary magical hammer, which has a +1 magical bonus.  This hammer can be thrown; it will magically reappear in the caster's hands in that case.

(The magical bonus in the tabletop bonus does not apply to accuracy or damage, only to monster vulnerability.)

#### 8.2.3 - 3rd Level Cleric Spells

Clerics of at least level 5 may memorize and cast the following spells (paladins in later games may learn these starting at level 13):

Animate Dead (Area: All, Casting Time: 10, AI Priority: 2) -- Raises a fallen enemy or enemies (if cast in combat; maximum number of targets affected is the caster's level) or a single dead PC (if cast outside of combat) as undead who act as an allied NPCs (who cannot cast spells).  Any target must be a humanoid that isn't a monstrous humanoid (if the bestiary says it is a "Monster" that is OK; "Generic Monster" or "Monstrous Humanoid" are not).

Animated creatures are vulnerable to being turned as zombies by enemy clerics (regardless of HD), have base movement 6, lose all memorized spells, and are always controlled by the AI.  If reduced to 0 HP, they die; if level-drained, they are permanently killed.

Animated enemies do not stay with you beyond the end of combat, contrary to the documentation, but an animated PC remains so until either reduced to zero hit points or raised from the dead.

(Unlike the tabletop game, targets are animated with full hit dice and hit points, and the range limit of 10 feet does not exist here.  Also, you should have fun with this spell now, since it does not exist in any other Gold Box game.  It's sometimes said that was a PR move, but have you seen just how much code there is to handle Animate Dead?  I'd throw it away in favor of other features and fewer bugs.)

Cure Blindness (Range: 1, Area: 1 target, Casting Time: 10, AI Priority: 0) -- Cures all forms of blindness.

Cause Blindness (Range: 1, Area: 1 target, Duration: indefinite, Casting Time: 10, AI Priority: 3) -- If a successful melee combat attack roll is made, and the target fails a saving throw, blinds the target.  A blinded creature gets a -4 penalty to all of attack rolls, Armor Class, and saving throws until cured.

Cure Disease (Area: 1 target, Non-combat only) -- Cures all disease, which includes both regular disease and mummy rot.  This does not remove cumulative damage the disease may have inflicted.

(This works instantly; it doesn't take 10 minutes to several days as the tabletop version.)

Cause Disease (Range: 1, Area: 1 target, Duration: indefinite, Casting Time: 100, AI Priority: 4) -- If a successful melee combat attack roll is made, and the target fails a saving throw, causes disease in the target lasting for 1d6 \* 10 minutes.  Disease drains Strength (1 per hour, permanently; minimum\
3) and hit points (1 per 10 minutes; minimum 1) over time.

(By tabletop rules 1d6 \* 10 should be the time of onset, not how long the disease lasts.  The casting time of 100 is not a mistake; that's more or less what the PHB says, but the game engine doesn't properly support spells with a casting time that long.)

Dispel Magic (Range: 6, Area: diameter 3, Casting Time: 4, AI Priority: 5) -- Attempts to remove all magical effects, both positive and negative, from the target.  A Minor Globe of Invulnerability does not block this spell.  The base chance per effect is 50%.  If the caster is higher level than the caster of the effect, add 5% per level; if lower level, subtract 2% per level.  If cast outside of combat, affects only the chosen character and not the entire party.

Any dispellable effect that does not remember its caster level will instead use the lower 4 bits of the effect strength field as caster level.  This happens for:\
\* any temporary Strength-increasing effect\
\* Friends\
\* Mirror Image\
\* STIRGE (#61) blood drain

(In the tabletop game, this is supposed to be automatic against the caster's own magic, but the Gold Box games do not keep track of who was responsible for most effects.  This also has no effect on magical items in any way.  The tabletop rules also state a casting time of 6.)

Prayer (Range: caster, Area: All, Duration: 1 minute/level, Casting Time: 6, AI Priority: 5) -- Provides a +1 bonus to hit and to saving throws to all allies and a -1 penalty to hit and to saving throws to all enemies, so long as they are within 6 squares of the caster (no saving throw).

(Bonuses and penalties apply a maximum of once each.)

Remove Curse (Range: 1, Area: 1 target, Casting Time: 6, AI Priority: 0) -- Enables target to unequip cursed items, and dispels the Bestow Curse debuff.

Bestow Curse (Range: 1, Area: 1 target, Duration: 10 minutes/level, Casting Time: 6, AI Priority: 4) -- If a successful melee combat attack roll is made and the target fails a saving throw, inflicts a -4 penalty both to attack rolls and to all saving throws.

#### 8.2.4 - 7th Level Cleric Spells

This may only be cast from a scroll.

Restoration (Area: 1 target, Non-combat only) -- Restores 1 level to target; if more than one level was lost, the level requiring the lowest experience is restored first.  The experience regained is the minimum required to reach that level.  Hit points regained is equal to hit points drained divided by levels gained.  (This may not restore the correct number; HP drain is equal to pre-drain max HP divided by total levels, and rounding artifacts may occur.)  No effect if target has 0 lost levels; does not work properly on NPCs.

(This does not have the tabletop game requirement of being cast within 1 day per caster level of the draining attack.)

#### 8.3.1 - 1st Level Magic-user Spells

Magic-users may learn, memorize, and cast the following spells (rangers in later games may learn these spells starting at level 9):

Burning Hands (Range: 1, Area: 1 target, Casting Time: 1, AI Priority: 4) -- Inflicts 1 point of fire damage per level (no saving throw).

(The tabletop version affects a 3 square arc.)

Charm Person (Range: 12, Area: 1 target, Duration: indefinite, Casting Time: 1, AI Priority: 6) -- Charms one Medium-sized or smaller living humanoid target; this will not work on a target that is Large in either way, and a saving throw negates the spell.  Monsters charmed to your side have Morale 100.  You can counter a Charm Person spell with your own charm spell.

(Other damage inflicted upon the target does not apply a saving throw bonus, as happens in the tabletop game; the game doesn't maintain a history of who inflicted what damage when.)

Detect Magic (Range: caster, Duration: 2 minutes/level, Casting Time: 1, AI Priority: 0) -- All magical items are indicated with an asterisk.  An item is "magical" if it has a positive magical bonus, a positive saving throw bonus, or is cursed.

```text
Enlarge (Range: 2/level, Area: 1 target, Duration: 10 minutes/level, Casting
  Time: 1, AI Priority: 0) -- Increases the Strength of the target depending on
  caster's level:
  Level 1 - Strength 18        Level 6 - Strength 18(00)
  Level 2 - Strength 18(01)    Level 7 - Strength 19
  Level 3 - Strength 18(51)    Level 8 - Strength 20
  Level 4 - Strength 18(76)    Level 9 - Strength 21
  Level 5 - Strength 18(91)    Level 10 or higher - Strength 22
  This will not lower Strength.  You can get more than Strength 18 even if not
  a warrior.
```

(Both the documentation and tabletop rules say range is supposed to be 0.5/level.  The effect is also slightly different from the tabletop rules, which grant Strength 17 at level 1 and Strength 18 at level 2.  If you're wondering where this comes from, it's in the PHB, under the Psionics power Expansion.)

Reduce (Range: 2/level, Area: 1 target, Duration: 10 minutes/level, Casting Time: 1, AI Priority: 0) -- Dispels any Enlarge spell on the target, if it fails a saving throw vs. spell.  Does not actually reduce the damage of the target otherwise, as the tabletop version does; the documentation to later games implies this is a deliberate feature of the computer version.

(Both the documentation and tabletop rules say range is supposed to be 0.5/level.)

Friends (Range: caster, Area: All, Duration: 1 minute/level, Casting Time: 1, AI Priority: 0) -- Raises Charisma by 2d4, with a cap of 25; increases above 18 do not help.

(Contrary to both the documentation and the tabletop rules, this does not allow a saving throw.)

Magic Missile (Range: 6+4/level, Area: 1 target, Casting Time: 1, AI Priority:\
6) -- Launches unerring missiles that do 1d4+1 damage each (no saving throw), with an additional missile gained at every odd-numbered level.  You must launch all missiles at a single target.

(There is no damage cap as there is in later editions; the tabletop version also permits you to launch missiles at different targets.)

Protection from Evil (Range: 1, Area: 1 target, Duration: 2 minutes/level, Casting Time: 1, AI Priority: 1) -- Same as the clerical spell, aside from duration and casting time.

Protection from Good (Range: 1, Area: 1 target, Duration: 2 minutes/level, Casting Time: 1, AI Priority: 2) -- Same as the clerical spell, aside from duration and casting time.

Read Magic (Range: caster, Duration: 2 minutes/level, Non-combat only) -- Enables identification of magical scrolls readied by the caster.  This will then allow the caster to learn such spells.  (Identifying the scroll in a shop does the same thing.)

Shield (Range: caster, Duration: 5 minutes/level, Casting Time: 1, AI Priority:\
3) -- This has multiple effects: (1) Target is undamaged by the Magic Missile spell; (2) If this is better than the caster's AC, grants AC 3, with no bonus against rear attacks; (3) +1 bonus to all saving throws.

(This does not vary the AC between 2, 3, or 4 as the tabletop version.  It also does not block damage from a Wand of Magic Missiles.)

Shocking Grasp (Range: 1, Area: 1 target, Casting Time: 1, AI Priority: 4) -- If a successful melee combat attack roll is made, inflicts level+1d8 electrical damage (no saving throw).

Sleep (Range: 3+4/level, Area: diameter 3, Duration: 5 minutes/level, Casting Time: 1, AI Priority: 7) -- Puts to sleep 4d4 points worth of living creatures (no saving throw).  Points are a function of hit dice, as follows:

```text
  HD   Points
   0        1
   1        1
   2        2
   3        4
   4        6
   5       10 (for creatures with a race of monster; 20 otherwise)
  6+       20 (always unaffected)
```

(This will never affect more than nine targets, because it is a diameter 3 spell.  According to both the documentation and the tabletop game rules, this should have a range of 3+1/level.  The tabletop version doesn't work on 5 HD creatures; it works here because tabletop 4+4 HD is converted to 5 HD.)

#### 8.3.2 - 2nd Level Magic-user Spells

Magic-users of at least level 3 may learn, memorize, and cast the following spells (rangers in later games may learn these starting at level 13):

Detect Invisibility (Range: caster, Duration: 5 minutes/level, Casting Time: 2, AI Priority: 1) -- Enables caster to see creatures with invisibility.

Invisibility (Range: 1, Area: 1 target, Duration: indefinite, Casting Time: 2, AI Priority: 2) -- Target is granted invisibility.  Invisibility is lost if the target attacks or casts any spell.  You cannot launch a ranged attack against a creature you cannot see, nor can you make an attack of opportunity against it if it moves away from you; even permitted attacks receive a -4 penalty to-hit.  This effect is described in "D"isplay as "invisibility", which differs from "invisible".

Knock (Non-combat only) -- Attempts to open a locked or magically barred door. In Pool of Radiance, if you have this option and you actually have the spell memorized, it always works.

Mirror Image (Range: caster, Duration: 2 minutes/level, Casting Time: 2, AI Priority: 3) -- Creates 1d4 fake versions of the caster.  These dance about close to the caster, so that any attack that specifically targets the caster may instead target one of them instead; the caster and each of the images all have equal chances of being targeted.  Any fake version struck is automatically dispelled.

(This is how it should work, and does starting in Secret of the Silver Blades, but it only works for targeted spells in Pool of Radiance unless you apply the patch in Code Hacking.)

Ray of Enfeeblement (Range: 1+1/level, Area: 1 target, Duration: 1 minute/ level, Casting Time: 2, AI Priority: 2) -- Reduces melee damage done by 25%; a saving throw negates the spell.  This does not directly affect Strength.

(According to both the documentation and the tabletop game rules, this should have a range of 1+0.25/level.  Also, the +2%/level bonus the tabletop version has is not present.  If you've heard this is a good spell, that's the 3E version, where it is 1st level and doesn't permit a saving throw.)

Stinking Cloud (Range: 3, Area: 2 by 2 square, Duration: 1 minute/level, Casting Time: 2, AI Priority: 7) -- Creates a 2 by 2 square cloud of choking gas, with its upper left corner at the targeted square.  A creature must roll a saving throw vs. poison if it is (1) not already affected by Stinking Cloud; (2) not animated; and (3) not immune to poison:\
\* If the saving throw fails, the creature chokes with nausea, and is helpless for 1d4+1 rounds.  Immunity to paralysis does not protect against this.\
\* If the saving throw succeeds, the creature is still coughing, with penalties applied for the rest of the current round:\
\* +4 penalty to Armor Class (but no worse than AC 10);\
\* loss of any modifiers for Dexterity and for any shield;\
\* loss of the ability to cast spells;\
\* for the AI only, loss of the ability to use items. The creature must save again if still in the cloud the next round.

A vulnerable AI-controlled creature is far more reluctant to enter the cloud than in later games.  Unlike in later games, monsters do not need to re-save against this spell if this is cast on them while there is already a Stinking Cloud there.  The AI will not cast this spell unless it can catch at least one enemy in the cloud.

(While notoriously strong in D&D 1E, this spell is less effective even in 2E. This also may work on undead in some non-IBM versions.)

Strength (Range: 1, Area: 1 target, Duration: 1 hour/level, Non-combat only) -- Increases Strength by 1d4 if a magic-user, 1d6 if a cleric or thief, or 1d8 if a fighter.  For the purpose of this spell, 1 point of added Strength is equivalent to 10 percentage points of extraordinary Strength for a fighter. This cannot increase Strength above 18 for non-fighter, or above 18(00) for fighter.

(There is no provision for correct behavior if the target has levels in any of paladin, ranger, monk, or druid.)

#### 8.3.3 - 3rd Level Magic-user Spells

Magic-users of at least level 5 may learn, memorize, and cast the following spells:

Blink (Range: caster, Duration: 1 minute/level, Casting Time: 1, Combat only, AI Priority: 2) -- Caster starts to blink.  A blinking creature will blink out after acting.  Once blinked out, the creature may not be specifically targeted, and can only be hit by area attacks.  While this may only be cast in combat, it may last into a succeeding combat.

(Unlike the tabletop game, which randomizes the blink, this will not in any way hamper the blinking creature's own attacks; it's a much more powerful defense in the Gold Box games than in the tabletop game.  A blinking creature may also be attacked in melee by moving into it, which I don't think was an intended feature, since "A"im won't work.)

Dispel Magic (Range: 12, Area: diameter 3, Casting Time: 3, AI Priority: 2) -- Same as the clerical spell aside from range and casting time.

Fireball (Range: 10+1/level, Area: diameter 5 outdoors, diameter 7 indoors, Casting Time: 3, AI Priority: 7) -- Inflicts (level)d6 fire damage to each creature in the area of effect; a successful saving throw halves damage taken.  The AI will not cast this spell unless it can catch at least three enemies in the blast.

(There is no damage cap as there is in later editions.)

Haste (Range: 6, Area: diameter 5, Duration: 3 minutes + 1 minute/level, Casting Time: 3, AI Priority: 3) -- Cancels an existing Slow effect and doubles both movement and number of physical attacks; affects only allies; ages any affected recipients by one year.

(This does not provide a bonus to initiative or incur a system shock check as the tabletop version does.)

Hold Person (Range: 12, Area: 1...4 targets, Duration: 2 minutes/level, Casting Time: 3, AI Priority: 6) -- Like the 2nd level cleric spell, but all of range, number of possible targets, duration, saving throws, and casting time are different.  The saving throw penalty is at a -1 penalty if 2 creatures are targeted, and at -3 if 1 creature is targeted.

Invisibility, 10' Radius (Range: 1, Area: diameter 3, Duration: indefinite, Casting Time: 3, AI Priority: 1) -- Casts Invisibility on all creatures in range, friend or foe.

(Unlike the tabletop version, this invisibility is not broken even if you move away from the target, and even if the target itself breaks invisibility.)

Lightning Bolt (Range: 4+1/level, Area: 8 squares, Casting Time: 3, AI Priority: 7) -- The lightning bolt from by this spell inflicts (level)d6 electrical damage to all creatures struck; a successful saving throw halves damage taken.  The lightning bolt starts on the targeted square, and travels in the same direction for 8 squares thereafter.  If the bolt hits a wall or other terrain feature, it will reflect back towards the caster (and not at the angle of incidence).  Such a reflected bolt can thus hit creatures a second time, or rebound all the way to the caster.

(There is no damage cap as there is in later editions.)

Protection from Evil, 10' Radius (Range: 1, Area: 1 target, Duration: 2 minutes/level, Casting Time: 3, AI Priority: 1) -- As Protection from Evil but for casting time, and the protection extends to any adjacent ally.

Protection from Good, 10' Radius (Range: 1, Area: 1 target, Duration: 2 minutes/level, Casting Time: 3, AI Priority: 2) -- As Protection from Good but for casting time, and the protection extends to any adjacent ally.

Protection from Normal Missiles (Range: 1, Area: 1 target, Duration: 10 minutes/level, Casting Time: 3, AI Priority: 3) -- Grants immunity to all nonmagical thrown weapons and nonmagical launched missiles.

(This does not reduce the damage from magical missiles as the tabletop version does.)

Slow (Range: 9+1/level, Area: diameter 5, Duration: 3 minutes + 1 minute/level, Casting Time: 3, AI Priority: 5) -- Cancels an existing Haste spell and halves both movement and number of physical attacks (no saving throw).  This affects only enemies, up to a maximum of 1 target/level.

(This does not penalize initiative by 2, affect allies, or stack cumulatively with itself, as the tabletop version does.)

### 8.4 - Spell Summary

Many details (especially the effect of a successful saving throw) are elided to fit this neatly into a table.

Duration (Dur.) is in minutes. Casting time (CT) is in segments (and divided by 3 in Gold Box games). "AI Pr" = AI priority; "s.t." = saving throw

```text
Clerical                                     AI
Spell Name            Range  Area   Dur.  CT Pr Effect
-----------------     ----- ----- ------  -- -- -------------------------------
Bless                     6 dia 5      6  10  2 +1 to-hit; +5 morale
Curse                     6 dia 5      6  10  3 -1 to-hit; -5 morale
Cure Light Wounds         1 1 tar      -   5  1 cure 1d8
Cause Light Wounds        1 1 tar      -   5  2 dam 1d8
Detect Magic           self     -     10   1  0 highlight magical
Protection from Evil      1 1 tar    3/L   4  1 +2 bonus to AC/s.t.
Protection from Good      1 1 tar    3/L   4  2 +2 bonus to AC/s.t.
Resist Cold               1 1 tar   10/L  10  0 half cold dam, +3 s.t.

Find Traps             self     -     30  NC  - ad hoc trap detect
Hold Person               6 3 tar  4+1/L   5  7 paralyze humanoids, null w/save
Resist Fire               1 1 tar 10+3/L   5  2 half fire dam, +3 s.t.
Silence, 15' Radius      12 1 tar    2/L   5  4 prevents spellcasting
Slow Poison               1 1 tar   60/L   1  0 temp. poison revival
Snake Charm               3 level    1/L   5  1 charm snakes
Spiritual Hammer       self     -    1/L   5  1 temp. hammer +1

Animate Dead              - level  indef  10  2 zombification
Cure Blindness            1 1 tar      -  10  0 cure blindness
Cause Blindness           1 1 tar  indef  10  3 inflict blindness
Cure Disease              1 1 tar      -  NC  - cure disease
Cause Disease             1 1 tar 1d6*10 100  4 inflict disease
Dispel Magic              6 dia 3      -   4  3 removes effects
Prayer                 self     -    1/L   6  5 +1/-1 to-hit/s.t.
Remove Curse              1 1 tar      -   6  0 cure curse
Bestow Curse              1 1 tar   10/L   6  4 inflict curse

Magic-User                                   AI
Spell Name            Range  Area   Dur.  CT Pr Effect
-----------------     ----- ----- ------  -- -- -------------------------------
Burning Hands             1 1 tar      -   1  4 dam L fire
Charm Person             12 1 tar  indef   1  6 charm humanoid, null w/save
Detect Magic           self     -    2/L   1  0 highlight magical
Enlarge                 2/L 1 tar   10/L   1  0 increase Strength
Reduce                  2/L 1 tar   10/L   1  0 remove Enlarge
Friends                self     -    1/L   1  0 +2d4 Charisma
Magic Missile         6+4/L 1 tar      -   1  6 dam 1d4+1 per (L+1)/2
Protection from Evil      1 1 tar    2/L   1  1 +2 bonus to AC/s.t.
Protection from Good      1 1 tar    2/L   1  2 +2 bonus to AC/s.t.
Read Magic             self     -    2/L  NC  - identify spell scrolls
Shield                 self     -    5/L   1  3 +1 bonus to s.t. and more
Shocking Grasp            1 1 tar      -   1  4 dam 1d8+L electrical
Sleep                 3+4/L dia 3    5/L   1  7 inflict sleep

Detect Invisibility    self     -    5/L   2  1 see invisible
Invisibility              1 1 tar  indef   2  2 invisibility
Knock                     -  lock      -  NC  - magical unlock
Mirror Image           self     -    2/L   2  3 1d4 illusionary images
Ray of Enfeeblement   1+1/L 1 tar    1/L   2  2 -25% melee damage
Stinking Cloud            3   2x2    1/L   2  7 inflict nausea, choking w/save
Strength                  1 1 tar   60/L  NC  - +1d(4 or 6 or 8) Strength

Blink                  self     -    1/L   1  2 blink
Dispel Magic             12 dia 3      -   3  2 removes effects
Fireball             10+1/L dia ?      -   3  7 dam Ld6 fire, half w/save
Haste                     6 dia 5  3+1/L   3  3 double movement/attacks
Hold Person              12 4 tar    2/L   3  6 paralyze humanoids, null w/save
Invisibility, 10'         1 dia 3  indef   3  1 invisibility
Lightning Bolt        4+1/L  8 sq      -   3  7 dam Ld6 elect., half w/save
Prot. from Evil, 10'      1 1 tar    2/L   3  1 +2 bonus to AC/s.t.
Prot. from Good, 10'      1 1 tar    2/L   3  2 +2 bonus to AC/s.t.
Prot. Normal Missiles     1 1 tar   10/L   3  3 immunity to normal missiles
Slow                  9+1/L dia 5  3+1/L   3  5 half movement/attacks

Item                                         AI
Spell Name            Range  Area   Dur.  CT Pr Effect
-----------------     ----- ----- ------  -- -- -------------------------------
Restoration scroll        1 1 tar      -   6  0 restore 1 drained level
Potion of Speed        self     -    5d4   0  3 double movement/attacks
Keoghtum's Ointment       1 1 tar      -   0  1 cure 8+1d4 and disease
Potion of Giant Str.   self     -  50-80   0  1 Strength 21
Javelin of Lightning      9  3 sq      -   0  7 dam 20+1d6 elect., half w/save
Wand of Paralyzation      6 1 tar    5d4   0  7 paralyze any, half w/save
Potion of Healing      self     -      -   0  1 cure 2d4+2
Dust of Disappearance     1   var    var   0  2 invisible
Necklace of Missiles      7 dia 7      -   0  7 dam (1d3 * 2 + 1)d6
Wand of Magic Missiles   12 1 tar      -   0  6 dam 2d4+2
Manual of Bodily H.    self     -      -  NC  - Constitution +1 after 1 month
```

### 8.5 - Temple Spells

The following curative spells are available in temples.

```text
                     Gold
Spell                Cost
Cure Blindness       1000
Cure Disease         1000
Cure Light Wounds     100  Restores 1d8 hit points
Cure Serious Wounds   350  Restores 2d8+1 hit points
Cure Critical Wounds  600  Restores 3d8+3 hit points
Neutralize Poison    1000  Restores life to a poisoned character
Raise Dead           5500  Does not require resurrection survival roll
Remove Curse         3500
Stone to Flesh       2000  Does not require system shock roll
```

Raise Dead works in several special ways:\
\* It works on Animated characters.\
\* There is no chance of failure; the manual suggests the Constitution survival roll exists, but it doesn't.\
\* It works on elves, even though it's not supposed to.  A temple is thus more skilled at healing your party than it ever will be itself.  This is similar to how a lot of other classic CRPGs work (examples include Wizardry 1/2/3/5; Ultima 3/6; Might and Magic 1 through 8; Bard's Tale 1/2) even though this doesn't happen in the tabletop game.\
\* It always deducts one point of Constitution, all the way down to 0 (it cannot drop below 0).\
\* It can reduce your maximum hit points.

Heal, Restoration, and Resurrection are not available.
