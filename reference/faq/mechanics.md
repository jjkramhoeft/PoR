> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

## 7 - Game Mechanics

### 7.1 - Mechanics Introduction

The Gold Box games are fundamentally based on the three standard AD&D 1st Edition (D&D 1E) rulebooks: the Player's Handbook, the Dungeon Master's Guide, and the Monster Manual.  Some rules from Unearthed Arcana (mostly items) are applied, as well as some monsters from Monster Manual II.  The major exception to this is THAC0, which is (mostly) a 2E phenomenon; 2E came out not too long after Pool of Radiance did.  D&D 3E did not exist until years after the last Gold Box game was released.

"D&D 1E" is an unambiguous term for "AD&D 1st Edition"; the editions before it are usually referred to as OD&D and BECMI, which do not come up as often in CRPGs.

The tabletop game uses dice of 4, 6, 8, 10, 12, and 20 sides.  The notation XdY indicates the sum of rolling X Y-sided dice; a standard roll of two cubical dice is represented as 2d6 and yields a number between 2 and 12.

The Gold Box games predate the invention of modern robust pseudorandom number generators (the Mersenne Twister was not invented until 1997), so random numbers in this game are not rigorously random.  As is typical for pseudorandom number generators that old, you will often get clustering effects.  (Example: if the game rolls d20 100 times, on average you will actually get 5 of each number, but the 1s and 20s will tend to cluster together more than you would expect statistically.  This effect is clearest when casting Fireball; you will get both very low and very high damage rolls far more often than would happen if the die rolls were truly random.)

Many of the rules here apply to all the Gold Box games, with known exceptions indicated.  The major exception is spellcasting classes in the Dragonlance games, which have their own rules.

### 7.2 - Hit Points and Status Conditions

Hit points should almost need no introduction.  A character is knocked unconscious if reduced to 0 hit points or fewer.  Between -1 and -9 hit points, 1 hit point is lost every round, unless one of the following happens: another character issues the "B"andage command (which has unlimited range), you cast any cure spell on the character, or you win the combat.  Any of these will bring the PC up to 0 hit points and stabilize the character.  At -10 or fewer hit points, the PC dies.  Nothing else can harm such an unconscious character.

