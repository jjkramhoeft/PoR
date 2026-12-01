> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.3.1 - Slums Overview

Plot background:

The Slums, just to the west of the fortified walls of New Phlan, are infested with monsters.  It mostly serves as a straightforward search-and-destroy mission to ease into the game.

Strategy:

You need to fight many combats to clear the Slums; there is no way around fighting 15 random combats.  All but one set combat are easy to win with the help of Sleep spells cast in the midst of clumps of monsters.  Be sure to collect the treasure at locations 5, 12, and 16 as well.

The ogre/troll combat in the southwest can be tackled with low-level characters, but is generally worth skipping until you've gained strength elsewhere.

#### 6.3.2 - Slums Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 20
   #################################################
 0 #12~        #        + 6   #     #        #     #  0  KEY:
   ####  #++#++#        #     #     #        #     #
 1 #     #  #11#        #     #    2#       1+     #  1  # wall
   #++####  ####  ################++##########     #     ~ illusionary wall
 2 #10#           + 5  5#     +     +        +     #  2  + door/archway
   #  #  #######++####++#     ####++#######  #     #
 3 #  #  #    9#  #     +     #           #  #     #  3  E Entrance/exit
   ####  ####++#  #     #     #           #  #######
 4 +E2      #     +     #     #           #  #   E1+  4
   #######  #++#  ##########++#++##########++#++####
 5 #  +14#  # 8#           #  #     #        #     #  5
   #  ####  ####     #######  #     #        #     #
 6 #  #     +        #     #  #     #        #     #  6
   #  ####++##########     #  #     #        #     #
 7 #13#        #     +     +  #     #        +     #  7
   #++#        #     ####  ####++###################
 8 #  +    7   +        #  #  #                    #  8
   #  #        #######  ####  #     ##########     #
 9 #  #        #     #        #     #        #     #  9
   #  ####++####     #        #     #        #     #
10 #        #  + 16  #E3      #     #       3+     # 10
   #        #  #     #++############################
11 +E2      +15#     #     #           #           # 11
   ###################  #############  #++#++#++####
12 #     #              #        #  +  +  #  #  +19# 12
   ####  #  ##########  #     #++#  ####  #  #  ####
13 #  #  #  #        #  #     #  #  +  #  #  +     # 13
   #  #++#++#++#  #++#  ####++#++#  ####  #  #     #
14 #20#        #  #           #        #  +  #     # 14
   #++#  ####++#  ##########++#######++#  #  #######
15 #     #              #     #           #        # 15
   #################################################
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Random encounters: There are a total of 15 random encounters in the Slums.

```text
  The chance of a random encounter is determined as follows:
                               Outside Rope Guild   Inside Rope Guild
                               ------------------   -----------------
  Base Probability                        1 in 14             2 in 11
  If in Search Mode                   add 4 in 14         add 2 in 11
  If gypsy at location 8 killed       add 5 in 14         add 3 in 11

  The number of base monsters in a random encounter is calculated from Party
  Strength:                       Outside Rope Guild   Inside Rope Guild
                                  ------------------   -----------------
  Normal number of monsters       [Party Str] * 2/3    [Party Str]
  If gypsy at location 8 killed   add 5                add 10

  The encounters are composed of one the following (equal probability):
                  Base Number  Leaders
    Base Monster  For Leaders  (+5 Morale if present)  Movement
    ------------  -----------  ----------------------  --------
    KOBOLD (#0)             8  3 KOBOLD LEADER (#1)           6
    GOBLIN GUARD (#2)       8  4 GOBLIN LEADER (#3)           6
    ORC (#4)               14  4 ORC LEADER (#5)              9
```

