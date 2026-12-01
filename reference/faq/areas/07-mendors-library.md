> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.7.1 - Mendor's Library Overview

Plot background:

Mendor's Library was one of the foremost centers of knowledge in the Moonsea region before Phlan's fall.  In Phlan's last days, Mendor tried to build up knowledge to thwart the fall, but failed.  The monsters don't know what to do with the books, but the Boss does want the information therein -- but the Flight of the Dragons two years ago seriously distracted him.  The council now seeks to recover this lost knowledge.

Strategy:

Before you come here, equip as many party members as possible with magical weapons (+1 is good enough) and mirrors, and have the Knock spell prepared.  If you don't have Knock yourself, you can hire a THEURGIST in the Phlan training hall.  Be wary of dismissing the NPC within the library as it is possible to lock yourself inside if you cannot cast Knock yourself.

Search for two books in location 2 and three books in location 4; the valuable books will each give you a Journal Entry.  You must also defeat the basilisk at location 5.  You should also get the Manual of Bodily Health at location 13 for your own use.

When you leave, be prepared for the attack by the spectral librarian.

#### 6.7.2 - Mendor's Library Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 15
   #############++###################++#############
 0 #            E1                   E1            #  0  KEY:
   #                                               #
 1 #                        E3                     #  1  # wall
   #     ###################XX###################  #     + door/archway
 2 #     #  +  #        #        #        #  +  #  #  2  X locked door
   #     #  ####  ####  #        #  ####  ####  #  #
 3 #     #  +  #  ####  #    9   #  ####  #  +  #  #  3  E Entrance/exit
   #     #  ####  ####  #        #  ####  ####  #  #
 4 +E2   #  +  #    5   #        #    4   #  +  #  #  4
   #     #  #######++#######++#######++#######  #  #
 5 #     #                                      #  #  5
   #     ####++####++#++#++#  #++#++#++####++####  #
 6 #     #    3   #  #  #  #  #  #  #  #    2   #  #  6
   #     #  ####  ##########  ##########  ####  #  #
 7 #     #  ####  #       7+  + 6      #  ####  #  #  7
   #     #  ####  #        #  #        #  ####  #  #
 8 #     #        #        #  #        #        #  #  8
   #     ###################++###################  #
 9 #     #             1+        #14   #        #  #  9
   #     #              #######  #++####        #  #
10 #     #              #   15+10 10   +18      #  # 10
   #     #     ####     #######        #        #  #
11 +E2   #     #  #     #    8+        #        #  # 11
   #     #     ####     #     #        ##########  #
12 #     #              #     #      11+12      #  # 12
   #     #              #     #  #++####        #  #
13 #     #              #     #  #16   #   13   #  # 13
   #     ######################XX################  #
14 #                           E3                  # 14
   #                                               #
15 #                                               # 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: None.

Fleeing: Your party is moved to one of: (7,9); (5,5); (9,9); (9,11).

Resting: It is always safe to rest anywhere.

Clearing the block: The block is considered cleared once you defeat both the basilisk and the spectre, even if you have not recovered all the books of interest.

Differences from the tabletop adventure: "Mantor"'s library has a very different layout and different treasure and monsters, though the books of interest have the exact same text.

E1 - Exit to Kuto's Well.

E2 - Exit to Cadorna Textile House.

E3 - Entrance to Mendor's Library.  You need the Knock spell to reliably open the door at low level; Strength 18(00) won't work reliably for a "B"ash attempt, and a high-level thief has no chance at all to "P"ick it.

