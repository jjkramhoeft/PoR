> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.20.1 - Zhentil Keep Outpost Overview

Plot background:

Zhentil Keep is a major wealthy city at the western end of the Moonsea.  It is famous for infighting by primarily evil factions.  The city is now wary of the rebirth of one of its former rivals.  This outpost was built here partly to keep an eye on New Phlan.

Porphyrys Cadorna proposes a treaty between the two cities so that New Phlan can focus on rebuilding.  He does so by sending the party on a diplomatic mission with a magically sealed diplomatic packet.  His end goal is to take more power in New Phlan, which isn't a surprise, but his methods are: what he actually proposes is an alliance between him and Zhentil Keep, with acceptance to be signaled by the execution of the party -- which eliminates some powerful rivals of Cadorna.  The Zhentarim will not know this until they read the entire contents of the packet, so the party will be treated as guests under a diplomatic flag of peace at first.

Strategy:

You can complete this with minimal combat, but the Zhentarim leaders carry good treasure.  Have dinner with the commandant, then set a watch when you return to your quarters.  You will be attacked, but all combatants other than the leaders are very weak.  Then, wander around the outpost until you trigger the combat with the leaders.

#### 6.20.2 - Zhentil Keep Outpost Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 28
   ######################+++++######################
 0 #     #        + 3   #E1 E1#     +        +     #  0  KEY:
   #     #VV####++#     #     #     #++####++#     #
 1 #     #       5#     #     #     #        #     #  1  # wall
   #++####        #######     #######        ####++#     V or > illusionary
 2 #  #                                         #  #  2         one-way wall
   #  #        ####++####     ####++####        #  #     + door/archway
 3 #  #        #    B   #     #    B   #      E2#  #  3
   #  #     #######++####     ####++#######     #  #     E Entrance/exit
 4 #  #     #  #          E3           # B+     #  #  4  B Barracks
   #  #     #  #  #######+++++#######  #  #     #  #
 5 #  +     + B+  #                 #  #  #     +  #  5
   #  #     #  #  #  ####     ####  #  ####     #  #
 6 #  #     #  #  #  #  +     +  #  #           #  #  6
   #  #     ####  #  ####     ####  ####        #  #
 7 #  #E2         #                 #  #        #  #  7
   #  #           #  #++#######++#  #  #        #  #
 8 #  #E2         #  # 6   #     #  #  +        #  #  8
   #  #           #  #     #     #  #  #        #  #
 9 #  #           #  #     #     #  #  #        #  #  9
   #  #     ####  #  #     #     #  ####        #  #
10 #  +     #  #  #  #     #     #  #           +  # 10
   #  #     #  #  #  #############  #  ####     #  #
11 #  #     + B+  #                 #  > B>     #  # 11
   #  #     #  #  ###################  #  #     #  #
12 #  #     #  #                       #  #     #  # 12
   #  #     #######++####     ####++#######     #  #
13 #  #        #    B   #     #    B   #        #  # 13
   #++####     ####++####     ####++####     ####++#
14 #     #            E2                     #     # 14
   #     ####++##########++#++##########++####     #
15 #     +                                   +     # 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: None, except after dinner and before the garrison has surrendered.  After you are attacked after dinner, the chance of a random combat is \[random combats + 1\] in 15.  The second such "combat" increments the counter, but in place of combat you will get the message "There is great confusion as the guards run to their posts."