(Being reduced below 0 hit points doesn't debilitate you as the tabletop game does, nor does it outright kill you as in 2E or most classic CRPGs.  Also, the death from massive damage rule introduced in 2E does not exist in 1E or the Gold Box games.)

When rolling hit points at level 1, the minimum hit point roll is 2/3 of the number of sides of the die.

Fleeing a combat will result in the permanent loss of any disabled characters left behind.

Death is much harder to fix than in most modern CRPGs; the standard Raise Dead spell results in permanent Constitution loss (though it both always works and works on elves, neither of which is expected behavior).  The higher-level Resurrection spell is not available at Pool of Radiance temples.  If you are not above exploiting bugs, you can raise a Dead character by casting Cause Light Wounds (which will not always work, as you need to succeed on a touch attack roll) or Burning Hands (always works in this game) in combat.

Animated results from casting Animate Dead on a Dead character.  Such a character is under the control of the computer, and will only engage in physical combat (no spells or items).  It can only be fixed with the Raise Dead spell.  Animated characters count as undead and may be turned or destroyed by enemy clerics as zombies.  They are killed if reduced to 0 HP, and are permanently killed if level-drained (not an actual D&D 1E rule as far as I know; likely in place to stop players from gaining any advantage from deliberate level drain).

Stoned (character turned into a statue) can be fixed with a Stone to Flesh spell, which in this game you can only get at a temple (even though it's not a clerical spell).

Gone means just that -- a Gone character is permanently dead and irrecoverable (aside from special in-game circumstances, or restoring or editing a saved game).

Poison in D&D 1E does not work in the classic CRPG way of causing gradual hit point loss.  It instead "kills" you if you fail your saving throw.  This form of death may be fixed with the Neutralize Poison spell, which in this game may only be cast in temples.  The Slow Poison spell will temporarily work to revive the character, and will work in the middle of combat, but at the end of that spell's duration will cause the PC to die outright if you do not get Neutralize Poison cast before that.

Blinded characters receive a -4 penalty to all of attack rolls, Armor Class, and saving throws.  (They do not treat all enemies as invisible, as they do in the tabletop game.)

Disease will drain 1 hit point every 10 minutes (this will not cause hit points to drop below 1), as well as 1 Strength every hour (this will not cause Strength to drop below 3, but is permanent).  Disease will also prevent proper hit point restoration.  This can be cured by the Cure Disease spell, Keoghtum's Ointment, or (in later games) a paladin's power.

Mummy rot is a separate condition.  You have 1d6 months to survive; at the end of every month, the victim loses 2 points of Charisma permanently (minimum 3). At the end of this period, the victim dies permanently.  Also, magical healing does not work, and natural healing is slowed by 90% to 1 hit point every 10 days.  Cure Disease will cure mummy rot.

Charmed is a condition caused by a variety of spells (Charm Person, Snake Charm) or some monster special attacks.  A charmed creature will fight for the other side while charmed, though it cannot be commanded.  A physical attack by a charmed creature's ally targeting the charmed creature automatically breaks the charm.  (Magical attacks do not have this effect.)  The manual says that you can keep charmed enemies after combat, but this is not true -- they will instead disappear together with whatever treasure they were carrying.  Aside from a physical attack, this can be fixed with another charm spell (though you will still be unable to actually command the character), or Dispel Magic.

Helplessness is caused in combat by a variety of spells (Sleep, Stinking Cloud, Hold Person) or some monster special attacks.  Any physical attack on a helpless defender automatically hits and sets defender status to dying with -5 hit points.  (This is only supposed to happen in D&D 1E; in 2E and later, extra conditions apply if you want to automatically slay a helpless defender.)

### 7.3 - Time

```text
There are 10 segments in 1 minute; (segments are not tracked outside combat)
           10 minutes in 1 turn; ("minute" and "round" are synonymous)
              6 turns in 1 hour; ("round" and "turn" are not the same)
             24 hours in 1 day; (a "week" of 7 days exists in the base rules)
              30 days in 1 month; (always, like in Middle-earth)
            12 months in 1 year; (13-month years often are the case elsewhere)
            256 years as the engine time limit.
```

Other time units:\
\* When resting, the Gold Box games also considers a tick of 5 minutes, but that is not elsewhere used or tracked.\
\* The tabletop game has a "week" of 7 days, but that is never considered here.\
\* The Forgotten Realms have a "tenday" of 10 days, but that is not used in Pool of Radiance; it does show up in some other D&D Gold Box games.

The standard Forgotten Realms calendar adds extra days to bring the year to 365 or 366 days (and is always a pure solar calendar like the modern Gregorian calendar), though this intercalation does not occur in the Gold Box games.

```text
Units of time longer than a day have very little influence on gameplay.   You
need to gain about 20 years before aging starts to become a problem at all, yet
you do not normally age by means other than by casting Haste (see below for
exception).  The effects of old age are not implemented by Pool of Radiance
even then.  In later games you can find and even buy Elixirs of Youth to reduce
your age anyway.
```

The sun rises at 00:00 and sets at 14:00; this always applies, as the Gold Box games have an eternal equinox.  The day/night cycle usually does not affect gameplay; the major exception is that the shops and city hall in New Phlan are only open during the day.

It takes 1 minute to move forward one square in the first-person view, and 10 minutes to thoroughly search the current square.  Moving in the overland view takes 12 hours per square.

In the Gold Box games, there is rarely urgency to hurry, even if you are pursuing bad guys; urgency is usually implemented by making it difficult or impossible to rest.  The main exception in this game is that the Valhingen Graveyard mission will get harder as you progress; even then, you are better off taking the time to become as powerful as you can before undertaking it.

Combat is divided into rounds; 1 round is 1 minute (this is different from D&D 3E and later).  A round is divided into segments (10 in both practice and theory) which last roughly several seconds each.  Time spent in combat does advance the game clock, but individual segments do not do so.

If you remove a character from your party, the character is frozen in time, including any timed effects (which are remembered).

The Gold Box game takes place early in 1358 DR (typical for Forgotten Realms 1E tabletop gaming); the Adventurer's Journal references the Flight of the Dragons happening in the Year of the Worm (1356 DR) two years ago.  The tabletop version explicitly takes place in 1357 DR, in the months of Mirtul\
(May) and Kythorn (June), four months before the tabletop Curse of the Azure Bonds.

In D&D 2E and later, Pool of Radiance is retconned to take place in 1340 DR, and what happens is the novel.  Pools of Darkness, the last of the game series (second of the novel series), then takes place in 1350 DR.  The Gold Box games take place in an alternate timeline, and anything happening in 1358 DR and later that happens in D&D 2E or later sources generally can't happen.  Many events revolve around the Time of Troubles, which shakes up godly power and can't happen in the Gold Box timeline.

The game can keep track of 256 years of play (equal to 3,072 months, 92,160 days, 2,211,840 hours, 13,271,040 turns, or 132,710,400 minutes).  Once that much time has elapsed, some strange bugs kick in -- your characters will age by 1 year every minute, for instance.  (This is a de facto time limit on play -- almost all adventure games, CRPGs, or strategy games have one in some fashion.)

There is no in-game way to know how much time has elapsed, even though the engine has that information.  Don't worry about the time limit; even with leisurely play, the game shouldn't take more than several in-game years.

### 7.4 - Experience and Gaining Levels

D&D popularized the very concept of gaining experience (XP) and gaining discrete power-ups at levels of experience.  The amount of experience needed to gain a level is listed under the section for each individual class.

Characters must be Okay at the end of a battle to receive experience; just having positive hit points is not sufficient.  Any sleep or paralysis is still okay, which doesn't necessarily happen even in other D&D computer adaptations. Single-classed characters with at least 16 in all primary statistics receive a 10% bonus to experience earned.

Monsters are worth experience, listed in the Detailed Bestiary.  In the specific case of a duel, defeating your opponent is worth 100 XP per hit die.

Treasure can be worth experience too.  Experience for magical items varies by item.  Any magical item with a plus is worth 400 XP per plus.  For other cases, see the Magic Items section.  (This is different from the standard rule of thumb in the tabletop game, where experience value is 20% of the gold value of the item.)

(This seems strange, as treasure these days is almost always treated as its own reward, but in the days before D&D 1E, treasure was the primary way to get experience.  That meant that you would find gold for no other reason than to get experience, which in turn led to the problem of having gold and nothing to spend it on.  Yes, that problem predates the home computer.)

You do not gain experience for a monster or anything it carries if its name is blue (i.e., monster is charmed) at the time it is killed.

Any character who ran away, is unconscious or dead, or is otherwise not in play will take an experience share but not actually gain it.

Unlike most modern games, gaining a level is not automatic.  You must go to a class-specific training hall to do so (this is only possible in New Phlan), and pay 1000 gold (200 platinum).

You cannot gain more than one level in one class at a time.  If you have enough experience to go up more than one level in one class, doing so will cause you to lose just enough experience so that you are 1 experience point short of another level; this will not cause you to lose already earned levels in a different class.  The traditional Gold Box way to get that next experience point is to get into a tavern brawl.

If you are a multi-classed character (only non-humans may multi-class, and in fact there's not much point in playing a non-human if you do not), experience is evenly divided between your classes.  (This is always rounded down, which is not the case in the tabletop game.)  This will mean you will progress in your classes at different rates.  This division happens even if you have reached the maximum level for one of your classes.

When gaining a level as a multi-classed character, the normal rules from the tabletop game or later Gold Box games for gaining maximum hit points do not apply.  Instead, follow the following steps:\
(1) roll hit point die for the level gained\
(2) add all the Constitution modifiers for \*every\* class the character has\
(3) divide by the number of classes the character has, rounding down\
(4) if below 1, set to 1 For levels beyond where you roll a die, you instead gain a fixed specific number of hit points if single-classed (and should gain 1 if multi-classed, though that rule is not properly applied until Secret of the Silver Blades).

Dual-classing, which only humans can do, is not implemented in Pool of Radiance.  It is in later games, so you can plan for it.  You must have at least 15 in the primary statistics of your original class, and at least 17 in the primary statistics of your destination class.  You may not use most abilities of the old class, other than hit points, until your new class's level is higher.  You may then use all the abilities of the old class freely, except for the ability to wear armor if you want to cast magic-user spells (this does not apply if you were a ranger of 9th level or higher) or if you want to use thief abilities.  Tabletop game rules permit you to change classes more than once so long as you never return to a previous class, but you may only ever do so once per character in the Gold Box games.

Non-humans have a racial limit to how many levels they can gain in most classes, which often depend on the class's primary statistic.  This was one of the most hated rules of 1E/2E before it was dropped in 3E.  Thieves and humans have no such restrictions.  This is in addition to the limits imposed by Pool of Radiance itself; these game level limits are extended as you move on to the sequels, but racial level limits never are.

Some undead have a level-draining attack -- one of the most feared attacks in 1E/2E.  If such an attack hits, the affected character will lose one or two levels and the corresponding experience; multi-classed characters lose the levels requiring the most experience.  The Restoration spell (normally 7th level, but you can find quite a few scrolls with it as treasure) will mostly fix this, but will only restore just enough experience to restore the lost level.

(No, there is no way I've been able to find to exploit deliberately draining yourself.  This generally exists in any game with level-draining that doesn't go out of its way to prevent it, and SSI looks like it spent significant development time doing that; my standard example of a CRPG where you \*can\* is Ultima 5.)

#### 7.5.1 - Statistic: Strength

```text
          +To  +To  Carry -Open Doors-  Monster with
   Score  Hit  Dam  Capac   Easy  Hard  this strength
     1-3   -3   -2    162    1/6     -
       3   -3   -1    162    1/6     -
     4-5   -2   -1    262    1/6     -
     6-7   -1    0    362    1/6     -
     8-9    0    0    512    2/6     -
   10-11    0    0    512    2/6     -
   12-13    0    0    612    2/6     -
   14-15    0    0    712    2/6     -
      16    0   +1    862    3/6     -
      17   +1   +1   1012    3/6     -
      18   +1   +2   1262    3/6     -
18/01-50   +1   +3   1512    3/6     -
18/51-75   +2   +3   1762    4/6     -
18/76-90   +2   +4   2012    4/6     -
18/91-99   +2   +5   2512    4/6   1/6
   18/00   +3   +6   3512    5/6   2/6  Ogre
      19   +3   +7  *4512   *7/8   3/6  Hill giant
      20   +3   +8   5512   *7/8   3/6  Stone giant
      21   +4   +9   6512  *9/10   4/6  Frost giant
      22   +4  +10   8012 *11/12   4/6  Fire giant
      23   +5  +11   9512 *11/12   5/6  Cloud giant
      24   +6  +12  12512 *19/20   7/8  Storm giant
      25   +7  +14  15512 *23/24 *9/10  Titan
```

"+To-hit" only affects melee attacks, not missile attacks. "+To-dam" affects primary melee weapon damage; penalties cannot cause damage to drop below 1 unless you cannot cause damage to begin with.  It does not affect thrown weapons (this does happen in D&D 2E), and it also does not affect missiles shot from a launcher unless you are firing from a Fine Composite Long Bow. "Carry capac" measures unencumbered carrying capacity; you can actually carry up to 988 extra coins of weight beyond the limit without magical assistance. Encumbered carrying capacity is not precisely codified in D&D 1E.  The carry limit for Strength 19 is incorrect by D&D 1E rules; it should be 5012 (though this makes the resulting code simpler). "Open doors" is the standard probability for opening a stuck or heavy door in one try.  If you try to "B"ash open a door, this chance of success is checked for every character, depending on the door difficulty, as above but:\
\* A character with Strength 19...25 cannot bash down an easy-to-bash door at all (which is a bug).\
\* A character with Strength 25 (not possible without cheating) is guaranteed to bash down a hard-to-bash door.

Non-human fighters have a maximum level dependent on their Strength; see Class: Fighter for details.

Strength is the primary statistic for fighters; a single-classed fighter with Strength 16 or more receives a 10% bonus to experience earned.  Strength is also a primary statistic for paladins and rangers in later games. A fighter with 18 Strength also gets to roll percentile dice for exceptional Strength; non-warriors do not get this roll. The tabletop class minima for Strength are not enforced except when you first roll a character.

#### 7.5.2 - Statistic: Intelligence

This is only of any importance at all for classes that can cast magic-user spells.

There are minimum Intelligence requirements for casting 5th and higher level magic-user spells (which won't be an issue at all until later in Curse of the Azure Bonds).

Intelligence is the primary statistic for magic-users; a single-classed magic- user with Intelligence 16 or more receives a 10% bonus to experience earned. Intelligence is also a primary statistic for rangers in later games.

Number of languages you can learn is never relevant; the chance to learn a spell is 100% if it can be learned at all; and there are no minimum or maximum numbers of spells you can learn per level.  (Intelligence affects all of these in the tabletop game.)

Intelligence also does not grant you bonus spells, as it does in later D&D editions.  At low levels, a magic-user is going to run out of spells quickly. Not for nothing is a level 1 magic-user nicknamed "Sleep spell on legs". The tabletop class minima for Intelligence are not enforced except when you first roll a character.

#### 7.5.3 - Statistic: Wisdom

```text
       Cleric
Score  Spells
  3-8  not eligible to be a cleric
 9-12  no bonus spells
   13  Bonus L1 spell
   14  Bonus L1 spell
   15  Bonus L2 spell
   16  Bonus L2 spell
   17  Bonus L3 spell; minimum needed for 6th level cleric spells
   18  Bonus L4 spell; minimum needed for 7th level cleric spells
```

Wisdom is the primary statistic for clerics; a single-classed cleric with Wisdom 16 or more receives a 10% bonus to experience earned.  Wisdom is also a primary statistic for both paladins and rangers in later games.

The tabletop game rules for a chance of spell failure below Wisdom 13 are not enforced, and the minima for Wisdom are not enforced except when you first roll a character.  Wisdom above 18 also will not grant additional spells as described in DD.

The Wisdom saving throw bonus described in the D&D 1E PHB is not implemented.

#### 7.5.4 - Statistic: Dexterity

```text
                     ---- Thief Skill Adjustments -----
                                   Find/
       React   Def.    Pick  Open Remove   Move Hide in
Score  /Miss   Adj.  Pocket Locks  Traps Silent Shadows
    3     -3     +4     N/A   N/A    N/A    N/A     N/A
    4     -2     +3     N/A   N/A    N/A    N/A     N/A
    5     -1     +2     N/A   N/A    N/A    N/A     N/A
    6      0     +1     N/A   N/A    N/A    N/A     N/A
  7-8      0      0     N/A   N/A    N/A    N/A     N/A
    9      0      0    -15%  -10%   -10%   -20%    -10%
   10      0      0   -10%*   -5%   -10%   -15%     -5%
   11      0      0     -5%     0    -5%   -10%       0
   12      0      0       0     0      0    -5%       0
   13      0      0       0     0      0      0       0
   14      0      0       0     0      0      0       0
   15      0     -1       0     0      0      0       0
   16     +1     -2       0  +5%*      0      0       0
   17     +2     -3     +5%  +10%      0    +5%     +5%
   18     +3     -4    +10%  +15%    +5%   +10%    +10%
   19     +3     -4    +15%  +20%   +10%   +12%    +12%
   20     +3     -4   +20%* +25%*  +15%*  +15%*   +15%*
   21     +4     -5   +25%* +30%*  +20%*  +18%*   +18%*
   22     +4     -5   +30%* +35%*  +25%*  +20%*   +20%*
   23     +4     -5   +35%* +40%*  +30%*  +23%*   +23%*
   24     +5     -6   +40%* +45%*  +35%*  +25%*   +25%*
   25     +5     -6   +45%* +50%*  +40%*  +30%*   +30%*
```

"React/Miss" modifies both:\
\* initiative;\
\* to-hit bonus for missile launchers (bows, crossbows, slings), and also javelins, holy water, flasks of oil and boulders. "Def. Adj." is the modifier to AC (the lower, the better). "Pick Pocket", "Open Locks", "Find/Remove Traps", "Move Silent", and "Hide in Shadows are the percentage adjustments to thief abilities:\
\* These are not immediately applied to a brand new character.\
\* The Dexterity 10 adjustment for Pick Picket is actually -19%.\
\* The Dexterity 16 adjustment for Open Locks is actually -5%.\
\* If Dexterity is not 9...19, the actual adjustment is the result of an out-of-bounds array access.  As the game does not support Dexterity 20+, the values given above are what are supposed to happen.

Dexterity is the primary statistic for thieves; a single-classed thief with Dexterity 16 or more receives a 10% bonus to experience earned.

The tabletop class minima for Dexterity are not enforced except when you first roll a character.

There is no non-cheating way I am aware of to actually obtain Dexterity 21+ in any of the Gold Box games.

(There is no adjustment to saving throw as the tabletop game.  The tabletop game also does not adjust Initiative rolls for Dexterity in the case where neither side is surprised.)

#### 7.5.5 - Statistic: Constitution

```text
         HP/  System  Res.  S. T.
Score  Level   Shock  Odds  Bonus  Regen
    3     -2     35%   40%     0*      0
    4     -1     40%   45%     +1      0
    5     -1     45%   50%     +1      0
    6     -1     50%   55%     +1      0
    7      0     55%   60%     +2      0
    8      0     60%   65%     +2      0
    9      0     65%   70%     +2      0
   10      0     70%   75%     +2      0
   11      0     75%   80%     +3      0
   12      0     80%   85%     +3      0
   13      0     85%   90%     +3      0
   14      0     88%   92%     +4      0
   15     +1     91%   94%     +4      0
   16     +2     95%   96%     +4      0
   17     +3     97%   98%     +4      0
   18     +4     99%  100%     +5      0
   19    +5*     99%  100%     +5      0
   20    +5*     99%  100%     +5   1/60
Note: unlike other statistics and unlike other Gold Box games, the game does
not gracefully handle Constitution outside the 4...18 range, even though it can
readily be outside that range.
```

"HP/Level" is the adjustment to hit points upon character creation, and for every level advancement, if there is a die roll involved.  A penalty cannot decrease hit points gained below 1; anyone not a warrior should not get more than a +2 bonus (and this game doesn't recognize paladins or rangers here). The game doesn't properly handle hit point bonuses outside of Constitution 3...18:\
\* 19...20: this bonus for a warrior isn't implemented; it's still only +4.\
\* 22: the bonus is +7 for a warrior, +5 for everyone else.\
\* Other scores above 20 usually cause wild fluctuations.\
\* 1...2: there is no penalty or bonus.\
\* 0: the bonus is +8 for any class. "System Shock" is the percent chance of surviving any change in form.  In the Gold Box games, this only applies to surviving the Stone to Flesh spell, and not in Pool of Radiance; it is only implemented in Secret of the Silver Blades or later.  (It doesn't apply to any form of unnatural aging, as it does in tabletop rules.) "Res. Odds" is the percent chance that a Raise Dead or Resurrection spell will actually work.  If this fails, the character is forever dead.  This is \*not\* actually implemented in Pool of Radiance, even though the manual says it should happen; that was only implemented in Secret of the Silver Blades. "S. T. Bonus" is the saving throw bonus that a dwarf, gnome, or halfling receives against rod/staff/wand or spells.  It also applies to a dwarf or halfling saving against poison, plus also paralyzation/death as those share the same base roll (which is a bug).  If Constitution is not 4...20, this will usually be 0 (whatever is in an uninitialized stack variable). "Regen" permits a character with very high Constitution to restore hit points much faster than normal, 1 hit point per hour for each point of Constitution above 19.  The game does gracefully handle Constitution above 20 in this specific case.  (In the tabletop game, Constitution 21+ instead reduces the time to regenerate 1 hit point by 10 minutes per extra point of Constitution above 20.)

There doesn't appear to be any severe penalty for having Constitution 0 in this game; you don't permanently drop dead from low Constitution, as often happens in other classic CRPGs.  It will definitely cause unwanted effects if you transfer such a character to later games, however.

There is no limit to the number of times you may cast Raise Dead or Resurrection on a character; in tabletop rules the limit is once per original Constitution point.

(The Constitution 19+ saving throw for races that do not get them below 19 is not implemented; that rule only appears in DD.)

#### 7.5.6 - Statistic: Charisma

This gets checked in interactions with NPCs, using your spokesperson's (current character) Charisma:

```text
         Reaction
Score  Adjustment
    3           0   In the tabletop rules, this is expressed as a percentage
    4           5   equal to the number from this table minus 25.
    5          10
    6          15   Charisma over 18 can be achieved with the Friends spell,
    7          20   but anything better than 18 has no helpful effect.  (If
 8-12          25   Pool of Radiance were to use DD, every point above 18 would
   13          30   add another 5%.  Charisma over 18 also does have an effect
   14          35   in all Gold Box games it is checked for aside from Pool
   15          40   of Radiance.)
   16          50
   17          55
18-25          60
```

Loyalty is never checked for, and henchmen don't exist, as those tabletop game effects aren't implemented.

There are no Charisma checks in Curse of the Azure Bonds; there are in both Secret of the Silver Blades and Pools of Darkness, but the above table is not used.

(Charisma not within 3...25 causes the reaction adjustment to be an uninitialized stack variable, most likely 0.)

#### 7.6.1 - Race: Human

Humans have a Strength range of 3...18(00) if male, and 3...18(50) if female. All other statistics have a beginning range of 3...18.

Only humans are capable of dual-classing, which is not implemented in Pool of Radiance, but is in all its sequels.  They are the only player race not capable of multi-classing.  (This all predates the D&D 3E system, where everyone can multi-class and dual-classing is done away with.)

Humans have no racial level limits in any class and may choose any available class.

Humans are also the strongest of the races in this game; even the unimplemented half-orcs cannot exceed 18/99 Strength in tabletop 1E.  (This sounds a little unusual to contemporary ears, but early editions of D&D more or less take this straight from Tolkien.)

Since humans have no level limits in any class, if you play the later Gold Box games they should eventually should become the majority of your party by about halfway through Secret of the Silver Blades at the latest (and earlier if you follow my suggestions).

#### 7.6.2 - Race: Dwarf

Dwarves have a Strength range of 8...18(99) if male, and 8...17 if female. Other statistics begin at: Intelligence 3...18; Wisdom 3...18; Dexterity 3...17; Constitution 12...19; Charisma 3...16.

Dwarves get +1 to Constitution and -1 to Charisma on their original rolls.

A dwarf may be a fighter, thief, or a multi-class fighter/thief.  (Only a NPC dwarf may be a cleric.)

Dwarves have a maximum fighter level of 9.

A dwarf gets a bonus to saving throws against rod/staff/wand, spells, and poison, equal to +1 per 3.5 points of Constitution, rounded down.

A dwarf gets a +1 bonus to hit when melee attacking a half-orc, goblin, hobgoblin, or orc.  This does not work properly against GOBLIN GUARD (#2), HOBGOBLIN LDR (#7), or GRISHNAK (#28).

A dwarf gets a -4 bonus to Armor Class when being melee attacked by an ogre, troll, ogre mage, giant, or titan.

A dwarf thief gets a +10% bonus to Open Lock rolls, a +15% bonus to Find/Remove Traps rolls, a -10% penalty to Climb Walls rolls, and a -5% penalty to Read Languages rolls.  The positive modifiers are offset by the inability of a dwarf to start with more than Dexterity 17.

Dwarves can sometimes determine things about mines, stonework, and anything underground on an ad hoc basis.  (This often has defined probabilities in the tabletop game.)

(A dwarf in the tabletop game also has infravision with 60-foot range and additional languages.  Adult dwarf women do grow beards, but usually keep them shaved in Forgotten Realms 1E.  It's also implied in the base rulebooks that a dwarf woman shaving her beard is kind of like wearing a short skirt in real life.  Ed Greenwood is involved, what did you expect?)

#### 7.6.3 - Race: Elf

Elves have a Strength range of 3...18(75) if male, and 3...16 if female.  Other statistics begin at: Intelligence 8...18; Wisdom 3...18; Dexterity 7...19; Constitution 6...18; Charisma 8...18.

Elves get +1 to Dexterity and -1 to Constitution on their original rolls.  The latter does not stop you from modifying their Constitution to 18.

An elf may be a fighter, magic-user, or thief, and may also multi-class in any combination of those three classes.  (Only a NPC elf may be a cleric.)

Elves have a maximum fighter level of 7, and a maximum magic-user level of 11.

An elf has 90% magic resistance against sleep and charm spells.  Like a regular magic resistance roll, even if this fails, the elf is still entitled to a saving throw.  Elves are also immune to the paralysis attack of ghouls.  On the other hand, the Raise Dead spell is not supposed work on them either (though it does in Pool of Radiance).

An elf gets a +1 bonus to hit when attacking with either a short or long sword, or with any bow (but not a Fine Composite Long Bow, which is a bug).

A multi-classed elf is permitted to cast magic-user spells in any armor.

An elf thief has a +5% bonus to Pick Pocket, Move Silently, and Hear Noise rolls; a +10% bonus to Hide in Shadows rolls; and a -5% penalty to Open Lock rolls.  (These bonuses are actually better than they appear, because an elf can start with Dexterity 19.)

An elf has the ability to readily detect secret doors on an ad hoc basis.  This often uses the defined probabilities from the tabletop game: 1 in 3 if actively searching, 1 in 6 even if not.

An elf in the tabletop game also has infravision with 60-foot range, additional languages, and the ability to surprise enemies if lightly armored.

#### 7.6.4 - Race: Gnome

Gnomes have a Strength range of 6...18(50) if male, and 6...15 if female. Other statistics begin at: Intelligence 7...18; Wisdom 3...18; Dexterity 3...18; Constitution 8...18; Charisma 3...18.

A gnome may be a fighter, thief, or a multi-class fighter/thief.  (A NPC gnome is allowed to be a cleric.  A gnome in the tabletop game may also be an illusionist, a class never implemented in the Gold Box games.)

Gnomes have a maximum fighter level of 6.

A gnome gets a bonus to saving throws against rod/staff/wand and spells, equal to +1 per 3.5 points of Constitution, rounded down.

A gnome gets a +1 bonus to hit when attacking a kobold or goblin.  This does not work against GOBLIN GUARD (#2) as it should.

A gnome gets a +4 bonus to Armor Class when being melee attacked by a gnoll, bugbear, ogre, troll, ogre mage, giant, or titan.

A gnome in the tabletop game also has infravision with 60-foot range, additional languages, and the ability to determine things about mines and underground passages.

A gnome thief gets a +5% bonus to Open Lock, Move Silently, and Hide in Shadows rolls; a +10% bonus to Find/Remove Traps and Hear Noise rolls; and a -15% penalty to Climb Walls rolls.

Without the ability to become an illusionist, and their low level limits, gnomes aren't a useful race in the Gold Box adaptations.

#### 7.6.5 - Race: Half-Elf

Half-elves have a Strength range of 3...18(90) if male, and 3...17 if female. Other statistics begin at: Intelligence 4...18; Wisdom 3...18; Dexterity 6...18; Constitution 6...18; Charisma 3...18.

A half-elf may be a cleric, fighter, magic-user, or thief; or a multi-class cleric/fighter, cleric/magic-user, fighter/magic-user, fighter/thief, magic-user/thief, cleric/fighter/magic-user, or fighter/magic-user/thief.  (In later games, they may also be rangers or multi-class cleric/rangers.)

Half-elves have a maximum cleric level of 5, and maximum fighter, ranger, and magic-user levels of 8.

A half-elf has 30% magic resistance against sleep and charm spells.  Like a regular magic resistance roll, even if this fails, the half-elf can still get a regular saving throw.

A multi-class half-elf is permitted to cast magic-user spells in any armor.

A half-elf gets a +5% bonus to Hide in Shadows rolls, and a +10% bonus to Pick Pockets rolls.

A half-elf has the ability to readily detect secret doors on an ad hoc basis. This often uses the defined probabilities from the tabletop game: 1 in 3 if actively searching, 1 in 6 even if not.

A half-elf in the tabletop game also has infravision with 60-foot range and additional languages.

Half-elves make good multi-classed characters in Pool of Radiance, but their strict level limits render them rapidly obsolete even early in Curse of the Azure Bonds.

#### 7.6.6 - Race: Halfling

Halflings have a Strength range of 6...17 if male, and 6...14 if female.  Other statistics begin at: Intelligence 6...18; Wisdom 3...17; Dexterity 8...18; Constitution 10...18; Charisma 3...18.

Halflings get -1 to Strength and +1 to Dexterity on their original rolls.

A halfling may be a fighter, thief, or a multi-class fighter/thief.

Halflings have a maximum fighter level of 6.

A halfling gets a bonus to saving throws against rod/staff/wand, spells, and poison, equal to +1 per 3.5 points of Constitution, rounded down.

A halfling thief gets a +5% bonus to Pick Pockets, Open Lock, Find/Remove Traps, and Hear Noise rolls; a +10% bonus to Move Silently rolls; a +15% bonus to Hide in Shadows rolls; a -15% penalty to Climb Walls rolls; and a -5% penalty to Read Languages rolls.

The enhanced thieving abilities of halflings are trivially relevant at best, so with their low Strength and level limit in fighter, there is little reason to create a halfling in the Gold Box games.

(A halfling in the tabletop game also has additional languages and the ability to surprise enemies if lightly armored, and may also have infravision or the ability to determine things about mines and underground passages.  Halflings in the tabletop game are also divided into three sub-races that do not exist in the Forgotten Realms.)

#### 7.7.1 - Class: Cleric

```text
                  - Spells by Spell Level -
Level       Exp.  1   2   3   4   5   6   7
    1          0  1   -   -   -   -   -   -
    2      1,501  2   -   -   -   -   -   -
    3      3,001  2   1   -   -   -   -   -
    4      6,001  3   2   -   -   -   -   -
    5     13,001  3   3   1   -   -   -   -
    6     27,501  3   3   2   -   -   -   - (level cap for this game)
    7     55,001  3   3   2   1   -   -   -
    8    110,001  3   3   3   2   -   -   -
    9    225,001  4   4   3   2   1   -   -
   10    450,001  4   4   3   3   2   -   -
   11    675,001  5   4   4   3   2   1   -
   12    900,001  6   5   5   3   2   2   -
   13  1,125,001  6   6   6   4   2   2   -
   14  1,350,001  6   6   6   5   3   2   -
   15  1,575,001  7   7   7   5   4   2   -
   16  1,800,001  7   7   7   6   5   3   1
   17  2,025,001  8   8   8   6   5   3   1
   18  2,250,001  8   8   8   7   6   4   1
   19  2,475,001  9   9   9   7   6   4   2 (saving throw cap)
   20  2,700,001  9   9   9   8   7   5   2
   21  2,925,001  9   9   9   9   8   6   2
   22  3,150,001  9   9   9   9   9   6   3
   23  3,375,001  9   9   9   9   9   7   3
   24  3,600,001  9   9   9   9   9   8   3
   25  3,825,001  9   9   9   9   9   8   4
   26  4,050,001  9   9   9   9   9   9   4
   27  4,275,001  9   9   9   9   9   9   5
   28  4,500,001  9   9   9   9   9   9   6
  29+ 4,725,001+  9   9   9   9   9   9   7
```

Only humans or half-elves may be PC clerics.  They may be of any alignment (though the tabletop game does not permit true neutral).

Clerics gain 1d8 hit points per level until level 9, modified by Constitution, then exactly 2 hit points per level thereafter.

After reaching 9th level, each further cleric level requires 225,000 additional experience.

Clerics have a maximum level of 6 in Pool of Radiance and Gateway to the Savage Frontier; 10 in Curse of the Azure Bonds and Treasures of the Savage Frontier; 15 in Secret of the Silver Blades; and 40 in Pools of Darkness.

Half-elf clerics may not exceed level 5; even when triple-classed, they will likely hit this limit long before the end of the game.  (The Gold Box games do not implement the UA rules where Wisdom 16 or more increases this limit.)

The prime statistic of a cleric is Wisdom.  A cleric has a minimum requirement of Wisdom 9, though you can "M"odify a character to start with less.  Single- classed Clerics with Wisdom 16 or higher receive a 10% bonus to experience earned.

A cleric is only capable of wielding a club, flail, hammer, mace, or staff, but may wear any armor or shield.  (Staff slings do not exist in this game; they do in later Gold Box games.)

Clerics automatically are capable of learning and casting all spells of a given spell level as soon as the minimum required experience level is reached.

Wisdom affects casting clerical spells as follows:\
(1) There are bonus spells for a Wisdom of at least 13 (see Wisdom table). These apply only if you are able to actually cast spells of that level.\
(2) A Wisdom of 17 is required to cast 6th-level spells.  A Wisdom of 18 is required to cast 7th-level spells.

Clerics are capable of turning undead (see that section for details).  A PC cleric always can turn undead, even if evil.

Clerics begin with 3d6 \* 10 gold (averaged if multi-classed).

A cleric in the tabletop game can also attract followers at 8th level, and may construct a religious stronghold at 9th level.  Pool of Radiance also does not enforce the minimum other statistics that other Gold Box games and the tabletop game do.

#### 7.7.2 - Class: Fighter

```text
Level      Exp.
    1         0
    2     2,001
    3     4,001
    4     8,001
    5    18,001
    6    35,001
    7    70,001 two melee attacks (every other round)
    8   125,001 (level cap for this game)
   9+  250,001+ (saving throw cap is at level 17)
```

A fighter may be of any race and of any alignment.

Fighter is one of the classes that counts as a "warrior".  (This is the 2E definition, which is more consistent than 1E in this case, so I'll use that.) The paladins, rangers, and knights of other Gold Box games are also warriors.

Fighters gain 1d10 hit points per level until level 9, modified by Constitution, then exactly 3 hit points per level thereafter.

After reaching 9th level, each further fighter level requires 250,000 additional experience.

Fighters have a maximum level of 8 in Pool of Radiance and Gateway to the Savage Frontier; 12 in Curse of the Azure Bonds and Treasures of the Savage Frontier; 15 in Secret of the Silver Blades; and 40 in Pools of Darkness.

Non-human fighters have the following additional level limits: Dwarf: 7th if Strength 16 or less; 8th if Strength 17; 9th if Strength 18. Elf: 5th if Strength 16 or less; 6th if Strength 17; 7th if Strength 18. Gnome: 5th if Strength 17 or less; 6th if Strength 18. Half-Elf: 6th if Strength 16 or less; 7th if Strength 17; 8th if Strength 18. Halfling: 4th if Strength 16 or less; 5th if Strength 17; 6th if Strength 18. You can achieve these scores with a Strength buff.  (UA has rules for extending these level limits with especially high statistics, but the Gold Box games do not use them.)

The prime statistic of a fighter is Strength.  A fighter has a minimum requirement of Strength 9, though you can "M"odify a character to start with less.  Single-classed fighters with Strength 16 or higher receive a 10% bonus to experience earned.

A fighter may wield any weapon and wear any armor or shield.

A fighter may get two melee attacks per round at higher levels: every other combat round starting at 7th level, and all rounds starting at 13th level.

Fighters of at least level 2 of a PC race may also attack multiple adjacent weak enemies (those with 0 hit dice) in a single round, up to one weak enemy per level.

Fighters begin with 5d4 \* 10 gold (averaged if multi-classed).

A fighter in the tabletop game may build a stronghold and attract followers starting at 9th level.  Pool of Radiance also does not enforce the minimum other statistics that other Gold Box games and the tabletop game do.

#### 7.7.3 - Class: Magic-User

```text
                  ----- Spells by Spell Level -----
Level       Exp.  1   2   3   4   5   6   7   8   9
    1          0  1   -   -   -   -   -   -   -   -
    2      2,501  2   -   -   -   -   -   -   -   -
    3      5,001  2   1   -   -   -   -   -   -   -
    4     10,001  3   2   -   -   -   -   -   -   -
    5     22,501  4   2   1   -   -   -   -   -   -
    6     40,001  4   2   2   -   -   -   -   -   - (level cap for this game)
    7     60,001  4   3   2   1   -   -   -   -   -
    8     90,001  4   3   3   2   -   -   -   -   -
    9    135,001  4   3   3   2   1   -   -   -   -
   10    250,001  4   4   3   2   2   -   -   -   -
   11    375,001  4   4   4   3   3   -   -   -   -
   12    750,001  4   4   4   4   4   1   -   -   -
   13  1,125,001  5   5   5   4   4   2   -   -   -
   14  1,500,001  5   5   5   4   4   2   1   -   -
   15  1,875,001  5   5   5   5   5   2   1   -   -
   16  2,250,001  5   5   5   5   5   3   2   1   -
   17  2,625,001  5   5   5   5   5   3   3   2   -
   18  3,000,001  5   5   5   5   5   3   3   2   1
   19  3,375,001  5   5   5   5   5   3   3   3   1
   20  3,750,001  5   5   5   5   5   4   3   3   2
   21  4,125,001  5   5   5   5   5   4   4   4   2 (saving throw cap)
   22  4,500,001  5   5   5   5   5   5   4   4   3
   23  4,875,001  5   5   5   5   5   5   5   5   3
   24  5,250,001  5   5   5   5   5   5   5   5   4
   25  5,625,001  5   5   5   5   5   5   5   5   5
   26  6,000,001  6   6   6   6   5   5   5   5   5
   27  6,375,001  6   6   6   6   6   6   6   5   5
   28  6,750,001  6   6   6   6   6   6   6   6   6
  29+ 7,125,001+  7   7   7   7   6   6   6   6   6
```

Only humans, elves, and half-elves may be magic-users, though they may be of any alignment.  They begin the game knowing Detect Magic, Read Magic, Shield, and Sleep.

Magic-users gain 1d4 hit points per level until level 11, modified by Constitution, then exactly 1 hit point per level thereafter.

After reaching 11th level, each further magic-user level requires 375,000 additional experience.

Magic-users have a maximum level of 6 in Pool of Radiance and Gateway to the Savage Frontier; 11 in Curse of the Azure Bonds and Treasure of the Savage Frontier; 15 in Secret of the Silver Blades; and 40 in Pools of Darkness.

Non-human magic users also have the following additional level limits: Elf: 9th if Intelligence 16 or less; 10th if Int 17; 11th if Int 18. Half-Elf: 6th if Intelligence 16 or less; 7th if Int 17; 8th if Int 18. (UA has rules for extending these level limits with especially high statistics, but the Gold Box games do not use them.)

The prime statistic of a magic-user is Intelligence.  A magic-user has a minimum requirement of Intelligence 9, though you can "M"odify a character to start with less.  Single-classed magic-users with Intelligence 16 or higher receive a 10% bonus to experience earned.

A magic-user may only wield a dagger, darts, or a staff, and cannot cast magic-user spells in armor unless either multi-classed, or dual-classed with 9th level or higher ranger.

A magic-user does not automatically learn all spells of a given spell level, unlike a cleric.  One spell may be chosen to be automatically learned every new character level; additional spells may be learned by finding and scribing magic-user spell scrolls.  Magic-users may also directly cast magic-user spells from scrolls.

There are minimum Intelligence requirements for 5th and higher level spells: 10 Intelligence for 5th level spells, 12 for 6th, 14 for 7th, 16 for 8th, and 18 for 9th.

Magic-users begin with 2d4 \* 10 gold (averaged if multi-classed).

A magic-user in the tabletop game may enchant items or scribe magic scrolls starting at 11th level, and may construct a stronghold at 12th level.  Pool of Radiance also does not enforce the minimum other statistics that other Gold Box games and the tabletop game do.

Note that for the multi-classed elf and half-elf magic-users I recommend, your Intelligence score has no effect whatsoever in this game -- it only matters for single-classed magic-users or in the sequels.

#### 7.7.4 - Class: Thief

```text
                                  Find/
                    Pick   Open  Remove    Move  Hide in   Hear  Climb   Read
Level       Exp.  Pocket  Locks   Traps  Silent  Shadows  Noise  Walls  Lang.
    1          0     30%    25%     20%     15%      10%    10%    85%      -
    2      1,251     35%    29%     25%     21%      15%    10%    86%      -
    3      2,501     40%    33%     30%     27%      20%    15%    87%      -
    4      5,001     45%    37%     35%     33%      25%    15%    88%    20%
    5     10,001     50%    42%     40%     40%      31%    20%    90%    25%
    6     20,001     55%    47%     45%     47%      37%    20%    92%    30%
    7     42,501     60%    52%     50%     55%      43%    25%    94%    35%
    8     70,001     65%    57%     55%     62%      49%    25%    96%    40%
    9    110,001     70%    62%     60%     70%      56%    30%    98%    45%
   10    160,001     80%    67%     65%     78%      63%    30%    99%    50%
   11    220,001     90%    72%     70%     86%      70%    35%  99.1%    55%
   12    440,001    100%    77%     75%     94%      77%    35%  99.2%    60%
   13    660,001    105%    82%     80%     99%      85%    40%  99.3%    65%
   14    880,001    110%    87%     85%     99%      93%    40%  99.4%    70%
   15  1,100,001    115%    92%     90%     99%      99%    50%  99.5%    75%
   16  1,320,001    125%    97%     95%     99%      99%    50%  99.6%    80%
  17+ 1,540,001+    125%    99%     99%     99%      99%    55%  99.7%    80%
  21+ (saving throw cap)
```

Any race may become a thief.  They may be of any alignment other than lawful good or chaotic good.  (That's an accurate adaptation of the tabletop game rules, but how does it make any kind of sense that a thief can be neutral good but not chaotic good?)

Thieves gain 1d6 hit points per level until level 10, modified by Constitution, then exactly 2 hit points per level thereafter.

After reaching 11th level, each further thief level requires 220,000 additional experience.

Thieves have a maximum level of 8 in Gateway to the Savage Frontier; 9 in Pool of Radiance; 12 in Curse of the Azure Bonds and Treasure of the Savage Frontier; 18 in Secret of the Silver Blades; and 40 in Pools of Darkness.

Thieves do not have any racial level limits.

The prime statistic of a thief is Dexterity.  A thief has a minimum requirement of Dexterity 9, though you can "M"odify a character to start with less. Single-classed thieves with Dexterity 16 or higher receive a 10% bonus to experience earned.

A thief may wield a club, dagger, dart, short bow, sling, short sword, broad sword, or long sword, and may wear leather armor or elven chain.

Thieves who are not wearing armor other than leather or elven chain may backstab an opponent, if wielding a club, dagger, or one-handed sword.  This can be done by attacking an opponent opposite an ally that has attacked the same enemy, and also having a different ally launch a second attack, without the enemy taking action in between.  Such an attack gets a +4 bonus to hit, and if it hits:\
\* 2x damage if the thief is level 1...4\
\* 3x damage if the thief is level 5...8\
\* 4x damage if the thief is level 9...12\
\* 5x damage if the thief is level 13 or higher. This works differently compared to all later Gold Box games:\
\* You are allowed to backstab a target that has more than one tile;\
\* A backstab only works if you attack twice before the backstab. (There is no requirement that the target be humanoid as there is in later editions.)

Adjust thief abilities as follows (this calculation is not necessarily performed immediately):

1. Adjust for Dexterity (see Dexterity table).\
2. There is an adjustment for non-humans:

```text
                       Find/
          Pick  Open  Remove    Move  Hide in   Hear  Climb   Read
Race    Pocket  Lock   Traps  Silent  Shadows  Noise  Walls  Lang.
Dwarf           +10%    +15%                           -10%    -5%
Elf        +5%   -5%             +5%     +10%    +5%
Gnome            +5%    +10%     +5%      +5%   +10%   -15%
Half-Elf  +10%                            +5%
Halfling   +5%   +5%     +5%    +10%     +15%    +5%   -15%    -5%
```

3. Wearing armor heavier than leather can weaken or eliminate entirely these skills.  (This is not generally checked for.  The additional rules in UA for the effect of armor upon thief skills do not apply.)

A thief only has a chance to unlock a generic locked door if it is easy-to-open; they have no chance for a hard-to-open door.

Starting at 10th level, a thief may cast spells from magic-user scrolls with a 75% chance of success.

Thieves are not required to avoid shields to use their thief abilities, as they must in the tabletop game.

Thieves begin with 2d6 \* 10 gold (averaged if multi-classed).

A thief in the tabletop game understand the "Thieves' Cant", and can construct a headquarters for a gang of thieves starting at 10th level.  The Gold Box games round the tenths of percentage points for the Climb Walls skill downwards.  Pool of Radiance also does not enforce the minimum other statistics that other Gold Box games and the tabletop game do.

#### 7.8.1 - Calculating THAC0

Here is how to calculate your THAC0, which is the official 2nd Edition rule for accuracy in physical combat.  Note that (1) the LOWER the better; (2) in many cases, the game will not use the value actually shown on the screen.

You may not specifically target an enemy that is currently blinked out, launch any ranged attack against a specific enemy that you cannot see, or employ a launcher weapon if an enemy is adjacent do you.

1. Begin with the appropriate number for your class and level from the following table.  Multi-classed and dual-classed characters should select the most favorable value.  The following table is actually a hybrid of the larger 1E tables and the smaller 2E table:

```text
           ---------------------------- Level ----------------------------
Class       1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21+
Cleric     20 20 20 18 18 18 16 16 16 14 14 14 12 12 12 10 10 10  9  9  9
Warrior    20 19 18 17 16 15 14 13 12 11 10  9  8  7  6  5  4  3  2  1  1
Magic-user 20 20 20 20 20 19 19 19 19 19 17 17 17 17 17 14 14 14 14 14 12
Thief      20 20 20 20 19 19 19 19 16 16 16 16 14 14 14 14 12 12 12 12 10

   (This table varies by specific Gold Box game; most importantly, warrior
   THAC0 caps at level 17 in Pools of Darkness.  The game also internally
   converts the above to 60 minus THAC0.)
2. Subtract the magical bonus of the weapon you are attacking with.  If you are
   using a bow and arrows or crossbow and bolts, the bonuses stack.
3. If you are using a melee weapon, adjust by the Strength to-hit modifier.  If
   you are using a thrown or missile weapon, adjust any applicable Dexterity
   to-hit modifier.  (There is no Dexterity bonus for throwing darts or any
   throwable weapon that can be wielded in melee.)
4. Racial bonuses: Subtract 1 if one of the following applies:
   a. You are a dwarf attacking a goblin, half-orc, hobgoblin, or orc
   b. You are an elf attacking with a short sword, long sword, or any bow
   c. You are a gnome attacking a goblin or kobold
   All of the above are subject to bugs: a GOBLIN GUARD (#2) or HOBGOBLIN LDR
   (#7) do not count as goblins; GRISHNAK (#28) does not count as an orc; a
   Fine Composite Long Bow does not count as a bow.
5. Some combats may apply an ad hoc bonus or penalty; your characters receive a
   +2 penalty to THAC0 in the constricted tunnels of the Kobold Caves, for
   instance.
6. If attacking at a distance, add 2 for medium range and 5 for long range.
   Range is reckoned in thirds, and is subject to rounding artifacts.
7. If your opponent is invisible and you cannot see invisible, add 4.
8. If the following conditions are met:
   * You are a thief
   * You are not wearing armor other than leather armor or elven chain
   * You are wielding a club, dagger, or one-handed sword
   * You are directly attacking opposite an ally who has attacked the enemy
   * A second ally has attacked that enemy
   * The target has not since taken an action
   ... then this attack is a backstab: subtract 2.
9. Adjust for the effect of the following spells you are affected by:
   Bless (C1): -1
   Curse (C1): +1
   Cause Blindness (C3): +4
   Bestow Curse (C3): +4
   Prayer (C3): -1 for friendly effect, +1 for hostile effect, 0 for both
```

(The tabletop game rules adjust for specific weapons against specific Armor Class values, but the Gold Box games do not enforce these rules, because they neither make much sense nor do tabletop gamers typically use them.  The penalty for firing ranged weapons into mixed melee combatants also is not enforced; the tabletop game doesn't let you freely launch arrows through your front-line fighters.)

#### 7.8.2 - Calculating Armor Class

Here is how to calculate Armor Class (AC).  Note that:\
(1) the LOWER, the better;\
(2) in many cases, the game will not use the value actually shown on the screen;\
(3) unlike the tabletop game and many other classic CRPGs, improving AC below -10 does continue to help;\
(4) these rules are more similar to 2E rules than to 1E.

1. Begin with 10 for a character you created.  Some monsters, even humans, start with a different base value.\
2. Replace with 10 minus the base protective value of any equipped armor, if this is lower than the above.  If not wearing any armor, but are wearing Bracers of Defense, instead replace with its base protective value.\
3. If the defender is wearing magical armor, subtract the bonus on the armor.\
4. If the defender is wearing a Ring of Protection and is not wearing magical armor (Bracers of Defense are not armor), subtract the bonus of the best ring.\
5. If the defender has a shield equipped, and is not being attacked from behind or coughing from a Stinking Cloud, subtract (1 + bonus on shield). (The tabletop game rule about a shield not applying to more than three enemies per round is not enforced.)\
6. If under the effect of a Shield spell, it provides AC 3 if that bonus is better than that calculated in step 5 and the defender is not being attacked from behind.  This spell does not affect AC if your AC is already better.\
7. If the defender is wearing a Cloak of Displacement, subtract 2.\
8. If the defender is wearing a Cursed Necklace, add 5.\
9. Adjust by Dexterity; skip if being attacked from behind or if coughing from a Stinking Cloud, even with a penalty.  (The tabletop game rule about Dexterity bonuses not applying to more than four enemies per round is not enforced.)\
10. If the defender is a dwarf or gnome, subtract 4 if attacked in melee by certain larger enemies (see the sections on dwarves and gnomes for which ones).\
11. If attacked from behind, add 2.\
12. If blind, add 4.\
13. Adjust for the effects of spells:\
\* Protection from Evil/Protection from Good applicable to attacker: -2\
\* Stinking Cloud (coughing): +4

#### 7.8.3 - Calculating Chance To Hit

One of the following special conditions may apply to a physical attack (check in the listed order):\
1. If the defender is helpless, the attack automatically hits (and consumes all remaining attacks this round).\
2. If the defender has magical displacement, the first attack of the combat automatically misses.  (Displacer Beasts are not actually displaced, even though they should be.)\
3. (Only works with the bug fix applied) If the defender is protected by a Mirror Image spell, the attack has equal chances of affecting any of the fake defenders or the real one.  If a fake defender is hit, it is dispelled and the attack otherwise does no damage.

Otherwise, roll 1d20.  A roll of 1 always misses, and a roll of 20 always hits.  For other rolls, if the rolled number is at least equal to the attacker's modified THAC0 minus the defender's modified Armor Class, then the attack hits; otherwise it misses.

Rolling high on an attack roll never results in a critical hit (exception: the Vorpal Sword in a couple later games); that optional rule was only made part of the standard rules in 3E.

(The automatic hit number required is not necessarily 20 in tabletop 1E.)

#### 7.8.4 - Calculating Damage

If a physical attack lands, a helpless defender always is set to dying with -5 hit points.  A non-helpless defender may be immune to the attack; the game will say that 0 damage was inflicted in this case.

Otherwise, use the following steps to calculate damage:

1. Roll dice according to attacker's weapon and the size of the defender.  A defender that is either Large in the tabletop game \*or\* has an icon that is 2 tiles high counts as Large for this purpose.\
2. Add the bonus from a magical weapon.  If you are using a bow and arrows or crossbow and bolts, both bonuses count (later Gold Box games beginning with Secret of the Silver Blades only add the ammunition bonus).\
3. Adjust by Strength damage bonus if attacking with a melee weapon, or launching an arrow using a Fine Composite Long Bow.\
4. If you are a ranger (only possible in later games) attacking with in melee, add 1 per ranger level if your target is giant-class.\
5. If you are a thief who has just successfully landed a backstab, multiply by: 2 if 1st...4th level, 3 if 5th...8th level, 4 if 9th...12th level, or 5 if 13th level or higher.\
6. Some monsters halve damage taken from physical attacks; see individual monster entries for details.  Damage taken by the defender \*can\* be reduced to 0.

#### 7.9.1 - Resisting Magical Attacks

Magic may be resisted in these ways:

- Some monsters are immune to the effect of some spells.  The most important case is immunity to the Sleep spell; Sleep cannot affect undead, or monsters with 6 or more levels or hit dice.

- Some monsters have magic resistance.  PCs very rarely have magic resistance before D&D 3E, with the exception of elven and half-elven magic resistance to charm and sleep magic.  This is a percentage roll; if the check passes, the magic simply does not affect the defender.

- If the magic resistance check fails or was never made, many magic spells also permit a saving throw, described in the next section.  If this is passed, the effect of the spell may be either reduced or nullified depending on the spell.

#### 7.9.2 - Magic Resistance

Monsters in all D&D Gold Box games may have magic resistance expressed as a percentage.  (Characters that you create never do.)

Magic resistance is a percentage roll to simply ignore the effect of most combat spells cast at the monster.  (It does not allow them to bypass protection spells on their foes.)

This is modified by the spellcaster's level; standard magic resistance assumes the spellcaster is 11th level.  For any other level, adjust the percentage roll by 5% per level in the appropriate direction.  (This adjustment does not happen in 2E.)  If casting from a scroll or magical device, use the level of the device (minimum spellcaster level plus 1 for scroll, 12 for magical device).

Example: a 6th level magic user casts a Fireball at Tyranthraxus, who has 85% magic resistance.  The effective magic resistance is 85 + 5 \* (11 - 6) = 110%; so the Fireball will always be resisted.

The only monster in Pool of Radiance with magic resistance is Tyranthraxus.

#### 7.9.3 - The Saving Throw

To find base saving throws, choose the row for class and level, then the leftmost appropriate column -- usually; exceptions exist, stated in individual entries, and the Gold Box games have more divergences.  Multi-classed and dual- classed characters use whichever row is most favorable.

For monsters, the general rule is: save as a fighter of a level equal to hit dice; use a different class if applicable; divide effective level by 2 if non-intelligent.  All monsters have saving throws explicitly defined in the game files, so the game doesn't have to do this calculation for them as a human DM does.  Monster equipment does not affect their saving throws.

Items always survive attacks; you never have to worry about fireballs causing equipment to make saving throws to avoid destruction as you would in the tabletop game and in some other CRPGs.

```text
                  | Paralyz./ |           | Rod/   |        |
                  | Poison/   | Petrif./  | Staff/ | Breath |
CLASS      LEVELS | Death     | Polymorph | Wand   | Weapon | Spell
Cleric       1-3  |    10     |    13     |   14   |   16   |  15
             4-6  |     9     |    12     |   13   |   15   |  14
             7-9  |     7     |    10     |   11   |   13   |  12
           10-12  |     6     |     9     |   10   |   12   |  11
           13-15  |     5     |     8     |    9   |   11   |  10
           16-18  |     4     |     7     |    8   |   10   |   9
             19+  |     2     |     5     |    6   |    8   |   7
Fighter,       0  |    16     |    17     |   18   |   20   |  19
Paladin,     1-2  |    14     |    15     |   16   |   17   |  17
or Ranger    3-4  |    13     |    14     |   15   |   16   |  16
             5-6  |    11     |    12     |   13   |   13   |  14
             7-8  |    10     |    11     |   12   |   12   |  13
            9-10  |     8     |     9     |   10   |    9   |  11
           11-12  |     7     |     8     |    9   |    8   |  10
           13-14  |     5     |     6     |    7   |    5   |   8
           15-16  |     4     |     5     |    6   |    4   |   7
             17+  |     3     |     4     |    5   |    4   |   6
Magic-User   1-5  |    14     |    13     |   11   |   15   |  12
            6-10  |    13     |    11     |    9   |   13   |  10
           11-15  |    11     |     9     |    7   |   11   |   8
           16-20  |    10     |     7     |    5   |    9   |   6
             21+  |     8     |     5     |    3   |    7   |   4
Thief        1-4  |    13     |    12     |   14   |   16   |  15
             5-8  |    12     |    11     |   12   |   15   |  13
            9-12  |    11     |    10     |   10   |   14   |  11
           13-16  |    10     |     9     |    8   |   13   |   9
           17-20  |     9     |     8     |    6   |   12   |   7
             21+  |     8     |     7     |    4   |   11   |   5
```

Roll 1d20; a 1 is always a failure and a 20 is always a success.  (20 being an automatic success is an optional rule in tabletop 1E.)  Apply the following modifiers to the roll otherwise:

```text
1. A dwarf, gnome, or halfling receives a [Constitution / 3.5, rounded down]
   bonus to saving throws versus rod/staff/wand or spell.
2. A dwarf or halfling receives a [Constitution / 3.5, rounded down] bonus to
   saving throws versus poison (and also paralyzation and death, which is a
   bug).
3. Add the bonus from the best equipped Ring of Protection.  Or rather, this
   is supposed to happen but rarely actually applies; the only one this appears
   to actually work for is the one carried by THEURGIST (#110).
4. Add 2 if wearing a randomly generated Cloak of Displacement.
5. Subtract 5 if wearing a Cursed Necklace.
6. Subtract 4 if blind.
7. Adjust the roll for the following spells affecting you:
     Protection from Evil (C1/M1/M3): +2 if attacker is evil-aligned
     Protection from Good (C1/M1/M3): +2 if attacker is good-aligned
     Resist Cold (C1): +3 if attack is cold-based
     Resist Fire (C2): +3 if attack is fire-based
     Bestow Curse (C3): -4
     Prayer (C3): +1 for friendly effect, -1 for hostile effect, 0 for both
     Shield (M1): +1
```

Note that the level or strength of the attacker is generally not a consideration (as it generally is in 3E and later).

If the adjusted roll is equal to or greater than your base saving throw, the saving throw succeeds; otherwise it fails.

The effects of the successful saving throw vary with the attack.  Hit point damage is typically halved; any status effect is typically evaded entirely.

(There is no bonus from worn magical armor or Wisdom; those rules from the tabletop game were not implemented here.)

### 7.10 - Encumbrance and Movement

Encumbrance is the weight in coins you are currently carrying.  You may carry up to what is listed in the Statistic: Strength table without penalty, which permits a base movement rate of 12.  (Equipping a Bag of Holding allows you to carry extra weight.)

If you carry extra weight beyond that, you take the following movement penalties:

```text
             Base
Extra Coins  Move
      1-256     9  There is a bug that will sometimes allow you to pick up a
    257-512     6    a few extra coins above the limit of 988 extra coins.
    513-988     3  (988 = 1500 - 512)
```

Your actual base movement is the greater of the above and whatever your body armor allows.  (This is modified by haste and slow magical effects, and specific maps or combats may have ad hoc movement modifiers.)

Movement also affects ability to flee:\
\* On the battlefield, fleeing is automatically successful if no enemies are in line of sight.  If there are, the movement of all enemies is checked, line of sight to individual enemies is not checked; the chance of escape is 100% if faster than any enemy, 50% in the case of a tie, and 0% if any enemy has more movement.\
\* In the Encounter Menu, your party's chance to "F"lee may be determined by comparing the movement of your slowest party member to a movement constant defined for each monster.  This constant is often but not necessarily its actual combat movement.  If your slowest party member is at least the movement constant, fleeing succeeds; there is no 50% roll as there is in combat.

Encumbrance does not affect your combat ability other than by restricting movement (such other restrictions do happen in D&D 5E, and in multiple other CRPGs).

There is a maximum of 16 item slots per character.

#### 7.11.1 - Combat Arena

The combat arena measures 25 rows by 50 columns (1250 squares total).  The combat UI displays a 7 by 7 subset of this.

The game engine supports a maximum of 72 combatants, equal to 8 characters plus 64 monsters.  However, the game scripts never have more than 56 monsters attack the party.

Opponents are placed in front of the party; they never spawn to the sides or from behind as they can in later MCGA Gold Box games.  If there is no room to place a requested opponent, it simply doesn't appear at all.

Occasionally, an opponent will spawn on the other side of a barrier where it cannot be reached; this is very rare in my experience.

The number of rounds is tracked, but as the counter is a unsigned 8-bit integer, bugs may occur starting in round 257 (anything that only happens during the "first" round can re-occur).

#### 7.11.2 - Surprise

A combat may begin with one or both sides surprised.

Under standard conditions (many random combats and some fixed ones), each side rolls 1d6, and surprises the other side with a roll of 1 or 2.  These rolls may receive ad hoc modifiers.

If one side is surprised and the other is not, and a combat ensues, the surprised side loses 6 points of Initiative; a Dexterity bonus is required for any chance of action during the surprise round.  Both sides surprised is, to the combat engine, exactly the same as neither side being surprised (it isn't the same to the scripting engine).  This is all a simplification of the tabletop game rules.

Everyone on the surprising side may act normally in the first round, including spellcasting (not necessarily permitted in other games).  Surprised defenders have normal defensive abilities, but might not have all their equipment readied, and can't take actions if their modified Initiative is 0.

If surprise occurs, surprise is somehow maintained even if you parley before combat.  (Talking was a free action before the phrase was invented!)  Parleying with surprised monsters is more likely to have a peaceful outcome, and even simply waiting is likely to cause the monsters to get away.  Monsters that surprise you may immediately attack before you have a chance to talk with them.

(Thieves, elves, and halflings can get bonuses to surprising foes in the tabletop game, but those rules do not exist in the Gold Box games.)

#### 7.11.3 - Initiative

Each individual PC or monster rolls 1d6 for base initiative.  This is modified by Dexterity (always; minimum 1 after this step), and 6 is subtracted if a surprise penalty applies on the first round of combat (minimum 0).  Creatures then take turns from highest to lowest, with any creature with initiative 0 unable to act.  Ties are broken by rolling 1d100, higher roll goes first.

(Initiative is not affected by Haste and Slow as it should by tabletop rules. Initiative is also normally rolled for whole sides, not individuals, though that is more to save time rolling physical dice.  Initiative is always affected by Dexterity; in tabletop 1E/2E it does not affect initiative in any round where surprise does not apply.  In 2E, 1d10 is rolled instead of 1d6.  For comparison: the original Might and Magic rolls 1d13 (-6 to +6) for the entire party relative to the monsters; Wizardry uses 1d10 rolled for individuals, despite significantly predating D&D 2E.)

Any creature whose turn it is may expend all movement and physical attacks before anyone else gets a chance to do anything at all.  The only exception is attacks of opportunity, which can occur if you either move away from an adjacent enemy, or you move next to an enemy that chose the "G"uard command. (The tabletop game doesn't typically let you move and attack like that; the weapon speed modifiers that the tabletop game has are also not enforced.)

You can also freely go into your inventory and equip or unequip anything you are carrying -- even body armor.

You may issue a command to "D"elay your move to the end of the current round (which works by setting initiative to 1).  This is useful for things like landing backstabs, or waiting your enemies to get closer, while not actually losing an action.

Spellcasting is the only action that is not necessarily instantaneous.  Spells require a number of segments equal to its tabletop spellcasting time divided by 3, rounded down; this cannot set the target segment below 1.  If the spellcaster takes even 1 point of damage during this time, concentration is disrupted and the spell is lost.  (There are no Concentration skill checks until D&D 3E.)

### 7.12 - Turning Undead

Clerics, and paladins in later games, have the magical power to turn undead once per combat.  All clerics turn undead and not command them (as evil clerics do in the tabletop game).

The turning character must have line of sight to the undead to be turned.

Find the turning number from the below table.  If there is more than one type of undead, turning affects undead from weakest to strongest.  Turnable undead not listed below have the necessary row listed in their Detailed Bestiary entry.  (The breaks in patterns in the table are deliberate, and even explained at length in the D&D 1E DMG.  The 2E table removes these irregularities and makes the table regular.)

```text
             Level of Turning Cleric (Subtract 2 for Paladins)
Undead type     1    2    3    4    5    6    7    8 9-13  14+
Skeleton       10    7    4    T    T    D    D   D*   D*   D*
Zombie         13   10    7    T    T    D    D    D   D*   D*
Ghoul          16   13   10    4    T    T    D    D    D   D*
Shadow         19   16   13    7    4    T    T    D    D   D*
Wight          20   19   16   10    7    4    T    T    D    D
Ghast               20   19   13   10    7    4    T    T    D
Wraith                   20   16   13   10    7    4    T    D
Mummy                         20   16   13   10    7    4    T
Spectre                            20   16   13   10    7    T
Vampire                                 20   16   13   10    4
Ghost                                        20   16   13    7
Lich                                              19   16   10
Special                                           20   19   13
```

If there is no entry, that undead cannot be turned.  (For this game, the internal table doesn't extend below Vampire.)

Roll 1d20.  (In later games, special modifiers may apply to individual maps if turning is especially easy or difficult.)  If the roll is at least equal to the number in the table, 1d12 undead are turned.  For mixed groups of undead, the same roll is used against all undead.

"T" indicates automatic turning.  "D" means that the undead is outright destroyed, not turned.  "D\*" means to replace the 1d12 undead affected with 6+1d6.

Undead that are turned but not destroyed attempt to flee from the party (as if affected by fear), meaning you will have to chase them down if you want to destroy them.  Since the fleeing undead can get stuck in corners and may require a lot of tedious chasing down, in later games turned undead simply vanish into thin air (and give no experience).

Enemy clerics are capable of turning any Animated characters you have.

### 7.13 - Morale

Morale represents the willingness of a creature to face the dangers of combat. Your own characters never have to make morale checks, but all monsters and NPCs do.

Each monster encounter or NPC has a base morale rating, from 0 to 100.  Once hostile monsters lose that percentage of their starting total hit points (this calculation is only performed between rounds), they will fail their morale check.  Non-PC allies fail once they lose that percentage of their own starting hit points.  Hostile monsters do not check morale individually as in the tabletop game; there is no randomness here unlike the tabletop game.

Morale may be modified with the Bless (+5) or Curse (-5) spells, or set to 100 if charmed.

Anyone failing a morale check decides what to do based on its mobility, and may either flee in panic, where they will try to run at full speed away from combat, or outright surrender.  Monsters may only surrender with Intelligence 6 or more and if they are hostile to the party.  You do not receive experience or items for monsters who have successfully run away, but you do from any monster that has surrendered.

In some cases, a monster encounter morale rating isn't defined.  If this happens, what gets used is whatever the last monster encounter morale rating was.

(The general rules for the tabletop game are not used; monsters do not make fighting retreats or orderly retreats, for instance.)

### 7.14 - Party Strength

Party Strength is a calculation the game performs to scale random combats to your party, among other things.

A character's contribution to Party Strength is the sum of:\
\* 0.4 \* cleric level\
\* 0.8 \* magic-user level\
\* 0.5 \* each point of AC below 0 (0 if AC is 0 or above)\
\* 0.5 \* each point of THAC0 below 21 (0 if THAC0 is 21 or above)\
\* 0.1 \* current hit points rounded down to the nearest integer.  The values used for AC and THAC0 are the ones shown on your character screen.

Party Strength is the above for every character summed.  It will start at about 15 for an equipped level 1 party; a strong endgame party may be above 120.

Since armor taking you below AC 0 and weapons affect this calculation, you can sometimes micromanage it by keeping such items unequipped until needed.  (This only makes any real difference in Valhingen Graveyard.)
