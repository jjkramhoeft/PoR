> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.5.1 - Kuto's Well Overview

Plot background:

Kuto's Well is the most prominent source of fresh water within Phlan, so many of the current resident monsters visit it frequently.  The area is, among monsters, something of a neutral zone.  Your party is not seen as neutral, though.  Also, the bandit Norris the Gray hides out here and doesn't tolerate attempts to find or enter his hideout.

Strategy:

While you are never asked to come here, this is a good place to explore if you cannot yet handle the ogre/troll combat in the Slums or the large orc/hobgoblin ambush in Sokal Keep.  You can defeat all 10 random combats to create a monster-free zone and get a council reward; also get the treasure at location 22.

#### 6.5.2 - Kuto's Well Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 29
   #################################################
 0 ####   20   +  #     '     # 20  '  #     #     #  0  KEY:
   #############  #     # 20  #''''''  #     #     #
 1 #  +20         ' 20  #     #        #     #     #  1  # wall
   #  ##########  #     #++#######     ####++####++#     ' rubbled wall
 2 #     #     #  #     #  ' 20  +        #     #  #  2  + door/archway
   #     # 20  #  ####++#  ''''''#        #     #  #
 3 #     #     +        #                 #     #  #  3  E Entrance/exit
   #############     #############        #++####++#
 4 +E2              4# 3  3  3  3# 4  4          E1+  4
   #############     ####''#######''#######  #######
 5 #     +     +       4' 4  4  4  4+ 3  4#  #     #  5
   #     #     #'''     '''         #     #  #     #
 6 #     +     +  '       2        4# 3  4#  +     #  6
   #############  '     #++#        #     ##########
 7 #     + 3# 4        2+E4+ 2     4+ 3  4#        #  7
   #     #  #           #++#     '''#######        #
 8 #     + 3+ 4           2        4  4   #        #  8
   #############++#++#  ''''     #######  #++#     #
 9 #     #     +     +  '20'    4# 3   #     #     #  9
   #++#######  #++#++#  ''''  #++#     #     #######
10 #  +     #                4+ 3  3   #           # 10
   #++#     #     #######++#######     #     ''''  #
11 +E2#     +     #     #  #     #     #     '  'E1+ 11
   #++#     #     #     #  #     #######     ''''''#
12 #  #     #     #     +  +     #              +  # 12
   #++#######     #######++#######              #++#
13 #  #           #      21      #              #  # 13
   #++#  #######  #  ####++####  #     #++#######  #
14 #  #  #     #  #  #   22   #  #     #  #        # 14
   #  #++#     #  #  #        #  #     #  #        #
15 #     +     +E3#  #        #  #   E3#  #        # 15
   #############++###################++#############
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: There are 10 random encounters around Kuto's Well; the chance of a random encounter 1 in 11, or 3 in 11 if you are in Search Mode.

```text
  The monsters (equal probability of the below) default to a base number equal
  to Party Strength:                                        Base
    Base Monster    Modifier                              Morale  Movement
    ------------    ------------------------------------  ------  --------
    KOBOLD (#0)     also 3 KOBOLD LEADER (#1)                 50         6
    LIZARDMAN (#57) divide number by 8 (minimum 1)            90        12
    GNOLL (#73)     divide number by 6 (minimum 1)            75         9
```

Surprise is rolled for; the monsters start at Distance 2 unless both sides are surprised.  You get the standard options of "C"ombat, "W"ait, "F"lee, "A"dvance/"P"arley:\
\* Party and monsters both not surprised:\
\* 50% chance: the monsters are "bloodthirsty" (+9 bonus to Morale); "W"ait or "P"arley always result in combat.  "F"lee success depends on the movement of the slowest party member compared to the monsters.\
\* 50% chance: "You are being avoided" by the monsters (-10 penalty to Morale); "W"ait causes the monsters to flee.\
\* Party surprised, monsters not surprised: the monsters immediately attack.\
\* Party not surprised, monsters surprised: "W"ait causes the monsters (-20 penalty to Morale) to flee.\
\* Party and monsters both surprised: "You are suddenly face to face" with each other.  "W"ait causes the monsters to flee.

If you "P"arley, and it doesn't immediately result in combat, add the following together:\
\* 9 for "H"aughty; 19 for "S"ly, "N"ice, or "M"eek; 29 for "A"busive\
\* 1d31\
\* The current character's Charisma reaction modifier If the result is:\
\* Less than 65: You offend the monsters, and they attack (Morale 99).\
\* 65...94: You offend the monsters, and they attack (Morale as above).\
\* 95 or more: "'We have to keep this area free of intruders -- Boss's orders. We'll let you go this time.  But if you come back, you'll face big trouble.'  The monsters leave."

Once all 10 random encounters have been defeated in combat, they will never occur again here.

```text
Fleeing: Your party is moved to one of: (13,12); (2,9); (11,3); (1,1); (13,7);
 (1,14); (10,13); (6,5).
```

Resting: You cannot safely rest here until you have defeated all 10 random encounters; defeating Norris the Gray does not affect this, contrary to what the clue book claims.  If rest is not safe, every hour there is a 12% chance you are disturbed by a random encounter, in which both you and monsters are surprised.  (The monsters being surprised is a bug.)

Clearing the block: There is no reward or recognition for clearing this block, other than making resting here safe.

Differences from the tabletop adventure: The map layout is similar but not quite the same; the hag and her treasure only exist in the Gold Box version.

E1 - Exit to the Slums.

E2 - Exit to Podal Plaza.

E3 - Exit to Mendor's Library.

E4 \[location 1\] (7,7) - Kuto's Well; entrance to Kuto's Well Catacombs (7,7).

2/3/4 - Some of Norris the Gray's kobolds patrol the well and the buildings near it, to prevent anyone from entering his hideout.  Attack is automatic if you try to enter the well.  It is likely if you enter one of the buildings near the well, at 3; and also sometimes happens at 2 or 4 (always if you search).

If they attack, you fight 6 KOBOLD (#0) and 3 KOBOLD LEADER (#1) (Morale 67, 16 XP); a second identical combat ensues immediately afterward as reinforcements emerge from the well.

20 - In one of these rooms, you may encounter a small group of kobolds that tries to edge away from you (1 in 21 chance, if it hasn't yet happened):\
\* "C"ombat: fight 2 KOBOLD (#0) and 4 KOBOLD LEADER (#1) (Morale 25).\
\* "P"arley (with any attitude): "The kobolds fawn on you pathetically. 'Please, oh please noble ones, don't hurt us,' they beg.  'We were sent on a scouting mission by our king.  Rumors of a wondrous pool came to him in his lair.  We are all that remains of the mighty band that was sent west to test the tales.  We mean you no harm.  We only seek to return to our families.'"

21 (7,13) - "A lizardman leads a pack of giant lizards on patrol before a door that has been nailed closed.  Seeing you, the monsters attack!"  Fight 1 LIZARDMAN (#57) and 4 GIANT LIZARD (#59) (Morale 75, 99 XP).

22 (7,14) - "A wide-eyed woman is seated on a rug.  At your entry, she stands. 'Greetings bold ones, I have long awaited your coming.  My time here is short for the world enters a new age.  An evil spirit from an unholy pool guides your enemies.  It hides behind a fair countenance.  Be not deceived.'  With that, the woman is gone."

If you then search, "Beneath a rug you find a compartment containing arms and armor."  The treasure is Banded Mail +1, Quarter Staff +1, and Bracers AC 4 (533 XP).