1 BUGBEAR (#63) will lead the monsters (+15 Morale) if the number of base monsters is 19 or higher.

Surprise is rolled for the party and the monsters; the monsters start at Distance 2 unless both sides are surprised.  You get the standard options of "C"ombat, "W"ait, "F"lee, "A"dvance/"P"arley:\
\* Party and monsters both not surprised:\
\* 50% chance: the monsters are "angry" (base Morale 60); "W"ait or "P"arley always result in combat.  "F"lee success depends on the movement of the slowest party member compared to the monsters.\
\* 50% chance: the monsters are "seedy-looking" (base Morale 40); "W"ait always causes the monsters to flee.\
\* Party surprised, monsters not: the monsters immediately attack (base Morale 70).\
\* Party not surprised, monsters surprised: "W"ait always causes the monsters (base Morale 30) to flee.\
\* Party and monsters both surprised: "You bump into" each other; "W"ait always causes the monsters (base Morale 50) to flee.

To determine the result of a "P"arley that did not immediately result in combat, begin with the appropriate number from this table:

```text
                ------------ Parley Style -------------
  Base Number   Haughty     Sly    Nice    Meek Abusive
  -----------   ---------------------------------------
  8 or less           9      19      19      19      29
  9...15              4      14      14       9      24
  16 or more         -1       9       9      -1      14

  Add 1d31, and also the current character's Charisma reaction modifier; then
  if the score is:
  * 65 or less: the monsters attack with a +20 bonus to Morale.
  * 65...74: the monsters attack.
  * 75...85: "The monsters respond, 'Da boss don't like youse guys.  Give us
    sumptin an maybe we'll ferget we seen yas.'"
    * "P"ay: This only works if your offer in gold numerically at least equals
      this random encounter's strength, and you then lose half your remaining
      money anyway.
    * "S"urrender: Your party loses all of its money and light items, and some
      heavier items.
    * "R"un: Success depends on the party member with the lowest movement
       compared with the monsters' movement.
    * "F"ight: Starts combat.
  * 86...95: "The leader speaks, 'The boss don't allow your kind in his
    territory.  Leave now or we'll have to run you in.'"
    * "F"ight or "S"tay: Starts combat.
    * "L"eave: Always works; party stays on current square.
    * "R"un: Always works; party moves to another location as "F"lee.
  * 96 or more: "'Let me give you a piece of advice,' their leader says.  'Stay
    away from the textile house.  The undead are going crazy up there.'  The
    monsters turn to leave."
    * "L"et them go: Always works; party stays on current square.
    * "S"top them: Starts combat.
```

Once all 15 random encounters have been defeated in combat, they will never again occur here.

Fleeing: Your party is moved to one of: (15,4); (14,6); (11,5); (11,2); (9,2).

Resting: You may safely rest either in a room where you have defeated a set encounter, or anywhere if you have cleared the block.  It is not safe if you have killed the gypsy at location 8.

If you are interrupted (if possible, the chance is 24% every 2 hours) it will be by the same monsters as for a random encounter.  This can happen even if you have killed all the actual random encounters.

Clearing the block: To clear the Slums, you are supposed to do all of:\
\* defeat all 15 random encounters\
\* defeat all 9 set encounters, at locations 1, 2, 6, 9, 10, 13, 14, 15, and 20\
\* deal with Ohlo at location 3, by either doing his quest or killing him All the above adds up to the required 25 clear points.

If you get interrupted while resting, the game script does not actually check if there is a random encounter available, so you can get one even if there are none left.  If you defeat such an encounter, you will be credited with a clear point, which lets you clear the block without defeating all the set encounters or dealing with Ohlo; this is a scripting bug.

Differences from the tabletop adventure: The tabletop adventure Slums have already more or less been cleaned out.

E1 (15,4) - Exit to Civilized Area (0,4).  If you get text saying that you hear an alarm, then the block has not yet been cleared.

E2 - Exit to Kuto's Well.

E3 \[location 17\] (6,10) - Entrance to the Old Rope Guild.  In this part of the map, the automap does does not work, and random encounters are more frequent and difficult.

1 (13,1) - "Several orcs are arguing over some papers."  Fight 1 ORC (#13) and 3 ORC (#4) (Morale 99, 77 XP).  The papers include a Clerical Scroll (Cure Light Wounds, Cure Light Wounds).

2 (10,1) - "A healthy-looking goblin is instructing a group of young warriors. He smiles and says, 'I see our opponents have arrived.'"  Fight 1 GOBLIN LEADER (#12) and 8 GOBLIN GUARD (#2) (Morale 60, 90 XP).  Among the loot is Leather Armor +1.

3 (13,10) - The magic-user Ohlo is here.  "You burst into an elegantly paneled room.  A small man sits hunched over a table by the east wall.  He sets down his pen and gazes sternly at you.  'Well?', he demands."\
\* "A"ttack, or parley with "H"aughty or "A"busive: "'You presume too much,' the man says quietly.  He gestures."  Fight 1 LEVEL 3 MU (#94), 2 ORC LEADER (#5), 8 ORC (#4), 25 HOBGOBLIN (#6) (Morale 99, Distance 1).\
\* Parley with "N"ice or "M"eek: 'I may have a use for you.  Some time ago, I ordered a special potion.  The potion is ready but I can't leave to fetch it.  Bring it here, I pay well.'  If you "A"ccept the commission, 'It waits in a booth in the old rope guild but a short distance to the southeast from where you now stand.  Speak my name, Ohlo.'

After you return with the potion from location 19:\
\* "A"sk for more money, or "R"efuse to give it to him, causes him to attack you as above.\
\* "G"ive him the potion: "The man takes the potion and gulps it greedily. As you watch, he seems to grow younger and stronger.  'Excellent,' he smacks, 'your reward.'"  The reward is 1 jewelry, 150 platinum, and 1 random magical item (558-891 XP).

There are not many places in the game where you can find random magical items, and there are some very good items you can only get as a roll for a random magical item, so if you are patient you can try rolling for something good.

5 - "You have entered a very unclean stable.  There is evidence that a large and untidy animal had lived here."  Searching this room yields a leather bag containing 2 gems, 100 gold, 20 Arrows +1, and a Short Bow +1 (233 XP).

6 (7,0) - "You interrupt some feeding kobolds."  Fight 1 KOBOLD LEADER (#11) and 15 KOBOLD (#0) (Morale 60, 289 XP).  The leader carries Bracers AC 6.

7 - If the block has not yet been cleared, you can hear skulking monsters drop hints about other places:\
\* '... the gang is operating from the catacombs by the well ...'\
\* '... the temple over the river is run by some hot-shot orc ...'\
\* '... there is a secret treasure room in the NW corner ...'

8 (3,5) - A gypsy lives here.  You can either have her tell your fortune, or attack her, which automatically kills her and gets you 3 copper, but makes random combats in the Slums more frequent and difficult.  (If you want to be a murderhobo, there are far more effective ways of being one.)  The three fortunes you can receive depend on how far in the game you have gotten:\
\* 'Blood and violence are writ boldly in your future.  Look for friends where you expect enemies and enemies where you expect allies.'\
\* 'A powerful one becomes aware of your deeds and seeks to destroy you.  A weak one sees you as a path to power.'\
\* 'The time is nigh when the paths you have trod will empty and you must seek new ways.  The riddle's answer is great evil using great good for great evil.'

9 (3,3) - "A large orc raises his head and snarls, 'How dare you break into our home?'"  Fight 1 ORC LEADER (#15), 3 ORC LEADER (#14), and 16 ORC (#4) (Morale 70, 412 XP).  The loot includes 3 Broad Swords +1, a Chain Mail +1, and a Flail +1.

10 (0,2) - "Some hobgoblins are arguing over a pile of gold.  'Thieves!' they scream when they see you."  Fight 5 HOBGOBLIN (#6) (Morale 75).  After combat, you can search to find their treasure (258 XP): 50 platinum, 500 gold, Ring of Protection +1, Short Bow +1.

11 (3,1) - "You have entered a small storage room."

12 (0,0) - If you search this secret room, "You have stumbled into a treasure room."  You find 2 jewelry, 4 gems, 50 platinum, 92 gold, 1000 electrum, 20 Arrows +1, and Short Bow +1 (1173 XP).

13 (0,7) - "Guards run to intercept you."  Fight 2 ORC LEADER (#5) and 30 ORC (#4) (Morale 60, 99 XP).

14 (1,5) - "You intrude on a gathering of monster leaders."  Fight 1 OGRE (#8), 2 GNOLL (#73), and 2 HOBGOBLIN LDR (#7) (Morale 80, Distance 1, 63 XP).

15 (3,11) - "You have alerted the guards."  Fight 11 GOBLIN LEADER (#3) and 12 GOBLIN GUARD (#2) (Morale 60, 65 XP).

16 - "This large room is apparently empty."  But if you search, you find the goblins' treasure: 2 gems, 200 platinum, Shield +1, Magic-User Scroll (Magic Missile) (383 XP).

19 (15,12) - A merchant apologizes that he has nothing.  "A"ttacking him results in combat with 8 HOBGOBLIN (#6) (Morale 99), which causes the merchant to disappear for good (though this still counts as dealing with Ohlo for clearing the block).  If you "S"peak and give the name of OHLO, he gives you a package (which is not an inventory item).

20 (0,14) - "Some monsters are tossing a sack of grain.  When the sack breaks they wail, 'Oh, no!  What can we throw now?'  One looks your way.  'I know,' he says."  Fight 4 TROLL (#31) and 2 OGRE (#8) (Morale 75, 1222-2222 XP) carrying 1 jewelry, 50 platinum, 40 gold, and 3 random magical items.

This can be won even if all you've done is clear the rest of the Slums.  Cast Bless before engaging.  The Sleep spell can knock out an ogre; knock out both ogres this way.  Let the sleeping ogres bar the way of the trolls in the back while you focus fire on the troll in front; your primary cleric should stand behind to cast cure spells as needed.  Once the front troll is down, stand on its body so it can't revive.  Then step away from the ogre on the left and slay it with an arrow.  The other ogre's sleeping body is enough to block the other three trolls from reaching you.  Pick off the trolls in the back with bows and arrows; avoid focusing fire, as you don't want an unconscious troll to rise with full hit points.  You may need to refresh the Sleep spell on the remaining ogre as you are doing this.  With 4-5 fighters and thieves firing arrows, it shouldn't take long to knock out the trolls in the back.

If your party is weak enough that the above isn't enough to win, you can return later, after one of your magic-users learns Stinking Cloud.  It may be worth delaying this fight anyway, since 3 random magical items is an opportunity that doesn't arise again for a long time, and you might want to wait until you can easily win this battle to reroll the treasure at your leisure.

If you are willing to exploit bugs, there are two alternative means of bypassing this combat:\
\* You can also get clear points by repeatedly resting and being disturbed in an unsafe area.\
\* You can run away from the combat, as the game script doesn't check to see if you ran away before crediting you with victory.  This is tricky to pull off since trolls have movement 12.
