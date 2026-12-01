> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.17.1 - Yarash's Pyramid Overview

Plot background:

The mad wizard Yarash does not want his schemes to be disturbed, and secludes himself with a maze and teleporters on the first floor of his pyramid.  He seeks to engineer a race of empowered freshwater sahuagin to conquer the Moonsea region.  He is experimenting on exploited lizardmen, and his experiments are also massively polluting the Stojanow River.

Strategy:

You never need to enter the level 1 maze.  You can use a series of teleporters to go to level 3, and defeat Yarash at location 25.  Visit the enslaved lizardmen at location 24 and be "N"ice to them to free them.  You may then use the dial at location 26 to use the adjacent teleporter to the three treasure rooms at locations 19, 20, and 21.

#### 6.17.2 - Yarash's Pyramid Level 1 Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 22
   ##############################################~~#
 0 #Tc   #        #           #  +  #     #     # E#  0  KEY:
   #     ####  #++##########  #  #  #++#  #++#  #  #
 1 #        +  #     #TD   +  +  #  +  #  +  #  #  #  1  # wall
   ####  ####  #  #######  #  ####  #  ####  ####  #     ~ illusionary wall
 2 #  +  #     +        #  #        #        #  #  #  2  + door/archway
   #  ####++## #######++#  #  ####++#  #++####  #  #
 3 #  #        #           #  +  +     #        #  #  3  E Entrance/exit
   #  #  #++#  #  #######++####  ##########++####  #     T Teleporter; if 2nd
 4 #  #  #  #  #  +                 #      13   #  #  4    letter case is:
   #  #  ####  #  #  #++#######     #++##########  #         upper: origin
 5 #  #  #     +  #  #  #  +  +     #           #  #  5      lower: destination
   #  #  ##########  #  ####  #  #++#######++####  #
 6 #  #  ##########  #        #  #        #     #  #  6
   #  #++##########  ##########  #######  #  ####  #
 7 #     ##########              #     +  +  #TA+Tf#  7
   ##############################################  #
 8 #           #  #     #        #     #  ~  #TB+Tl#  8
   #  #++#######++#  ####  #++#  #++#  #  #######  #
 9 #  #                    #  #  #  #  ~  +  #TC#  #  9
   #  ##########++##########  #  #++#++####  #  #  #
10 #  +  #        ~           #  +     #     #  #  # 10
   ####  #  #++####++#######  #  #######  ####  #  #
11 #     #  #      Tb      #  #     #  #  +  #  #  # 11
   #  ####  #  #######++#  #  ####  #  ####  #  #  #
12 #        #        #  #  #     +  #        #  #  # 12
   ####~~####  #++####  #  #++####  #++#######  #  #
13 #           #        +           +        #  #  # 13
   #  ##########  ####  ##########++#######  #  #  #
14 #  #  +  +  #  ####     #           #  +  ~  #  # 14
   #  #  #  #  #  ####++#++#++#######++#++#######  #
15 #  +  #  #  #        #                  12   # E# 15
   ##############################################~~#
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: Random encounters only happen in the maze, not in the long corridor you start in.  The chance of a random encounter is 1 in 21, or 1 in 3 if you are in Search mode.

Random encounters are always hostile, and always Morale 100.  These creatures have been lost in the maze long enough to be starving, and seek to kill and eat anything they find.  The specific monsters you meet depend on which half of the level you are on; each of these 12 encounters can only occur once each:

