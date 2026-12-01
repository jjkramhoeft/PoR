> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 6.8.1 - Podal Plaza Overview

Plot background:

Podal Plaza is a hotbed of monstrous humanoid activity; you must pass through it to reach Stojanow Gate and Valjevo Castle.  You may also receive a commission to learn about a magical item being auctioned here.

Strategy:

Once you receive the commission, choose "Disguise party as monsters" when entering, then go directly to the auction at location 1.  Keep a low profile ("S"ly is probably your best parley option if challenged) and you should learn enough to complete the commission.

You can also duel the buccaneer at location 2 to get his magical gear.

#### 6.8.2 - Podal Plaza Details

```text
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15      ECL Script 18
   #############++###################++#############
 0 #        +  #E4#     #     #  #  #E4#     +     #  0  KEY:
   #     #######  #     #     #++#  #  #     #++####
 1 #     #     #  #     #     #  #  #  #     #     #  1  # wall
   ####++#     #  #     #++####  #++#  #++####     #     + Door/archway
 2 #     #     +  +     #                    +     #  2  X locked door
   #     #######  ####++#                    #######
 3 #     +                P  P  P  P  P  P      +  #  3  E Entrance/exit
   #######                       #++#           ####     P Plaza open area
 4 +E3        P  P  P  P  P  P  P#  # P  P       E1+  4    (random encounters)
   #######     #++#              #++#     #++#######
 5 #     # P  P#  # P  P  P  P  P  P  P  P#        #  5
   #     #     #++#        ####           #     ####
 6 #     + P  P  P  P  P  1+  # P  P  P  P+     #  #  6
   #     #                 #  #           #######  #
 7 #     # P  P  P  P  P  1#  # P  P  P  P      +  #  7
   #++####++#######        #++#     ####     #######
 8 #  #     #    2+    P  1#  # P  P#### P  5+ 6   #  8
   #++####  #     #        ####     ####     #     #
 9 #     #  #     # P  P  P  P  P  P  P  P  P#     #  9
   #     ####     #                          #######
10 #     #  #     # P  P  P  P  P  P  P  P  P   +  # 10
   ####++#  #######              ####           ####
11 +E3                 P  P  P  P#  + P  P  P    E1+ 11
   ####++####++#     ####++#     ####        #++####
12 #     #     #     #     #    P  P  P  P   #     # 12
   #############  ####     #++#        ####  #######
13 #     XE5      +  #     #  #        #  #  +     # 13
   #     #++#++#  #######++#  ####++#  #  #++#     #
14 #     #  #  #  +     +  #  #     #  +  #  #     # 14
   #     ####  #  #     #  #  #     #  #  #  #     #
15 #    4   XE5#E2#     #  +  #     #E2#  #  #     # 15
   #############++###################++#############
     0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
```

Commission: If you have received the Phlan clerk's commission (#4) to investigate the auction here, you choose one of three options upon entering:\
\* "Stride boldly forward"\
\* "Disguise party as monsters"\
\* "Sneak, remaining unseen" This choice determines your ability to remain undercover long enough to complete the mission.

Random encounters: These are only checked for in open areas, marked P on the map.  Surprise never happens; you will always have the opportunity to parley.

Monsters are chosen with the following algorithm; they start at Distance 0 if you are on mission, 2 otherwise.

```text
  Base number of base monsters is calculated by:
    1. Divide Party Strength by the indicated divisor; call the result X.
    2. Set X to a random number between X and 2X, inclusive.
    3. If you are on mission, and you chose to "stride boldly forward" or lost
       stealth, multiply X by 2.
    4. X must be between 2 and 50, inclusive.
  Par Mod is the parley modifier of this group (not used while on mission).
  Lead Thr. is the minimum number of monsters needed for leaders to appear.
  Move is movement, for determining success of "F"lee; this is compared to the
    movement of your slowest party member.

              Base                   Base  Par  Lead  Leaders (+10
    Chance  Number  Base Monster   Morale  Mod  Thr.  Morale if present)  Move
    ------  ------  ------------   ------  ---  ----  ------------------  ----
    2 in 9  PS / 3  GOBLIN GUARD (#2)  30   30    40  5 GOBLIN LEADER (#3)   6
    2 in 9  PS / 3  GOBLIN GUARD (#2)  35   20    40  5 GOBLIN LEADER (#3)   6
    2 in 9  PS / 3  ORC (#4)           40   20    30  4 ORC LEADER (#5)      9
    1 in 9  PS / 3  ORC (#4)           45   10    30  4 ORC LEADER (#5)      9
    1 in 9  PS / 6  HOBGOBLIN (#6)     45    0    20  3 HOBGOBLIN LDR (#7)   9
    1 in 9  PS /12  OGRE (#8)          50    0   N/A  N/A                    9

  If you have received the Phlan clerk's commission to investigate the auction:
    There is a 3 in 26 chance the monsters are just gossiping; the gossip
    cycles through the following:
    1. 'Do you think he'll really show up -- the Boss I mean?'
    2. 'More ogres on the street, since the giants took over the castle.'
    3. 'He melted into a puddle of lard when he touched the thing!'
    4. 'The Boss will be the guy bidding up the price.'
    5. 'The plaza's Bane temple is recruiting for Mace again.  Grishnak won't
       be happy.'
```

