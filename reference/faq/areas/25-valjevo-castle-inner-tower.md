> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.25.1 - Valjevo Castle Inner Tower Overview

Plot background:

Tyranthraxus makes his lair here in the inner tower of Valjevo Castle.  Defeat him and Phlan will be free!

Strategy:

You can defeat Genheeris at location 7 for his wand, but you can also just go straight to the final confrontation at location 8.

#### 6.25.2 - Valjevo Castle Inner Tower Details

```text
Lower Level                Upper Level                  ECL Script 7

                             1  2  3  4  5  6  7  8
#########################  #########################    KEY: # wall
#           #           #  #        #   E3   #     #  4      ~ illusionary wall
#           ####        #  #        #  #\\#  #     #         + door/archway
#           #\\#        #  #    7   #  ####  #    4#  5      \ stairs
#           #\\#        #  ####++####  ####  ####++#         ~ Pool of Radiance
+E1         #E2#        #  #    6+   10####        #  6
#~~~~~#######~~####     #  #     #\\#############++#         E Entrance/exit
#     \\\\\\\  \\\\ 5   #  #     #\\##########     #  7
#########################  #######\\##########     #
                           #       8   #######     #  8
                           #           #######++####
                           #           ####        #  9
                           #  ~~~~     ####        #
                           #  ~~~~     ####        # 10
                           ################        #
                           ################        # 11
                           #########################
                             1  2  3  4  5  6  7  8
```

Random encounters: None.

Resting: It is always safe to rest anywhere.

Differences from the tabletop adventure: Tyranthraxus only has 2 level 8 fighters defending him in the tabletop version, instead of the 12 here.  The possessed bronze dragon's name is Srossar; in the tabletop version, he only has 20% magic resistance, but has the standard repulsion breath and spellcasting abilities of an ancient bronze dragon, neither of which is present here.

E1 - Exit to Valjevo Castle Hedge Maze.

E2 \[location 2\] - Stairs up to Upper Level.

E3 \[location 3\] - Stairs down to Lower Level.

4 (8,5) - "You are in an empty room.  The only feature is a trap door in the center."  If you open it, and you have not killed the medusa at location 5, your character must save vs. petrification or be turned to stone.  You may then jump through the trap door to location 5; if you do, all characters take 3d6 damage.

5 - Lair of a medusa; Tyranthraxus keeps the medusa here to trouble intruders who didn't find the secret door in the previous room.  You can "F"lee the medusa; "P"arley has the same result as "C"ombat: 1 MEDUSA (#49) (Morale 100, 150 XP).  You can safely fight the medusa if everyone equips a mirror.  You can also just skip it since it's worth little XP and has no treasure.

6 (2,6) - A messenger that works for Genheeris and Tyranthraxus is here; he is 1 1ST LVL THIEF (#45) (Morale 100, 2 XP).\
\* If you stole anything from the altar of Bane at Valjevo Castle 11: "The thief shouts 'Blasphemers!' and attacks."\
\* If you "P"arley with an "A"busive attitude: causes the messenger to attack. (I don't think messengers are usually this suicidal.)\
\* If you "P"arley with any other attitude: "'Hey look, could you keep quiet? I just got back from the north and I'm tired.  Okay?'  A moment later a voice from calls from the other doorway, 'Messenger!'  The man gets up with a sigh and goes into the office.  A minute later he comes out putting papers into a pouch and goes out the door."

```text
7 (2,5) - "You enter a room furnished as the apartment of a wealthy if
  eccentric merchant."  Genheeris looks up from a desk:
  * If you killed the messenger at location 6:
    "A sudden look of fear comes over his face.  'If you've come from
    Tyranthraxus I can offer a better deal.  If you kill him instead of me I
    will make you all generals!'"  His deal includes joining as an NPC if you
    have room: GENHEERIS (#88) (Morale 100).  Genheeris is not actually able to
    memorize spells once his currently memorized spells are expended (the game
    engine doesn't properly support his being level 7).  If you refuse this
    offer, he attacks you; you are awarded 756 XP and his Wand of Lightning (56
    charges) if you win.
  * If you did not kill the messenger:
    * "C"ombat, or "P"arleying with a "H"aughty, "S"ly, or "A"busive attitude,
      frightens Genheeris, which behaves the same as killing the messenger.
    * "P"arleying with a "N"ice or "M"eek attitude: 'Tell Al-Hyam Dhazid to
      execute Phase 2 of Plan A.  Dismissed.'  If you ignore this order and
      "S"tay, this will also frighten Genheeris.
```

8 (3,8) - "You are in the audience hall of Tyranthraxus, conqueror of Phlan. The ceiling has been torn away leaving the entire section of the tower open to the sky.  In the center of the room is a glowing pool.  An ancient bronze dragon, surrounded by a fiery aura, rises from where it was coiled nearby. Two guards move to bar your path.  The dragon looks at you with malevolence. 'Guards, kill these pests.'"

If you do anything other than "F"lee, you fight 12 8TH LVL FIGHTER (#85) (Morale 100, 8390 XP); each fighter carries a Two-Handed Sword +2, Plate Mail +2, and a Ring of Protection +3.  (Where did those extra ten fighters come from?)

If you defeat his guards, "The dragon looks at you with interest.  'You are indeed mighty warriors.  Even so, there is no hope of your success.  But you interest me.  If you join me I will make you the commanders of the armies that will sweep the Moonsea.  I can not be defeated, you know.  Will you join me?'"

Everyone in the party then makes a decision.  NPCs make their own decisions:\
\* all good and neutral NPCs always choose to fight Tyranthraxus;\
\* Genheeris has specific logic to choose to fight Tyranthraxus;\
\* all other evil NPCs always choose to join Tyranthraxus. If everyone joins Tyranthraxus, the game ends; otherwise, he attacks: fight 1 TYRANITHRAXUS \[sic\] (#66) (Morale 100, 611 XP).

If you win, Tyranthraxus's spirit departs from the bronze dragon's body, and the spirit threatens to possess one of the characters -- but Bane pulls Tyranthraxus into the pool before he can do so.  (The graphics differ depending on how many people you have in your party: 1, 2, 3, or 4+.)  The party then returns to New Phlan victoriously.

To win this series of battles more easily, use the Dust of Disappearance from the Temple of Bane.  It's not like there is anything better to save it for (no items survive transfer to Curse of the Azure Bonds).  It makes both battles much easier; you can move away from the fighters and they won't do anything if there is no character adjacent, and Tyranthraxus likewise cannot use his deadly electrical breath attack.  Other buffs long-lasting enough to cast before the first fight are Enlarge and Resist Fire.

You can continue combat after defeating the fighters, to heal and cast buffs. If you didn't use the Dust of Disappearance, cast all the Mirror Image and Blink spells you have then.  One useful buff here is Protection from Good, because Tyranthraxus is actually lawful good (that's the alignment of the body he is possessing).

Casting Animate Dead once you have slain several of the fighters in the first wave may give you several additional allies.

Tyranthraxus is vulnerable to any wand (especially the Wand of Paralyzation), which his magic resistance does not fully protect against.  (Tyranthraxus still may get a saving throw.)

(You can return here to defeat Tyranthraxus repeatedly.  This is a bug in the script, which writes the "Tyranthraxus defeated" flag to the wrong location.)

10 (4,6) - If Genheeris is in the party, he leaves the party here without notice.