If you attempt to leave the library having taken at least 1 book, the first time you do so you are attacked by the SPECTRE (#17) (Morale 100, 338 XP) guarding the library.  Surprised is rolled for, but the party cannot surprise the spectre.

The spectral librarian has a dangerous level-draining attack; casting Protection from Evil on everyone before the combat begins helps prevent it from landing.  You can restore drained levels with the scroll found at location 5.

1 - "You see what was once was garden, now weed filled.  The pleasant pond has become a swamp."

The garden is now overrun with green slime; there is a 7 in 26 chance every move you encounter it.  This is resolved by rolling surprise, with the slime taking a -2 penalty if you are in Search mode:\
\* If you surprise the slime, and it doesn't surprise you, you avoid it: 'You see a strange green plant growth which you recognize as green slime.  You carefully move around it.'\
\* Otherwise, you step in it; a random character takes 1d4 damage.  (This does not function like the tabletop version of green slime, thankfully.) You will automatically avoid the green slime after 7 encounters with it.

```text
2 - Philosophy section.  Searching this area has a chance of yielding a book
  you may take:
  (1) Fyerdetha's Discourses on Power (Journal Entry 7)
  (2) Urgund's Description of Darkness (Journal Entry 19)
  (3) A marginally useful book (always in this order):
      (a) Meditations
      (b) The Harmony of the Rock
      (c) Strom's Discussions of Poetics
      (d) Chronicles of Arram
      (e) Discourse on the Nature of Writing
  The chance is 1 in 12 for each of the three categories, re-rolled if there is
  no book to find.  Otherwise, "You find works on natural philosophy, theories
  of art, and the supernatural sciences.  It is very boring."
```

3 - Mathematics section.  There are no books of interest in this section: "You find essays on geometry, metamagical math, universal geometry, etc., But nothing useful."

```text
4 - History section.  Searching this area has a chance of yielding a book you
  may take:
  (1) The History of the North (Journal Entry 8)
  (2) Lex Geographica (Journal Entry 37)
  (3) The Grand Historian's Records of the Arts of War (Journal Entry 21)
      (Co-authored by Sima Qian and Sun Tzu, evidently.)
  The chance is 1 in 18 for each, re-rolled if you already took that book.
  Otherwise, "You find various books which are so filled with myth that you
  don't find anything useful."
```

5 - Rhetoric section.  There are no books of interest in this section, but you will encounter 1 BASILISK (#26) (Morale 100, 541 XP); it cares not for rhetoric so parleying won't have any effect.  Winning yields a treasure of Potion of Giant Strength, Potion of Healing, Cloak of Displacement, Clerical Scroll (Restoration, Restoration).

Have mirrors equipped before entering, to reflect the basilisk's petrifying gaze.

6/7 - "You see a chamber filled with rotted furniture and benches."

8 (8,11) - "You see a ruined room with rotted furniture.  Human bones lie scattered about a desk."  If you search, "You see a jar under the floorboards."  It contains 3 Potions of Extra Healing (200 XP).

9 - "You see an empty room.  The only feature is a series of frescoes on the walls of learned men and the heavenly patrons of art and learning.  You get a feeling of peace."

10 - "You enter a hall which is filled with rows of writing tables and high stools.  Rotted mounds of parchment litter the room."

11 (11,12) - You encounter a MAD MAN (#25) here.  If you parley with him, his rantings turn out to have a bit of truth, chosen from the following:\
\* 'He is wrapped in fire and so cruel!'\
\* 'The big one, the evil one in the castle of flowers -- he is coming!  It is coming!'\
\* 'Don't go there!  Don't go on the hill!'\
\* 'He is not human I tell you!  Not at all!'

If you invite him to join, he will be reluctant but will join as an NPC (Morale 0).  He will randomly cause trouble in New Phlan, however, and even aside from that, Morale 0 is hard to tolerate.

12 (12,12) - "This room was once a study.  It is now a shattered ruin."

13 (13,13) - If you search here, "Buried amid all the trash you see the book." It is a Manual of Bodily Health (800 XP).  (This can be seriously abused to great profit; read the section on that if you are interested.)

14/15/16 - If you search here, you may find and take 3 Sheets of Gold (which do not have any value or use).

18 (12,10) - This storeroom has 5 KOBOLD (#0) (Morale 10) who promptly surrender; if you accept their surrender, they will draw a map (Journal Entry 10).
