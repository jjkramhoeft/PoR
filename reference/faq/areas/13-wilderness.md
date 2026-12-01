> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.13.1 - Wilderness Overview

Plot background:

The wilderness near Phlan is not extensive enough that it has any other significant town or city, but it does have a variety of places you can adventure in, plus the inevitable random encounters.

Strategy:

Wilderness combats can be very large, can feature dangerous monsters, and lack choke points, all for little reward; outdoors combat should thus be avoided unless you seek a challenge.

If the current character has high Charisma, you can avoid combat with sapient monsters by parleying with an "N"ice attitude in the Western Wilderness, or an "A"busive attitude in the Central or Eastern Wilderness.

The dangerous monsters are:\
\* Western Wilderness: giant snakes have a deadly poison attack.\
\* Central Wilderness: driders cast spells including Fireball.\
\* Eastern Wilderness: wyverns and phase spiders both have deadly poison attacks.

#### 6.13.2 - Wilderness Details

```text
             1111111111222222222233333333334444  KEY:
   01234567890123456789012345678901234567890123
 0                                               . plains
 1                                               " swamp
 2   ...&&&^^&&&&&&&&&&&&&&..&&&&&&&&&&&&&&&&    + forest
 3   &&&^^^^^^^&&^^^^&^^&&&&..&&&&&&&&&&&&&&&    & hills
 4   &^^^^^^^^^&&^^^^^^^^&&&&..&&&&&&&&&&&&&&    ^ mountains
 5   ^^^^^^^^^&&&^^^^^^^^^&&&.&&&&&&&&&&&&&&&    ~ river (the Stojanow is not
 6   ^^^^^^^^&&&^^^^^^^^^^&&&..&&&&&&&&+&+&&&        passable below Lake Kuto
 7   ^^^^^^^^&^^^^^^^^^^^&&&&.&&&&&&&&+++++&&        until you defeat Yarash)
 8   ^^^^^^^^&&^^^^^^^^^&&&....&&&&&&+++m++&&    = impassably large body of
 9   ^^^^^^^^k&^^^^^^^^&&&&....&&&&&&+++++&&&        water (Lake Kuto or the
10   ^^^^^^^^&&^^&&&&&&.&&......&&&&&&+++&&&&        Moonsea)
11   ^^^^^^^^&~&&&&&&++.....h....&&&&&&&&&&&&
12   ^^^^^^^^&&~~~~+++++....++......&&&&&&&&&    The in-game view shows a 5x5
13   &&^^^^^&&&&&&&~+++++..++++.....&&&&&&&&&    area centered upon your party.
14   &&&^^^&&&&&..++~+f+++.+++++...&&&&&&&&&&
15   .&&&&&.&&&..+++====++++++++..&l&&&&&&&&&    (NB: terrain that is not
16   ..........+++++==g=.+++++++++.&~&&&&&&&&    water has no effect other than
17   .........+++++++===..+++++++++.~~&&&&&&&    appearance)
18   .........+++++++.~~...++++++++..~~&&&&&&
19   ....""...++++++..~~...++++++++..&~&&&&&&
20   ....""....+++++..~....+++++++++.&~~&&&&&
21   ...."".....++++..~~...+++++++++.&~&&&&&&
22   ....""".....+++.++~~...+++++++&&&~&&&&&&
23   ....."".....++.+++.~...+++++++&&&~&..&&&
24   ....."j"......+++++~~...++++++&~~~&...&&
25   ....."""......+++++.~~~.+++++++~&...+++&
26   ....."".......++++++..~cc++++++~.++++++=
27   .....""........+++++++.ab.++.++~+++++===
28   .....""........+++++++d==.....+~~~~=====
29   ....."".........++e++++=========~e======
30   ....."".....==.=====+===================
31   ..........n=============================
32   .i........==============================
33   =.=====.================================
34   ========================================
35   ========================================
   01234567891111111111222222222233333333334444
             0123456789012345678901234567890123
```

Random encounters: There are three different sets of random encounters and lairs; which set depends on your current X coordinate.  (Land terrain makes no difference.)  You can often avoid combat in random encounters with intelligent monsters by parleying; the effect of attitude varies by monster set.

The chance of a random encounter is 5%.  A random encounter is with monsters 20 in 21 times, and is a lair entrance 1 in 21 times.  The possible lairs have equal probability, and are described in the next section.