Combat is with \[(5 \* random combats) + 5\] GUARD (#96), and \[random combats + 2\] CORPORAL (#54) who do not negotiate.  After six "combats" (five actual fights), the next encounter will be the two waves from location 5.

Resting: If you have not yet either met the commandant for dinner or defeated him in combat, resting will eventually result in you being led to dinner, even if you have attacked the guards and are outside your quarters.  After dinner, you will be disturbed by the next garrison random encounter described above.

Clearing the area: The diplomatic mission is flagged as successful if you enter and are taken to your room, then leave by any means other than surrendering.

Differences from the tabletop adventure: The map and theme are roughly the same.  The dinner conversation with the commandant is similar; you'd think it would be different with a human DM.  The high-level staff are fewer in number and less well armed in the Gold Box version.

E1 \[location 1\] - Exit to Wilderness (3,32).

When you first enter, you are introduced to the Commandant, then receive a brief tour of the outpost that ends at location 3.  You will not be permitted to wander freely, partly because the commandant does not want you to see that the outpost is lightly garrisoned and only appears strong.

After dinner and before the garrison has surrendered, nearing the exit has a 75% chance of an attack by 11 GUARD (#96) (Morale undefined, 25 XP).

E2 \[location 4\] - You may climb over the wall here.  This also exits to Wilderness (3,32).

E3 - Gate to central keep.  This is impassable unless the party is being led.

B - Barracks.  You may get attacked by guards in other versions of the game, though nothing happens in the IBM version.

```text
3 (5,0) - "The guard says 'Here are your quarters.  Do not leave this area.'
  He then leaves."  You may:
  * Walk around:
    Leaving your quarters results in a prompt encounter with guards who demand
    you return.  They will not accept a "B"ribe.  If you attack, you fight 4
    GUARD (#96) (Morale 75, 9 XP).  You are given a chance to surrender after
    that:
    * If you "S"urrender: You lose all your money and items and are placed
      outside the outpost; this does not complete the mission.
    * If you "A"ttack them: You fight two waves of 4 CORPORAL (#54) and 16
      GUARD (Morale undefined, 68 XP).  You may then either return to your
      quarters as if nothing had happened, or leave the outpost (which will
      actually complete the mission, even if you do not defeat the commandant).
  * Relax or rest:
    When it is time for dinner (14:00), you are led to location 6.
```

Once you return from dinner, you have the option of going to sleep with or without a watch.  If you do not set a watch, one THAC0 7 attack on a random character is made that does 8d4+8 damage if it hits.  A two-wave combat then ensues (both combats are Morale 70 with a watch, 80 otherwise):\
\* Wave 1: 4 AIDES (#53)\
\* Wave 2: 5 CORPORAL (#54) and 6 AIDES (#53)

5 (4,1) - If you have not had dinner with the commandant, entering this square leads to an attack in two waves:\
\* Wave 1: 1 DWARVEN FIGHTER (#48), 10 AIDES (#53), 12 CORPORAL (#54), and 25 GUARD (#96) (Morale undefined, 710 XP).  The dwarven fighter carries Gauntlets of Ogre Power, Long Sword +1, and Chain Mail +1.\
\* Wave 2: 1 COMMANDANT (#50), 1 AL-HYAM DAZID (#86), 20 AIDES (#53), and 24 CORPORAL (#54) (Morale undefined, 2879 XP).  The commandant carries: Long Sword +1, Plate Mail +2, Shield +1, Ring of Fire Resistance, 3 Potion of Extra Healing, Javelin of Lightning (which will be used given a chance); his magic-user carries Bracers AC 3, Ring of Fire Resistance, and Wand of Lightning (20 charges).  (This is strange, because Al-Hyam Dazid isn't supposed to show up until Valjevo Castle.) "After killing the commandant the rest of the outpost either surrenders or runs away."

6 (6,8) - "You arrive at the officers mess and are seated with the commandant and his advisors.  A fine meal of roast boar is served with a hearty red wine.  The commandant turns to one of the characters and says, 'So, how's everything in Phlan?'"  There are two ways you can get information out of the commandant:\
\* Discuss "M"agic, then "M"ention Pool of Radiance, which results in the commandant telling you a story (Journal Entry 46).\
\* Discuss the "C"ity of "O"ld Phlan: "As you talk about old Phlan's inhabitants the commandant says 'I know a legend about a fire being called Tirantikus.  I believe that Tirantikus and Tyranthraxus are one and the same.'" Otherwise, all you can accomplish is to give the commandant information.

Once dinner is complete, you are guided back to location 3.
