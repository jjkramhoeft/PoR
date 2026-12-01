> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.9.1 - Cadorna Textile House Overview

Plot background:

Junior Councilman Porphyrys Cadorna is the last heir to the Cadorna family fortune.  He hired an adventurer to search the old Cadorna Textile House, but nothing has been heard from him.  He will hire your party to search for both the adventurer and the Cadorna family treasure, and will pay for the return of the treasure.

Strategy:

After Cadorna tasks you with finding his family treasure, go straight to location 24, and have a thief climb down the well to talk to Restal.  Agree to his offer.

Defeat Grishnak at location 18, for magic-user scrolls and a Brass Key.  Use the Brass Key to free Skullcrusher at location 17.  He can provide hints leading you to the ogre at location 21.  Take the Cadorna family treasure unopened, and return it to Restal, who can open the treasure and re-create the seal.

While the council will also reward you for clearing random encounters here after that, most random combats feature either monsters that have deadly poison attacks, or undead that can drain levels; you may want to defer that.

#### 6.9.2 - Cadorna Textile House Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 2
   #############++###################++#############
 0 #  #     +  #E2#  +  ####  +  #   E2#     +     #  0  KEY:
   #  #######  #  #  #  ####  #  #  ####     #     #
 1 #  +  #     #  #  #        #  #  #        #     #  1  # wall
   ####++####++#  #++#######++#++#  #++#############     ~ illusionary wall
 2 #     +                                   ~     #  2  ' rubbled wall
   ####  #  ####++####  #######++#  '''''''  ####++#     + door/archway
 3 #  +24#  #23      #  #  +     #  '     '  +     #  3
   ####  #  ####     #  #  #  ####  '     '  #######     E Entrance/exit
 4 +E3   +  +  +     #  #  #  ####  '     '  '   E1+  4
   #######  ##########  ####++####  ''''++'  #######
 5 #     #                                   #     #  5
   #     #  #++''''  ####'''     ##########  #++## #
 6 #     #  #23   '  +   23'     #23+     #  #     #  6
   #++#++#  #     '  #######     ####     #  #     #
 7 #  #  +  #     '              #        #  +     #  7
   #############''##########     ####++####  #######
 8 #   23# 5+  #  #        #              '      23#  8
   #     #  #  #  #        #++#############++#######
 9 #     #  # 4#  # 2     2#  #13    12#  +     +  #  9
   #'''  ####++#  #++####++#  #######++#  #     ####
10 #  '  +  +    1           1      +  #  #     #  # 10
   #'''  #######              #######++#++#######  #
11 +E3   #   18+     24a      #   14+16#         E1+ 11
   ####  #     #     ####     #     #  #++##########
12 #  #  #18   #     ####     #14 15#  #  '        # 12
   #  #  #++####     ####     #++#######  '        #
13 #23+  #19#  +             1         +  '        # 13
   ####  #++#++#  #++####++#++#++##########''#     #
14 #     # 8  8#  # 3  7  3#  #      20~21#  #     # 14
   #     #++####  #++#     #  #     ####  ####     #
15 #     #17#     # 6+     #  #     #        #     # 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: The chance of a random encounter is 1 in 31, or 1 in 6 if you are in Search mode.

