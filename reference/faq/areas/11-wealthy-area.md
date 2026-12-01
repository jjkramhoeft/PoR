> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.11.1 - Wealthy Area Overview

Plot background:

This was once the home of old Phlan's wealthy, but it is now occupied by orcish patrols from the adjacent Temple of Bane.

Strategy:

Visit location 4 with Search mode on, then defeat the orcs there to clear this block.  There's not much else.

#### 6.11.2 - Wealthy Area Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 24
   #############++###################++#############
 0 #     #     #E2#     +     #     #E2#    #      #  0  KEY:
   #     #     #  #     #     #     #  #    #      #
 1 #     +     #  #     #     #     #  #    +      #  1  # wall
   #++####     #  #     #++####     #  #++##########     + door/archway
 2 #     #     #  #     +  +        #           #  #  2
   #  ##########  #######++####++####           #  #     E Entrance/exit
 3 #  +                                         +  #  3  M Mansion
   ####                                         ####     X going south from
 4 +E3                                           E1+  4    here causes a crash
   #######        ############################++####
 5 #     #        #    1+ 2      # 3      #    4   #  5
   #     #        #     #        #    M   #        #
 6 #     +        #     #       2+ 3  3  3+ 4  M   #  6
   #     #        #     #############++####        #
 7 #     #        #    1   #              #        #  7
   ##########     ####++####  #######     ####++####
 8 #        #     #    6   #  #     #     #    7   #  8
   #        #     #        #  #     #     #        #
 9 #        +     #        #  #  M  +     #        #  9
   #        #     #        #  #     #     #        #
10 #        #     #        #  #     #     #        # 10
   ##########     ##########  ####++#     ##########
11 +E3                                           E1+ 11
   #######++################++#######        #######
12 #  +        +  #     #    9   #  #        #     # 12
   #  #        #  #     ####++####  #######  #     #
13 #  #        #  #     +     +     ####  #  #     # 13
   #######++##########++#     ####++####  #++#++####
14 #     #     +  #     #     #   10####     #     # 14
   #     #     #  #     ####++#     ####     #     #
15 #     +     # X#12   +     +10   ####     +     # 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

How to get here: Take the boat from the Phlan dock to the "B"ay, then enter the "S"outh side of the city.

Random encounters: The odds of a random encounter are 1 in 20 normally, or 1 in 6 if you are in Search mode.  They continue to appear until both this block and the Temple of Bane have been cleared.

A random encounter has a 40% chance of being a special orc patrol: "You see a group of four orcs whose shields bear a black hand on a red field."  Surprise is not rolled for.  If you "P"arley:\
\* "H"aughty or "A"busive: "In a deep threatening voice one of the orcs says 'You moles better watch your step or you shall feel the wrath of Bane!' After saying this he spits and leaves."\
\* "N"ice or "M"eek: "The orcs yell out, 'We have orders to check out suspicious individuals, but youse guys look harmless enough.'  After talking the four orcs wander away."\
\* "S"ly: "One of the orcs says, 'Oh, yeah youse them guys who know where de treasure is.  We not supposed to kill you yet.'  The orcs then wander away." They will not fight unless forced to; if defeated in combat, they carry 6 Leather Holy Symbol (of Bane).

```text
  The rest of the time, monsters are chosen from the following table.
                                Base  Par  Lead  Lead
    Prob  Div  Base Monster   Morale  Mod  Thr.  Mult  Leader Monster   Move
    ----  ---  ------------   ------  ---  ----  ----  --------------   ----
     20%    1  GOBLIN GUARD (#2)  50   20    40     5  GOBLIN LEADER (#3)  6
     20%    1  ORC (#4)           55   10    30     4  ORC LEADER (#5)     9
     10%    2  HOBGOBLIN (#6)     60   10    20     3  HOBGOBLIN LDR (#7)  9
     10%    6  OGRE (#8)          80    0    11     1  OGRE LEADER (#9)    9
   The number of monsters is calculated thusly:
   1. Divide Party Strength by Div, rounding down, with a minimum of 4.
   2. Possibly divide again:
        * 60% chance: divide by 3, rounding down
        * 30% chance: divide by 2, rounding down
        * 10% chance: no further division
   3. If the number of base monsters is at least equal to Lead Thr, there are
      also monster leaders, numbered equal to the lowest integral multiple of
      Lead Mult that would be enough to lower base monsters below Lead Thr.
      (This is not actually deducted from number of base monsters.)
   4. The number of base monsters is then capped at 56 minus the number of
      monster leaders.
```

