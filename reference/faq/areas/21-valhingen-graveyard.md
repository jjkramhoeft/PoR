> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.21.1 - Valhingen Graveyard Overview

Plot background:

The graveyard has been overflowing with undead ever since the Flight of the Wyrms.  The undead trouble the Boss, since he does not trust his clerics to handle them (he fears they will control the undead and gain power against him), and his regular mundane troops fare very poorly against higher-level undead. The undead have started to cross the river into the main areas of Phlan (in the tabletop version, something you may be forced to directly deal with), so the council of New Phlan is also troubled, and tasks you with ending this threat -- it has already sent adventuring parties into the graveyard to no avail.

Strategy:

Battling the undead here is not easy once you get past the skeletons and zombies.  This mission should be delayed for as long as possible, even though that increases the scale of combats.

You should have as many of the following as you can before coming here:\
\* As many characters as possible should either know Fireball, or be level 6 clerics.\
\* Everyone should have a magical weapon, as higher-level undead are not damaged by mundane or sometimes even silver weaponry.  (The special two- handed swords are actually an inferior choice; you want shields to avoid as many undead melee attacks as possible.)\
\* You will receive four scrolls each with two casts of Restoration when you accept the mission to clear the graveyard.  You will get four more if you complete the mission to rescue the heir of Bivant, and even more as you systematically explore the graveyard.\
\* Your front three fighters should have ideally recently gained a level (in any class); even if you cast Restoration after a level drain, that will still wipe out any progress you had made towards the next level.

It also helps to cast buffs like Protection from Evil, Prayer, Enlarge, and (if you have the bug fix applied) Mirror Image before triggering a fixed combat with more powerful undead.

You can take short trips into the graveyard and rest outside of it.  Random encounters can be very large, but there aren't very many of them, and they will probably stay gone if you stick to this quest.  (To avoid a script-breaking bug, do not leave the Graveyard after starting to fight wights until you defeat the spectre at location 22.)

First, clear the Skeleton Zone: defeat all randomly encountered skeletons, the large skeleton guarding treasure at location 5, and the spectre generating skeletons at location 15.

Second, clear the Zombie Zone: defeat all randomly encountered zombies, the juju zombie guarding treasure at location 8, and the spectre generating zombies at location 18.

Third, clear the Wight Zone: prepare longer-lasting buffs before entering.  If you equip Rings of Fire Resistance and cast Resist Fire, you can include party members in the radius of a Fireball just to get rid of wights quickly.  Wights accompanied by a mummy are especially dangerous, and even accompanying zombies are a problem, as clerics turn those first.  Defeat the army of wights at location 20, the spectre generating wights at location 22, and the wraith guarding treasure at location 12.

The last zone has no random encounters.  Defeat the spectres at location 23, then get the treasure at location 24.  Visit the coffin at location 25 and sanctify it.  Then backtrack to location 26 to talk to the magic-user, but do not let him join the party.  Pass through the secret door at location 29, cast another set of buffs, and tackle the vampire at location 28.  Return to the coffin at location 25 to finish off the vampire for good.

#### 6.21.2 - Valhingen Graveyard Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 10
   #################################################
 0 # S  S  S  S  S  S#  #                 '  #28   #  0  KEY:
   #                 #  #                 #  ####XX#
 1 # S  S  S  S  S  S#  #      23         #      29#  1  # wall
   #                 #++#######++#        ####''####     ' rubbled wall
 2 # S  S  S  S  S  S     S#24#  #                 #  2  + door/archway
   #                       #++#++#     #++#     ####     \ stair (behaves as
 3 # S  S  S  S  S  S  S  S#  #  #     #  #     #  #  3    a door)
   #                       #  #  #  ####  #######++#     X conditional passage
 4 + E                 3  S#  \  #  #   25   # W   #  4
   #                       #######  ####  ####     #     E Entrance/exit
 5 # S  S  S  S  S  S  S  S# W 20  W  W#  # W  W  W#  5  S Skeleton Zone
   #              ##########''#++####  #  #        #     Z Zombie Zone
 6 # S  S  S  S   + 4   + 5# W#21#  # W#  # W  W 10#  6  W Wight Zone
   #              #######  #  #\\#  #######  ####++#
 7 # S  S  S  S  S  S   #  # W#22   # W  W  W#     #  7
   #                    #  #  #######        #  ####
 8 # S  S  S  S  S  S   #  # W#       W  W   #  +12#  8
   #              ##########  #              #######
 9 # S  S  S  S  S#16  Z  Z 26# Z  Z  Z  Z  Z  Z  Z#  9
   #        #######++#        ####                 #