"W"ait will always avoid combat if your party is not surprised and the monsters are.  It otherwise always results in combat.

"F"lee can only work if neither side is surprised ("You spot a group of \<monsters\>.")

To find the effect of a "P"arley, if the monster has a parley receptiveness other than 0 (always hostile) or 50 (always friendly), add together the following (surprise does not matter):\
\* Parley receptiveness\
\* Parley attitude modifier for that monster set\
\* The current character's Charisma reaction modifier\
\* 1d31 If the result is:\
\* 99 or less: The monsters are insulted and attack.\
\* 100...139: "You convince the \<monsters\> that combat is not necessary and you go on your way."\
\* 140 or more: "The \<monsters\> fall for your sparkling personality and wander away without a fight."

```text
  Monster tables explanation:
    Fr Frequency (chance out of 19 for Western; 18 for Central; 20 for Eastern)
    Di Divisor: the base number of monsters is equal to Party Strength divided
       by this, rounded down.  This is subject to a random additional division:
       * 1 in 6 chance: no extra divisor
       * 3 in 6 chance: divided by 2
       * 2 in 6 chance: divided by 3
       The mininum number of monsters is 1.
    Mo Morale
    Pa Parley receptiveness: 0 is always hostile, 50 is always friendly,
       intermediate values work as above.
    Mv Movement: if "F"leeing is possible, the chance of that succeeding is
       this compared to the movement of your slowest party member.  (It isn't
       necessarily its actual combat movement.)
    Re Size reduction: if the base monster group is at least as large as this,
       this will be subtracted until it is smaller than this number; one
       additional "extra monster" will be added for each subtraction.

  Western Wilderness (X=2 to X=15, ECL Script 25):
    Fr  Base Monster           Di  Mo  Pa  Mv  Re  Extra Monster
    --  ---------------------  --  --  --  --  --  ---------------------
     2  QUICKLINGS (#10)        4  60  10  96
     3  WILD BOAR (#120)        4  60   0  15
     1  GIANT MANTIS (#74)     10  60   0  12
     3  TIGER (#119)            6  60   0  12
     2  THRI-KREEN (#118)      10  60  30  18
     1  AHNKHEG [sic] (#65)     8  60   0  12
     2  CENTAUR (#67)           4  60  50  18
     2  CORPORAL (#54)          2  80  10   6  10  CORPORAL (#54)
     1  1ST LVL THIEF (#45)     2  40  10  12  40  6TH LVL THIEF (#51)
     2  GIANT SNAKE (#60)       8  60   0  15
```

Quicklings cannot be surprised. The party is surprised by giant mantises on a roll of 1 to 5. Tigers and corporals are only surprised on a roll of 1.

```text
    "P"arley modifiers:  Haughty     Sly    Nice    Meek Abusive
                         ---------------------------------------
                              19       9      49      -1      29
```

The western wilderness has four possible lairs: (1) wild boar, (2) anhkheg,\
(3) thri-kreen, and (4) giant snake.

```text
  Central Wilderness (X=16 to X=28, ECL Script 26):
    Fr  Base Monster           Di  Mo  Pa  Mv  Re  Extra Monster
    --  ---------------------  --  --  --  --  --  ---------------------
     4  KOBOLD (#123)           1  40  30   6  40  KOBOLD LEADER (#1)
     2  DISPLACER BEAST (#68)   6  60   0  15
     1  DRIDER (#69)            7  60   1  12
     3  STIRGE (#61)            2  60   0  18
     3  LIZARDMAN (#57)         3  50  20   6
     1  BANDIT (#97)            2  60  20   9  20  AIDES (#53)
     2  NOMAD (#40)             1  60  50   9  30  AIDES (#53)
     2  MERCHANT (#98)          1   0  50   9  30  AIDES (#53)

    "P"arley modifiers:  Haughty     Sly    Nice    Meek Abusive
                         ---------------------------------------
                              29      29      29       4      59
```

The central wilderness has three possible mini-maps: (1) grove with pool,\
(2) ruined huts, and (3) grove with stirges.