Par Mod is the parley modifier of this group. Move is movement, for determining success of "F"lee; this is compared to the movement of your slowest party member.

Surprise is rolled for the party and the monsters.\
\* Party and monsters both not surprised: Distance is 2.\
\* Party surprised, monsters not: Distance is 0; the monsters attack immediately.\
\* Party not surprised, monsters surprised: Distance is 2.\
\* Party and monsters both surprised: Distance is 0; the monsters attack if you attempt to "P"arley.

If you "P"arley when you are not surprised, add together the following:\
\* 4 for "M"eek; 29 for "H"aughty, "S"ly, or "N"ice; 59 for "A"busive\
\* 1d31\
\* The current character's Charisma reaction modifier\
\* The parley modifier for the appropriate monsters Then if this score is:\
\* 74 or below: "The monsters scream 'Oh yeah, well I guess were just gonna have to teach youse guys a lesson or two.'"  The monsters attack.\
\* 75...99: "'Get outa here before we make you leave', the monsters yell. 'And you wont come back if you know whats good fer ya.'  The monsters then leave."\
\* 100...139: "'We gotta keep all you nonbelievers outa here', the monsters say as they begin to leave.  'So hit the road ya bums.'  The monsters turn and leave."\
\* 140 or higher: "You intimidate the monsters so much they run away!"

Resting: It is not safe to rest anywhere until you have cleared both this block and the Temple of Bane; it is then safe to rest anywhere.  If you are disturbed (50% chance every 20 minutes), it will always be an attack by 10 ORC (#4) (Morale undefined, 23 XP).

Clearing the block: The council will consider this block cleared once you have fought the combat in any mansion marked M.

Differences from the tabletop adventure: In the tabletop version, this isn't connected to the Temple of Bane mission; the only real quests are to clear the block of monsters and recover family heirlooms from the mansions here. The map is similar but not identical.

All experience rewards listed are for a 7-person party (it is assumed you have Dirten with you).

```text
E1 - Exit to Wilderness (26,27).
```

E2 - Exit to Kovel Mansion.

E3 - Exit to Temple of Bane.

M - The first time you enter any one of these mansions, you are confronted by ORC (#4) (20 if you have encounter a four-orc patrol and let it live, 10 otherwise) (Morale 99, 46 XP for 20, 23 XP for 10).  They attack immediately if you do not have a Leather Holy Symbol; otherwise they act surprised, but you will end up fighting them if you do anything other than run away.

1 - "You are in a room filled with rubble and waste."  If you are in Search mode when you enter this location, you may find a tapestry (which is heavy and not that valuable).

2 - "You are in the remains of a once great dining room.  Furniture lies burned and broken throughout the room."  If you are in Search mode when you enter this location, you may find 3 jewelry (942 XP).

3 - "Before you is a great hall.  The floor is littered with orc trash and the walls have crude black hands painted on them."  If you are in Search mode when you enter this location, you may find a trap door concealing a hidden treasure: Clerical Scroll (Animate Dead, Cure Blindness), Potion of Extra Healing, and Ring of Feather Falling (285 XP).

4 - "You are in a room that is filled with the dead bodies of the orcs' previous victims."  If you are in Search mode when you first enter this location, you may find 3 jewelry (942 XP).  You cannot find this treasure otherwise.

6 (6,8) - "As you enter the room you see six orcs led by a large ogre.  They lunge forward and attack."  Fight 6 ORC (#4) and 1 OGRE (#8) (Morale 80, 42 XP).  They are carrying a piece of paper (Journal Entry 53).

7 (14,8) - "In this room are some goblin slaves that are cowering in the corner.  They all scream 'Please don't kill us.'"  Killing them is automatic and doesn't result in combat or XP (you meanie); if you "L"et them go, "As they leave one of them says 'To enter the temple you need a holy symbol of Bane.'"

9 (8,12) - "You enter into a filthy room.  Eight orc guards attack you immediately."  Fight 6 ORC (#4) and 2 ORC LEADER (#5) (Morale 80, 29 XP).

10 - This room has some crude beds; if you search you are attacked by 8 ORC (#4) (Morale 80, 18 XP).

12 (5,15) - "On the wall here is a poorly scratched out message.  You can barely make out the words: 'North wall.  Ri  t front glas . Se'"  It does not mean anything, according to the clue book.