10 # S  S  S#  \18#  # Z  Z  Z#  # Z  Z  Z  Z  Z  Z# 10
   #        #  #  #  #        #  ####              #
11 # S  S  S#  #  #  # Z  Z  Z#19   +    Z  Z  Z  Z# 11
   #        #++####++#        #  ####              #
12 # S 13  S#     \  # Z  Z  Z#  # Z  Z  Z  Z  Z  Z# 12
   ####++#  ##########        ####                 #
13 #   14# Z  Z  Z  Z  Z  Z  Z  Z  Z  Z  Z  Z  Z  Z# 13
   #     #                 #######                 #
14 #     # Z  Z  Z     Z  Z#     # Z  Z  Z  Z  Z  Z# 14
   #\\####     ####++#     #     #                 #
15 #15   # Z  Z#     # Z  Z#    8\ 7  Z  Z  Z  Z  Z# 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Undead scaling: The maximum number of many undead here scale to Party Strength. This is mostly calculated when you enter the graveyard, so you can game the calculation by removing all equipment before entering, and putting it back on just inside.

Anything not listed contributes nothing to kill scores, which have a floor of zero.

- Skeletons: For Skeleton Zone random encounters, location 3, and location 5, Skeleton Count is equal to Party Strength divided by 2, minus any Skeleton Kill Score from your last visit.  Skeleton Kill Score is tracked and capped at 254:\
  \* 1 for each randomly encountered skeleton in the Skeleton Zone\
  \* 5 for the spectre at location 15 (can reappear)\
  \* 5 for the vampire at location 28 (once only)

- Zombies: For Zombie Zone random encounters and location 8, Zombie Count is equal to Party Strength divided by 4, minus any Zombie Kill Score from your last visit.  Zombie Kill Score is tracked and capped at 254:\
  \* 1 for each randomly encountered zombie in the Zombie Zone\
  \* 5 for the spectre at location 18 (can reappear)\
  \* 5 for the vampire at location 28 (once only)

- Wights: For Wight Zone random encounters and location 20, Wight Count is equal to Party Strength divided by 8, minus any Wight Kill Score from your last visit.  Wight Kill Score is tracked and capped at 254:\
  \* 1 for each randomly encountered wight in the Wight Zone\
  \* 1 for each wight at location 20 (once only)\
  \* 5 for the spectre at location 22 (can reappear)\
  \* 5 for the vampire at location 28 (once only)

- Spectres: Spectres do not appear randomly.  Spectre Kill Score is tracked:\
  \* 1 for each spectre at locations 15, 18, 22, or 23 (all can reappear)\
  \* 5 for the vampire at location 28 (once only)

Regenerating encounters: Many fixed encounters may happen again if you leave and return.  Fixed encounters that may only happen once ever are marked with an asterisk.

Random encounters: If the area has not been cleared, you will encounter the appropriate monsters in the zones labeled on the map.