```text
   Eastern Wilderness (X=29 to X=41, ECL Script 27):
     Fr  Base Monster           Di  Mo  Pa  Mv  Re  Extra Monster
     --  ---------------------  --  --  --  --  --  ---------------------
      4  KOBOLD (#0)             1  40  30   6  40  KOBOLD (#0)
      3  GNOLL (#73)             2  50  20   9
      3  LIZARDMAN (#57)         3  60  20   6
      2  GIANT LIZARD (#59)      4  50   0  15
      2  HIPPOGRIFF (#113)       4  70   0  18
      1  WYVERN (#121)           8  70   0  24
      2  TROLL (#31)             7  60  10  12
      1  PHASE SPIDER (#116)     6  70   0  31
      2  MINOTAUR (#62)          7  70  10  12

     "P"arley modifiers:  Haughty     Sly    Nice    Meek Abusive
                          ---------------------------------------
                               19      19       4       4      29
```

The eastern wilderness has four possible lairs: (1) wyvern, (2) giant lizard, (3) gnoll, and (4) kobold.

Resting: Every 8 hours, rest outdoors has a 10% chance of being disturbed by a non-lair random encounter appropriate for where you are.

a (25,27) - Phlan.  You can step freely on this square as if nothing were here.

b (26,27) - East of Phlan.  You can choose to enter Phlan to:\
\* the "N"orth, to Kovel Mansion (15,4)\
\* the "S"outh, to Wealthy Area (15,4)\
\* via "B"oat, to the Civilized Area (15,1)

c (25,26) and (26,26) - North of Phlan.  You can choose to enter Phlan via:\
\* the northern "C"ity gates of Phlan, to Kovel Mansion (4,0)\
\* the "G"raveyard, to Valhingen Graveyard (0,4)

d (24,28) - West of Phlan.  You can choose to enter Phlan to:\
\* the "N"orth, to Podal Plaza (0,4)\
\* the "S"outh, to Cadorna Textile House (0,4)

e (20,29) and (35,29) - A boat here can take you back to the Civilized Area (15,1) of New Phlan.

f (19,14) - A rowboat is hidden here next to the lake; you can take it to Sorcerer's Island at (19,16).

g (19,16) - Yarash's Pyramid stands before you on Sorcerer's Island.  You may:\
\* "E"nter, to Yarash's Pyramid Level 1 (15,0)\
\* "G"o back to (19,14)

h (25,11) - Entrance to Nomad Camp (1,14).

i (3,32) - Entrance to Zhentil Keep Outpost (7,0).  You may only enter if you have received the diplomatic mission here.  Otherwise, you are challenged by guards who demand that you leave; failure to do so results in combat with 12 CORPORAL (#54) (Morale undefined, 92 XP), and nothing further happens.

j (8,24) - The first time you enter this square you are attacked by 2 AHNKHEG \[sic\] (#65) (Morale 90, Distance 1, 143 XP).

k (10,9; ECL Script 19) - As you first approach this square, you see a dragon flying into a lair.  If you "E"nter the cave, the silver dragon Diogenes asks you to "S"tate name and intent or leave.  If you do the former, you will be asked for your reason for being here:\
\* Ask dragon for advice, Pledge party to dragon's service or Offer gift: Diogenes appears, greets you, and asks that you retrieve a silver bottle from the kobold complex far to the east, then return for another quest.\
\* Challenge evil leader of old Phlan: Diogenes appears, upset that you misidentified him.  If you "A"pologize, you get the same result as asking for advice.  If you "S"lay the dragon, he leaves in disgust; if you then "F"ollow" him then "A"ttack, every party member must save vs. breath weapon or take 11d6 damage.  (This might be the only place in the game where you take cold damage, except the game engine doesn't support typed damage outside of combat.) (Incidentally, the real historical Diogenes was a hilarious character.)

l (32,15) - Kobold Caves.  Every time you approach the caves without them being cleared, you are attacked by 25 KOBOLD (#0) and 5 KOBOLD LEADER (#1) (Morale 50).  There are two entrances, a "L"arge entrance to Kobold Caves (10,0) and a "S"mall entrance to Kobold Caves (6,0).

m (37,8) - Entrance to Lizardman Keep (8,14).

n (12,31) - Entrance to Buccaneer Base (0,8).  This does not show up on the map at all until you accept the commission to rescue the heir to Bivant, and you may not re-enter the base once that has been resolved one way or the other.