The chance of a confrontation is 4 in 26, or 9 in 26 in Search mode.\
\* If you chose to 'stride boldly forward', any attempt to "P"arley will result in combat.\
\* If you are disguised, there is a (6 + 5 per non-human in party) in 101 chance that the monsters will demand, 'Who are you?':\
\* "H"aughty or "A"busive: if Party Strength is at least 1d51, you avoid combat: "They grumble and move on."  Otherwise, the monsters attack.\
\* "S"ly: if the current character's Charisma reaction modifier is greater than or equal to 1d31, you avoid combat: 'Oh, you're here for the Boss.'  Otherwise, the monsters attack.\
\* "N"ice or "M"eek: immediately start combat (you just gave away your heroic character!)\
\* If you are sneaking:\
\* 1 in 6: you get the same demand as above.\
\* 2 in 6: "You stop, and they move on."\
\* 3 in 6: "Your party slips past them."

If you have not received the commission, or if you have already completed it: The chance of a random encounter is 1 in 26, or 8 in 26 if you are in Search mode.  To determine the result of a "P"arley, add together the following:\
1. 9 for "H"aughty; 19 for "S"ly, "N"ice, or "M"eek; 29 for "A"busive\
2. 1d51\
3. Twice the current character's Charisma reaction modifier\
4. The monster group's parley modifier

If the resulting score is:\
\* Less than 90: 'We're going to have to teach you a lesson!'  The monsters attack.\
\* 90...111: "'Move it, troll-bait!' they snarl and move off."\
\* 112 or more: "'We'll let you off this time.'  The monsters scuttle away." Any option will always work to avoid combat if the current character's Charisma is at least 16.

Fleeing: Your party is moved to one of: (4,0); (5,1); (6,2); (7,3); (9,4); (10,5); (11,6); (12,7).

Resting: You may safely rest in the hidden temple of Ilmater, or if you have cleared the block.  Otherwise, rest is interrupted quickly, with a 16% chance every 10 minutes.

Clearing the block: You can clear the block once you have defeated 10 random encounters while not on mission.  If you have received the commission but have not completed it, this counter will be reset to 0 every time you enter the map.  You cannot ever clear the block if you received the commission, then either chose to "stride boldly forward" or lost stealth.

Differences from the tabletop adventure: In "Podol" Plaza, disguising yourself is less reliable, though you can actually win the auction and claim the wand (though doing so costs more than its market value).

E1 - Exit to Kuto's Well.

E2 - Exit to Cadorna Textile House.

```text
E3 - Exit to Wilderness (24,28).
```

E4 - Exit to Stojanow Gate.

E5 - Entrance to hidden temple of Ilmater.  The door is hard-to-open: bashing the lock can work but not reliably; a thief can never succeed; the Knock spell will always work.

1 - If you have received the Phlan clerk's commission to investigate the auction here, and you neither chose to "stride boldly forward" nor lost stealth, entering one of these squares triggers the start of the auction. "The auctioneer cries 'Creatures of all ages, welcome to this auction for an item both magical and powerful!'  The auctioneer has either a wand or staff."

If you chose to "stride boldly forward" or lost stealth before starting the auction, you cannot ever either complete the mission, or clear the block if you have not already done so.

If you chose to disguise the party as monsters, your chance of evading detection when checked is 5 in 6.  If you are sneaking, you are always detected when checked.  If you are detected, you are confronted by the most recent monster group you had met, as if you were striding boldly forward.

When the auction begins, you may:\
\* Stand and listen: No risk; the auction proceeds.\
\* Move in closer: You must roll to avoid detection, though if you succeed "You now see the wand isn't a major artifact, it's only a Wand of Fear!" If you do not get caught, the auction proceeds.\
\* Listen to comments: No risk; you hear one of two rumors:\
\* 'It's a Wand of Illumination.  Who cares, I see in the dark anyway!'\
\* 'It's a Staff of Command.  I could have my own army!' and the auction proceeds.\
\* Leave: You must roll to avoid detection, and you do not see the rest of the auction.