- Skeleton Zone \[location 2\]: Random encounter chance is 20%, against \[Skeleton Count\] SKELETON (#34).

- Zombie Zone \[location 6\]: Random encounter chance is 20%, or 40% in Search mode, against \[Zombie Count\] ZOMBIE (#35).

- Wight Zone \[location 9\]: Random encounter chance is 20%, or 40% in Search mode, against:\
  \* \[Wight Count\] WIGHT (#20), maximum of 4 per combat\
  \* \[4 \* Number of Wights\] ZOMBIE (#35)\
  \* Random third monster:\
  \* 40% chance of 2 JUJU ZOMBIE (#29)\
  \* 40% chance of 2 GHOUL (#72)\
  \* 20% chance of 1 MUMMY (#114)

They will attack immediately if they surprise you; otherwise:\
\* "F"lee: The monsters flee first if "You have managed to sneak up on" the undead.  Otherwise, the success rate is determined by comparing your slowest party member to 6 for zombies, or 12 for other undead.\
\* "P"arley: This will cause you to lose surprise if you surprised the undead, and start combat if you did not.

Fleeing: Your party is moved to one of: (1,6); (1,9); (7,4); (14,6); (14,9).

Resting: It is safe to rest if the graveyard has been cleared.  Otherwise, every 5 minutes there is a 4% chance you are disturbed by \[Party Strength divided by 1d3\] GHOUL (#72).

Clearing the area: The area is considered cleared once you have defeated the vampire for good at location 25.  Doing this requires first defeating the vampire at location 28, which in turn requires defeating the spectres at locations 22 and 23.  Defeating the spectres at locations 15 and 18 is not required.

Differences from the tabletop adventure: The overall theme is similar, but the maps are very different; the Gold Box version replaces a lot of the treasure with a bunch of extra scrolls of Restoration spells; undead growth scales to Party Strength in the Gold Box version but is exponential (!) with the passage of time in the tabletop version.

All monsters here have Morale 101.

```text
E [location 1] (0,4) - Exit to Wilderness (26,26).
```

3 (6,4) - "Claws rise from the soil and attempt to drag you down."  You are attacked as if forced into a random combat in the Skeleton Zone.

4\* (5,6) - This mausoleum is guarded by 15 SKELETON (#34) (47 XP).

5\* (7,6) - The inner mausoleum is guarded by 1 GIANT SKELETON (#22) and \[Skeleton Count, but only if at least 17\] SKELETON (#34)

Once defeated, if you search, you find a marble chest containing 12 jewelry, 10 gems, 69 gold, 28 silver, and 4 Clerical Scrolls (Restoration, Restoration) (5095 XP).

7\* (10,15) - 25 ZOMBIE (#35) (166 XP) guard the outside of this mausoleum.

8\* (9,15) - "A zombie with gray, leathery-hard skin gazes at you with hate- filled eyes."  Fight 1 JUJU ZOMBIE (#29), accompanied by 15 ZOMBIE (#35) if Zombie Count is at least 16.

After combat, you find a treasure containing 110 gold, 290 silver, Wand of Lightning Bolt (3 charges), Potion of Healing, and 2 Clerical Scrolls (Restoration, Restoration) (1020 XP)

10\* (15,6) - "You stand before a huge tower.  The single entrance is locked and strongly built.  Warning voices cry from within.  'We are the spirits of those who fought the dragons.  Leave us or die.'"

If you do not, you are forced into a combat as a Wight Zone random combat with 4 wights, without any checks for Wight Kill Score.

12\* (15,8) - "In the chamber is a single crypt.  Floating above the crypt is a wraith.  'I am the protector of the paladin.  I guard his remains for all eternity.  Leave or suffer.'"

If you stay, fight 1 WRAITH (#21) (119 XP).  You may then loot the paladin's remains for treasure: Hammer +3, Sling of Seeking +2, Potion of Extra Healing, Clerical Scroll (Restoration, Restoration), and Magic-User Scroll (Slow, Hold Person, Invisibility 10' Radius) (600 XP).

(This treasure and the treasure from location 24 probably were meant to be swapped.  Location 24 actually has items a paladin would be expected to have; the knight there grants treasure useful for each of the four major classes in the tabletop version, which is what you get here.)

13\* (1,12) - 30 SKELETON (#34) (95 XP) guard the outside of this tower.

14 (1,13) - "Noxious fumes tear at your throat as you crunch through piles of dried bones."  Every party member must either successfully save vs. poison, or take 10 damage.

15 (0,15) - 1 SPECTRE (#17) is responsible for raising skeletons; defeating it yields 2234 XP and its treasure of 3 jewelry, 555 platinum, and 2000 gold.

The spectre and its treasure reappear every time you enter the graveyard if Skeleton Count is not zero.

16\* (5,9) - 15 ZOMBIE (#35) (100 XP) guard the outside of this tower.

18 (4,10) - 1 SPECTRE (#17) is responsible for raising zombies; defeating it yields 1516 XP and its treasure of 13 gems, 542 platinum, and 1111 gold.

The spectre and its treasure reappear every time you enter the graveyard if Zombie Count is not zero.

19 (9,11) - This mausoleum is guarded by up to \[Party Strength divided by 16, minimum 1\] MUMMY (#114).

There is no treasure here, and this is a difficult combat, so this combat should be avoided, but if you insist ... It helps to cast Protection from Evil, Prayer, and Shield spells before this combat to prevent too many characters getting paralyzed by the mummy fear aura.  You should also have Cure Disease prepared to get rid of disease immediately after combat. Fireball does reliable damage, and Lightning Bolt sometimes does incredible damage (which is strange).

20\* (9,5) - "The air around the tower is charged with static electricity and ball lightning."  Fight \[Wight Count\] WIGHT (#20).  A late-game party may find 15+ wights here; be prepared.

If the wights have already been defeated, "Written on the door (in the common tongue) is: 'Do not open this door.  A great evil has been laid to rest here.'"  If you search, "There are large silver holy symbols up and down the crack in the doorway."

21 (9,6) - "The lower chamber is filled with glass and fur objects of all types."  Every party member must successfully save vs. rod/staff/wand or take 4 damage.

22 (9,7) - 1 SPECTRE (#17) is responsible for raising wights; defeating it yields 2234 XP and its treasure of 3 jewelry, 555 platinum, and 2000 gold.

The spectre and its treasure reappear every time you enter the graveyard if Wight Count is not zero.

This encounter is supposed to always trigger if it has never occurred before, but the script has a bug where it may fail if you leave the Graveyard after starting fighting wights, but before this encounter.

23 (9,1) - 2 SPECTRE (#17) (676 XP) guard the outside of this crypt.

24\* (8,2) - "A voice speaks, 'Come, my brave adventurers.  You must take my gifts to better fight the evil that has come to the city.'  From the magically-lit tomb of a brave knight, a body rises from its resting place to lay weapons before the party."  You find Plate Mail +2, Long Sword +2 (alignment lawful good; anyone not lawful good who tries to equip this sword takes 15 damage), Ring of Fire Resistance, Shield +1, 4 Clerical Scroll (Restoration, Restoration) (800 XP).

25\* (12,4) - If you come here before you defeat the vampire at location 28: You find a coffin surrounded with broken crosses (despite the cross being Christian and not a symbol of any god of the Forgotten Realms) and spilled vials of holy water, and a scroll.  If you read the scroll, it is Journal Entry 43.  You may then either sanctify or overturn the coffin.  The latter does nothing.

If you come here after you defeat the vampire at location 28, the vampire has returned to its coffin, and you must fight it:\
\* If you either sanctified the coffin, or you have not left the graveyard after defeating the vampire once: fight 1 VAMPIRE (#105) (663 XP).  It is alone this time, and only has 1/3 of its starting hit points.\
\* If you failed to sanctify the coffin \*and\* left the graveyard after defeating the vampire once, the vampire was able to recover its strength: fight 1 VAMPIRE (#23) and 15 WOLF (#106) (941 XP). If someone is carrying the Efreeti Bottle found in the Kobold Caves, but the efreet has not yet emerged from it, it now comes out to fight on your side: 1 EFREETI (#70).

Defeating the vampire a second time defeats it for good.  This will clear the area, and will also empty out the entire graveyard of anything remaining, whether undead or treasure.

26\* (8,9) - If you have ever defeated the spectres at locations 22 and 23, but have not yet defeated the vampire, you are approached by a LEVEL 6 MU (#24): 'Hail, noble adventurers.  I would ask you to help me end this foul undead curse.'\
\* "L"et him join: 'The undead are controlled by a vampire who lurks in the northeast corner of the graveyard.'  However, he will immediately betray the party in the very next combat, as he is actually an agent of Tyranthraxus.  You can then make him friendly by casting Charm Person on him, although you will run into the problem that he does not truly know any spells.\
\* "S"end him away: He immediately attacks you (181 XP). He carries a Ring of Protection +2.

28\* (14,0) - The vampire who is behind all the undead in the graveyard is hidden here, and attacks immediately: 1 VAMPIRE (#23), 3 WOLF (#106) (763 XP).  If the magic-user from location 26 is with you, he will join the vampire against you.

If someone is carrying the Efreeti Bottle found in the Kobold Caves, the efreet emerges to fight on your side: 1 EFREETI (#70).  This does not consume the bottle, though the efreeti can only appear once.  The efreet isn't particularly helpful, because the battlefield is too congested for it to contribute much.

The vampire cannot gaze at any character who has either a mirror or a Wooden Holy Symbol of Tyr equipped; if you don't have these for everyone, cast buffs to improve saving throws and have Charm Person or Dispel Magic prepared to counter the charm.

Buffs like Mirror Image, Protection from Evil, and Prayer also help to protect yourself.

Should you defeat the vampire, it will assume gaseous form and flee to location 25.  If you search afterwards, you will find its treasure: 12 gems, 9000 gold, Wand of Magic Missiles (33 charges), 3 Potion of Healing, Shield +1, and 5 Clerical Scrolls (Restoration, Restoration) (3133 XP).

29 (15,1) - If the magic-user from location 26 is with you, "The mystic man speaks, 'The vampire is behind the northern wall.'"  You may walk through the northern wall here if you have ever defeated the spectres at locations 22 and 23.