If you are in the south-central hobgoblin-patrolled portion of the map, and have not defeated the ogre at location 21, you always encounter: 8 HOBGOBLIN (#6) and 1 HOBGOBLIN LDR (#7) (Morale 60, Distance 2, 40 XP) which do not count towards the encounter limit, and do not stop until you have defeated the ogre at location 21.

Otherwise, there are 10 random encounters in the rest of the Cadorna Textile House, which do not scale to the party's strength.  (The 10th does not show up until after you have defeated the ogre.)  To determine which one, roll 1d11 and add the number of random encounters already fought:\
\* 1...4: 8 POISONOUS FROG (#38) (Morale 60, 52 XP)\
\* 5...8: 3 LARGE SCORPION (#18) and 1 HUGE SCORPION (#39) (Morale 50, Distance 1, 64 XP)\
\* 9...13: 5 GHOUL (#72) and 1 WIGHT (#20) (Morale 100, Distance 2, 180 XP)\
\* 14...18: 10 SKELETON (#34), 8 ZOMBIE (#35), and 1 WIGHT (#20) (Morale 100, Distance 2, 200 XP)\
\* 19 or more: 8 HOBGOBLIN (#6) and 1 HOBGOBLIN LDR (#7) (Morale 60, Distance 2, 40 XP) None of these monsters can be bargained with once encountered.

Fleeing: If you were confronting hobgoblins, your party escapes to one of: (4,11); (8,8); (4,14); (12,13).

Otherwise, your party is moved to one of: (4,2); (12,2).

Resting: You may rest without being interrupted by monsters outside the hobgoblin-patrolled area if you have defeated all 10 random encounters; in the hobgoblin-patrolled area, you must defeat the ogre at location 21 to rest safely.  Otherwise, rest has a 6% chance of being disturbed every hour by a random encounter.

Your rest may still be disturbed even if it is safe, but it is by nothing (this is a bug).

Clearing the block: The council considers the block cleared once you have both defeated all 10 non-hobgoblin random encounters, and defeated the ogre at location 21 who leads the hobgoblins.  For the block clearing to trigger, you must wander around until a random combat is rolled for; only then does the game script recognize there are none left (there is no visible sign of this).

Differences from the tabletop adventure: The tabletop version has a different layout, is inhabited entirely by gnolls, lacks Skullcrusher and the thieves' guild, and the family treasure is not sealed.

E1 - Exit to Mendor's Library.

E2 - Exit to Podal Plaza.

```text
E3 - Exit to Wilderness (24,28).
```

1 - If the thieves did not sneak you into the textile house, the first time you enter one of these locations, "You are entering a weedy, garbage strewn courtyard.  A drum begins to beat and hobgoblins attack."  Fight 12 HOBGOBLIN (#6) and 2 HOBGOBLIN LDR (#7) (Morale 60, 63 XP).  If you win, "Things seem strangely quiet.  The drum has faded to silence."

If the thieves did sneak you in, you circumvent this battle.

2 - "This cavernous building serves as a barracks."  You encounter 14 HOBGOBLIN (#6) and 3 HOBGOBLIN LDR (#7) (Morale 60, 76 XP), who attack if you do anything other than "F"lee.

3 - "You are appalled by the stench in this damp building."

```text
4 (3,9) - "You are in a deteriorated building."
```

5 (2,8) - "When you entered, a few faded, motheaten tapestries flutter mournfully."  You encounter 10 HOBGOBLIN (#6) and 2 HOBGOBLIN LDR (#7) (Morale 60, 54 XP), who attack if you do anything other than "F"lee.  This combat can re-spawn.

6 (5,15) - "Several baby hobgoblins flee, screaming in fear!"  No, you can't kill them.

7 (6,14) - "'Skullcrusher was here' is carved into the north wall."  If he is in your party, "Skullcrusher proudly points out his handiwork."

8 - "Graffiti covers the walls in meaningless abandon."  You encounter 12 HOBGOBLIN (#6) and 2 HOBGOBLIN LDR (#7) (Morale 60, 63 XP), who attack if you do anything other than "F"lee.

12 (9,11) - "You can barely see a dark object to the west", if you have not visited location 13 and destroyed it.

13 (9,9) - "You see a dead hobgoblin with its head crushed.  Written in blood is a message: 'Skullcrusher was here.'"  If Skullcrusher is in your party, "Skullcrusher laughs and cracks his knuckles."  Nothing is on the body.

14 - "A simple kitchen; a few clay bowls adorn the floor."

```text
15 (10,12) - "The remains of a smoking fire."
```

16 (11,11) - "Bread and meat lie about, as well as pieces of human anatomy."

17 (2,15) - "You are in a very small, dark room.  A muscular man locked in chains lies here.  Near him is a page."  (Journal Entry 47)  The only way to free him is to use the Brass Key from the combat with Grishnak at location 18.

If you then "P"arley with any attitude other than "A"busive, 'Thanks for freeing me.  I'm Lord Cadorna's servant.'  You may then ask SKULLCRUSHER (#28) (Morale 100) to join your party: 'Great! My name is Skullcrusher. There's a secret door to the southeast.  That's where I met the hobgoblin leader.'

18 - "You are in a large room which serves as a crude temple, and causes a vague feeling of disquiet.  Atop a small bone altar, stands an ancient hobgoblin.  She screams 'I am the mighty Grishnak!  You have interrupted my unholy rites!  Feel my infernal wrath!'"  Fight GRISHNAK (#28), 12 HOBGOBLIN (#6) and 3 HOBGOBLIN LDR (#7) (Morale 100, 353 XP).

You will find among the hobgoblins' items: Cursed Necklace, Brass Key, Potion of Healing, Magic-User Scroll (Reduce, Detect Invisibility, Fireball), and Magic-User Scroll (Burning Hands, Mirror Image, Blink).  (The Stone Statuette is heavy and useless.)

(In other news, evidently the Boss offers sex-change operations to veterans of Sauron's armies.)

19 (2,13) - "This room has had blood smeared on the floor and walls in a ritual, unholy manner."

20 (11,14) - If Skullcrusher is in your party and you have not yet defeated the ogre, "'In the east wall is the secret door,' says Skullcrusher.  'If we go through we can surprise them.'"

21 (12,14) - "This room is dimly lit with guttering torches.  You see the chief of the hobgoblins, a huge ogre.  As you enter, he rises to his full ten feet of height, his head wreathed in the flickering shadows.  'Puny creatures,' he bellows.  'I allowed you to toy with my minions, but now I'll crush the life from your limbs.'"  Fight 1 OGRE (#8), 18 HOBGOBLIN (#6) and 4 HOBGOBLIN LDR (#7) (Morale 100, Distance 1, 132 XP).

If you defeat them, you find the sealed Cadorna family treasure, which you may either "T"ake unopened, or "O"pen immediately for 1943 XP, 4 jewelry, 8 gems, 400 platinum, 20 silver, 450 copper, four pieces of item jewelry, Gauntlets of Ogre Power, and the potential wrath of Junior Councilman Porphyrys Cadorna.

You get a slightly better total reward if you have the thief Restal at location 24 open the treasure and recreate the seal, then return it to Cadorna.

23 - You find a page from a diary (Journal Entry 11) in the first one of these locations you enter.

24 (1,3) - "On the well is a note, 'Thieves only.'  The well has no rungs or rope and seems very deep.  Only a skillful climber could survive the descent."

Any non-thief who attempts to climb down will fall, taking 15d6 damage; equipping a Ring of Feather Falling does not prevent damage, though it is supposed to.  (That's a fall of 150 feet!)  A thief can successfully climb down with a standard Climb Walls roll to avoid falling.  If you reach the bottom alive, you greet the thief Restal:\
\* If you did not successfully climb down, or are not on Junior Councilman Cadorna's mission, he magically expels you from the well.\
\* If you were not expelled, and have not yet retrieved the treasure, he offers 'You are seeking the textile house.  We can get you in unseen and possibly help you with the treasure.'  If you accept, you are moved to location 24a (6,11): "You are blindfolded and taken on a long, twisting walk, then up a ladder.  'Only meet us at the main well.'"  This also disables the combat at location 1, but you are otherwise on your own.\
\* If you then bring back the unopened Cadorna family treasure, he offers 'We can duplicate the seal on that chest -- for half the treasure -- no one will ever know.'  If you accept, you receive 2 jewelry, 4 gems, 200 platinum, four pieces of item jewelry, and Gauntlets of Ogre Power (1200 XP).

If you are not above exploiting a scripting bug, you can leave the map then immediately return.  This will reset the treasure-opened flag without flagging the quest as complete (which only happens if you return to New Phlan).  Restal will then offer to open and re-seal the treasure as if you hadn't opened it.