Northern half (some sources refer to this as the western half):\
(1) 20 STIRGE (#61) (153 XP), movement 18\
(2) 3 DRIDER (#69) (974 XP), movement 12\
(3) 3 MINOTAUR (#62) (332 XP), -1 bonus to be surprised, movement 12\
(4) 3 DIANE (#79) (95 XP), +2 bonus to surprise, movement 12\
(5) 3 KOBOLD (#123) (4 XP), movement 9\
(6) 3 7TH LVL FIGHTER (#80) (314 XP), movement 9

Southern half (some sources refer to this as the eastern half):\
(1) 3 6TH LVL FIGHTER (#75) (410 XP), movement 6\
(2) 3 DISPLACER BEAST (#68) (357 XP), movement 15\
(3) 3 7TH LVL DW FIGH (#76) (514 XP), movement 6\
(4) 3 LIZARDMAN (#57) (49 XP), movement 6\
(5) 3 7TH LVL THIEF (#77) (2227 XP), movement 12\
(6) 3 DRIDER (#69) (974 XP), movement 12

If you try to "F"lee, success is determined based on the movement of your slowest party member compared to the movement above (which isn't necessarily the monster's actual combat movement).  You get a +3 bonus to movement for this purpose if you surprise the monsters, and a -3 penalty if the monsters surprise you.

Fleeing: Your party is moved to one of:\
\* If you are in the northern half: (0,0); (1,3); (8,6); (11,1).\
\* If you are in the southern half: (5,11); (1,10); (8,14); (9,8).

Resting: Resting is safe in the long corridor where you start, or on a half of the level where you have cleared all six of the random encounters. Otherwise, every 10 minutes there is a 33% chance rest is disturbed by one of the unfought random encounters.

Differences from the tabletop adventure: The maze maps in the tabletop version are completely different, and have easier random encounters.

```text
E - Exit to Wilderness (19,16).
```

TA \[location 14\] (14,7) - Teleport to Ta, on Level 2 (4,15).  If you throw a rock through the portal, you can toggle the destination to and from Tb, on Level 1 (5,11).

TB \[location 15\] (14,8) - Teleport to Tb, on Level 1 (5,11).

TC \[location 16\] (14,9) - Teleport to Tc, on Level 1 (0,0).

TD \[location 17\] (6,1) - Teleport to Td, on Level 2 (0,12).

12 (13,15) - A human priest greets you here.  You can attack him and fight 1 2ND LVL CLERIC (#78), but if you parley with a "N"ice or "M"eek attitude repeatedly, each time you do so there is a 1 in 3 chance he will say, 'I have a secret. I have chiseled almost all the way through to the outside.  But I no longer have the strength to break through. Will you try?'

If you respond "Y"es, this creates a permanent exit to the Wilderness in the southern wall.

13 (13,4) - "You find the corpse of a man.  The body has been stripped of weapons and armor, as well as any useful gear."

If you search it you will find the journal of Tyrmor (Journal Entry 26).

#### 6.17.3 - Yarash's Pyramid Levels 2 and 3 Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 23
   #################################################
 0 #Tk####     #   26 TL#Tn 20 20#######           #  0  KEY:
   #  ####     #        #        #######  #######  #
 1 #   22+23   +25    27#20 20 20####     #  +  #  #  1  # wall
   #######     #++#     #        ####  ####  #  #  #     ~ illusionary wall
 2 #TJ   #     #  #     #20 20 20#     ####  #  #  #  2  + door/archway
   #++#  #     ###################  #######  #  #  #
 3 #  #  #              #######     #Te#TG Tj#  #  #  3  T Teleporter; if 2nd
   #  #  #     ####++##########  ####  #######  #  #       letter case is:
 4 #Th#  #     #   24   ####     ####  #        #  #  4      upper: origin
   ####  #     #        ####  #######  #  #######  #         lower: destination
 5 #     #     #        ####  #######  #  #######  #  5             (m/n/o also
   #######     #        ####  #######  #  #######  #                origins)
 6 #           #        ####  #        #        #  #  6
   #########################  #  #############  #  #
 7 #######                    #  #############  #  #  7
   #######  ###################  #############  #  #
 8 ####     #           #######  #######        #TI#  8
   ####  ####  #######  #######  #######  ##########
 9 #     ####  #Tm 19#  #######           #17 17 17#  9
   #  #######  #     #  ###################        #
10 #  ~ 1 18#  #19 19#                    #17 17 17# 10
   #  #     #  #     ###################  #        #
11 #  #18  1~  #19 19###################  ~10 17 17# 11
   #  #     #  #####################################
12 #Td#18 18#                                 Tg TE# 12
   ##########~~#  #############~~###################
13 ####      Ti#  ##########    8   ##########To 21# 13
   ####       6#  ##########        ##########     #
14 ####        #  ##########        #######21 21 21# 14
   ####        #  ##########        #######        #
15 ####        #Ta##########        #######21 21 21# 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: None.

Fleeing: You always flee to the same location on either level.\
\* On Level 2, your party flees to Level 2 (3,8).\
\* On Level 3, your party flees to Tk, on Level 3 (0,0).

Resting: It is always safe to rest anywhere.

Clearing the area: The pyramid is considered cleared if you defeat Yarash at location 25.

Differences from the tabletop adventure: Level 2 uses a different map; level 3 uses a similar map.  Yarash is lower level in the Gold Box version because the game engine doesn't support spells higher than 3rd level.

TE \[location 12\] (15,12) - Teleport to Te, on Level 2 (11,3).  If you throw a rock through the portal, you can toggle the destination to and from Tf, on Level 1 (15,7).

TG \[location 13\] (12,3) - Teleport to Tg, on Level 2 (14,12).  If you throw a rock through the portal, you can toggle the destination to and from Th, on Level 3 (0,4).

TI \[location 14\] (15,8) - Teleport to Ti \[location 6\], on Level 2 (3,13).

TJ \[location 11\] (0,2) - Teleport to Tj, on Level 2 (13,3).  If you throw a rock through the portal, you can toggle the destination to and from Tk, on Level 3 (0,0).

TL \[location 16\] (6,0) - This teleporter's destination varies depending on the setting of the dial at adjacent location 26:\
\* Blue: Tl, on Level 1 (15,8)\
\* Copper: Tm, on Level 3 (4,9), which has a teleporter back here\
\* Silver: Tn, on Level 3 (7,0), which has a teleporter back here\
\* Gold: To, on Level 3 (14,13), which has a teleporter back here

1 (1,10) - "You have entered what looks like an ordinary alchemists lab ... recently used."

6 (13,3) - 5 LIZARDMAN (#57) (Morale 60, 81 XP) approach you suspiciously, as they suspect you are servants of Yarash.  If you "P"arley with them, you can convince them not to attack.  Add the current character's Charisma modifier to 0 for "A"busive; 15 for "H"aughty or "S"ly; 30 for "N"ice; 50 for "M"eek; then:

- Score is below 75: The lizardmen attack: 'Mutilating scum! We will die before we let you twist us as you have our other people!  But you will die first!'\
  \* Score is 75 or more: The lizardmen are peaceful: 'Since you are not the servants of Yarash, we will not kill you.  The enemy of my enemy is not my enemy!'

8 (9,13) - "You have entered a room filled with a horrible assortment of torture instruments.  In the center is a large table with metal restraints. The walls are lined with flasks and bottles containing powders, oils, ointments, and draughts.  These are surely of an alchemical nature."

10 (13,11) - "You have entered a room filled with large vats with the same oily black stuff that flows from the fountain.  The chamber stinks.  On the walls are shelves of bottles and flasks."

17 - If you search, "As you are poking around in the vats, a pain crazed lizard man surfaces and attacks you!  Two others quickly join him from other vats." Fight 3 MUTANT LIZ-MAN (#58) (Morale undefined, 66 XP); the party is always surprised, whereas the monsters are only surprised on a roll of 1.

18 - If you search, "You find a notebook.  A typical entry reads, 'Subject 213: progressing well, scars healing, unable to talk yet.  Subject 214: died when treated, failed again ...'"

19 - "You are in a storeroom holding a vast collection of magical junk."  If you search, "However, hidden amidst all this junk you find some treasure." You find 400 gold, 1200 silver, and 3 random magical items (276-1277 XP).

20 - Same as location 19; there is a separate hidden treasure here.

21 - Same as location 19; there is a separate hidden treasure here.

22 (1,1) - "You see a sign over the door in front of you.  It says, 'Don't forget the password'.  This is followed by six Dwarvish runes", 'NOKNOK' in Dethek.  You will then be immediately asked for a password; if you say anything other than 'NOKNOK', all characters attacked by a super-strong mutant lizardman for 201 damage each.

(I suppose righteous fury against software pirates is what gives the lizardman that extra strength.)

23 (2,1) - Here you find a series of pipes and fountains that Yarash is using for his experiments, and that is also polluting the Stojanow River.  You can destroy the equipment; if you fail to destroy it the first time (probability of ~34.9%), it is best to get away from it as it will soon explode on its own.  The explosion does 3d10 damage to every party member.

Destroying the machinery marks the area as cleared; but this doesn't actually matter, as you cannot leave Level 3 without defeating Yarash, which also does.

(The way this works: You roll d10 repeatedly.  If you do so 10 times, you successfully destroy the machinery.  If any roll is 1, "You hear a whining from the pipes the black liquid is bubbling.  However, not all the equipment is yet destroyed."  This will destabilize the equipment and return you to the previous menu, where you will have at most two more d10 rolls to safely destroy the equipment.)

24 (5,4) - "You have entered a pumping room.  Working as slaves in this room are three lizard men with whip cuts across their back who are shackled to the wall by long chains.  Two of them are pouring barrels of the black contaminant into a large vat.  The other is working a bellows pump."

If you attack them, they counterattack with the barrels of mutagens they are holding (2 random characters take 201 damage each); you then fight 3 LIZARDMAN (#57) (Morale 100, 49 XP); parleying with a "H"aughty, "S"ly, or "A"busive attitude has the same effect.  If you parley with a "N"ice or "M"eek attitude, they allow you to free them.  They then describe what Yarash is doing and how you can get help from their tribe (Journal Entry 35).

25 (4,1) - You confront Yarash here.  All options lead to combat, against 1 YARASH (#81) and 6 MUTANT LIZ-MAN (#58) (Morale 100, 959 XP).  Yarash carries Bracers AC 4, Wand of Paralyzation (23 charges), 2 Potions of Healing, and 1 Potion of Speed.

Yarash is fond of using the Wand of Paralyzation; you should disable or kill him as soon as possible.

26 (5,0) - A dial here controls the destination of the adjacent teleporter TK. You may set this to blue, copper, silver, or gold.

27 (6,1) - Yarash's desk is covered with papers.  Searching yields:\
\* a letter from the Boss demanding that Yarash join him (Journal Entry 33);\
\* Yarash's unsent reply (Journal Entry 49);\
\* a message to the buccaneers offering a bounty for a real sahuagin (Journal Entry 27);\
\* a warning to an agent about the dangers in the mountains to the northwest (Journal Entry 56);\
\* a note to a trapper about kobolds and hobgoblins (Journal Entry 40).