If the auction proceeds, the high bidder of 5000 gold is a magic-user named Garwin, accompanied by an ogre named Buldwar.  You may:\
\* Make a bid: You do not actually need the 5000 gold for this.  You must roll to avoid detection.  If you succeed, "The man then speaks a word and the auctioneer's block is enveloped in darkness.  There is mass confusion. Suddenly, the ogre sprints from the darkness."  You may then:\
\* Follow the ogre: You seize and search Buldwar, but he doesn't have the wand.  You must then roll to evade detection.\
\* Move quietly away: You must roll to avoid detection, and you do not see the rest of the auction.\
\* Look for the man in plain clothes: No risk; you will be unable to find Garwin, though.\
\* Wait for winner: No risk.  "'Going ... going ... gone!' the auctioneer cries.  A man and ogre exchange the wand and a large bag, then disappear into the crowd."\
\* Leave: You must roll to avoid detection, and you do not see the rest of the auction.

You cannot win the auction yourself; the wand is not significant, anyway. (In the tabletop version, no one even knows its command word.)  Any result of the above will complete the mission, even if you don't see the end of the auction as requested by the council.

2 (4,8) - The Pitt, a monster tavern.  This game predates Fallout 3 by more than twenty years, so you won't find the Lone Wanderer here.

The first time you enter, "You opened the door into a drunk buccaneer.  He glares at you, 'One of you shall pay for this insult.  Who will it be?'"  You may:\
\* "C"hallenge him and fight 1 4TH LVL FIGHTER (#41) (Morale undefined), one- on-one, without other repercussions; you even get to keep his Long Sword +1 and Chain Mail +1.  The easy way to beat him is by casting Sleep, which works more often than not.\
\* "A"ttack him outright, which results in a full combat with 1 4TH LVL FIGHTER (#41), 4 HOBGOBLIN (#6), 12 GOBLIN GUARD (#2), and 8 ORC (#4) (Morale 30, 234 XP).\
\* "F"lee, which will work but causes the loss of any stealth in this visit.\
\* "B"ribe him with 10% of your money and light items.

Once the buccaneer encounter is resolved, you can hang out in the bar:\
\* Mix with monsters: if you are not disguised, this causes the bar's patrons to attack, as above.  If you are disguised, "Monsters insult your abilities and parentage."  You may respond:\
\* Attack or Insult back results in a tavern brawl where some monsters are your side.  Monsters are 25 GOBLIN GUARD (#2), 20 HOBGOBLIN (#6), and 5 OGRE (#8) (Morale 50); up to 21 of the non-ogres will be allied.\
\* Try to leave: causes the bar's patrons to attack, as above (including that buccaneer).\
\* Joining in heavy drinking: same result as "Drink heavily" below.\
\* Drink heavily: the party wakes up drunk in the alley behind the bar with all its money and 50% of its light items missing, and causes the loss of any stealth in this visit.\
\* Attack: results in the same combat as attacking the buccaneer (including the buccaneer).

Any combat with the bar's patrons aside from the buccaneer results in the bar's abandonment, unlike the taverns in New Phlan.  (Monsters evidently have the sense to avoid places where deadly tavern brawls have happened!)

4 (1,15) - "This is a hidden temple of Ilmater.  You feel safe here."  The priestess of Ilmater can heal you; her services are the same as those in New Phlan, detailed in the Temple Spells section.

5 (13,8) - "This is a small shrine.  Symbols of Bane have replaced those of Ilmater."

```text
6 (14,8) - You meet an orc priest of Bane here:
  * "A"ttack: fight 1 ORC LEADER (#5) (Morale 90, Distance 1).
  * "G"reet: as "A"ttack, if you are on mission and you did not "disguise party
    as monsters".  Otherwise, the orc asks:
    * If you have not cleared the main Temple of Bane, 'We are recruiting
      creatures for our temple to the northeast.  Are you interested?'
    * If you have, 'We are hiring creatures to recover our temple.  Are you
      interested?'
```

Regardless of whether you say yes or no, you will be asked to return in two hours.  If you do return, "Many creatures have gathered.  The robed orc stands and calls out, 'First, to show your loyalties, kill the unbelievers.'  He points at your group."  Fight 8 ORC (#4), 3 OGRE (#8), 1 ORC LEADER (#5) (Morale 50, Distance 1).

At the end of either combat, you can pick up 6 Leather Holy Symbols (of Bane) which are of slight use on the mission to clear the larger temple of Bane.
