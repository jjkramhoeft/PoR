> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

## 0 - Ten Most Frequently Asked Questions

These are quick questions with quick answers; more detail is elsewhere in this FAQ.

1. Why should I play this game?

Pool of Radiance is a tactically challenging old-school RPG with a reasonably faithful adaptation of 1st Edition AD&D rules.  It was popular in its day, still well-remembered, inspired many other CRPGs, and has aged reasonably well for such an old game.  You can also transfer your characters to later games in the series.

2. Where do I get the game today?

The simplest, legal way to get this game is through http://www.gog.com/.  You want Forgotten Realms: The Archives Collection Two.  This will get you seven other old-school AD&D CRPGs with it.

3. How do I run the game on a modern computer?

The simplest way is to use DOSBox, which runs on a wide variety of platforms, and which the GOG version includes for you.  Either the main branch, or one of the alternative forks like the DOSBox-X branch (which has save states, and is what I recommend for more advanced users), will work just fine.

4. I'm getting the error "Insert disk 3 in drive c:".

Versions 1.0 to 1.2 are picky about where they are installed; the usual version on abandonware sites is v1.0.  These cannot be installed in a directory more than one level deep from C:\\ (so C:\\GAMES\\POOL\\ will never work).  POOL.CFG must also be edited (with any text editor) to point to the correct directories, with DOS/Windows line termination and a backslash at the end of the directory name.

5. This user interface isn't very friendly; is there a tool that will help out?

The sound in this game is primitive (even compared to Curse of the Azure Bonds) and slows down moving around, more than in any later Gold Box game.  You may want to turn it off.

The keyboard interface has a steep learning curve at the outset, but isn't hard to get used to.

If you're emulating the game in DOSBox under Windows, you can download Gold Box Companion from http://gbc.zorbus.net/ to provide a variety of modern interface enhancements.

6. What party should I start out with?

Regardless of whether or not you plan to transfer your characters to later games, my recommended party, assuming you are not hacking the game, is:

3 Male Elf Lawful Good Fighter/Magic-Users 1 Male Half-Elf Lawful Good Cleric/Fighter/Magic-User 1 Female Human Cleric 1 Male Elf Fighter/Magic-User/Thief

You should "M"odify your stats to the maxima before starting if you intend to transfer your characters to later games in the series, which increasingly assume very high statistics.  If you aren't doing this, the most important statistic is Dexterity.

7. Combat in this game is difficult; what are some tactical pointers?

- If you want to avoid random combats in the first place by parleying, an "A"busive attitude generally works best.\
  \* Keep your party together so no one gets surrounded.  This is a bad idea against enemies with area attacks, but that is rare in this game.\
  \* Anchor your flanks with either terrain features or your best fighters, so monsters don't outflank your party.\
  \* Avoid being encumbered; the extra movement is helpful.\
  \* Archery is good enough to be worth the trouble of maintaining a supply of arrows.  You should eventually equip fighters with fine composite long bows.\
  \* If confronted with spellcasting enemies, inflicting even 1 point of damage is enough to prevent an enemy from casting a spell that round.\
  \* Use the best spells listed below.\
  \* Many of the best spells render enemies helpless; you can automatically kill such helpless enemies in one physical attack at your leisure.

8. Which spells are most effective in combat?

- Sleep is king early in the game, and can render up to 9 enemies helpless.\
  \* Stinking Cloud has a short range and isn't guaranteed to work, but it is effective even against many powerful monsters.\
  \* Fireball is great at clearing out large numbers of enemies.\
  \* Cure Light Wounds may not seem like much, but it's the only cure spell you can cast in this game.\
  \* Protection from Evil gives you significant protection from evil monsters (most monsters are evil).\
  \* Hold Person cast by clerics can paralyze up to 3 humanoid enemies.\
  \* Prayer is a strong general-purpose buff/debuff spell.

9. How do I defeat the ogres and trolls in the slums?

Cast Bless before engaging.  The Sleep spell can prevent an ogre from attacking you while it lasts; cast it on the two ogres.  Leave the sleeping body of the ogre on the right alone, to block the path of the three trolls in the back. Focus fire on the troll in the front to take it down, then stand on its body so it cannot revive.  Take out the other three trolls from a distance with archery, killing them at around the same time, then finish off the ogres.

10. How do I progress in Sokal Keep?

The dead elf near the beginning has a parchment with the keywords 'LUX', 'SAMOSUD', and 'SHESTNI'.  These can be used in parley with the undead to keep them off your back, and to finish the mission.  If you get into combat with undead, turning undead doesn't actually work well unless you have a level 6 cleric, or are desperate.  For the large orc/hobgoblin attack, enter the room where the attack occurs using the southeastern door, back up your characters to where a 3-square choke point is, and form a defensive line behind that.  You may also want to hire NPCs in New Phlan just for this combat.

## 1 - Introduction

### 1.1 - About This Document

This document is meant to provide, in one place, exhaustive detail about the original 1988 Pool of Radiance, the first computer RPG adaptation of 1st Edition Advanced Dungeons and Dragons.  This is not to be confused with the later, poorly-received Pool of Radiance: Ruins of Myth Drannor.

This document assumes you are playing IBM version 1.3 (v1.3), which the GOG release also uses.  All known differences between that and v1.2 are technical; there were some game script changes between v1.1 and v1.2.  There aren't even all that many known differences between the IBM version and other platforms. The NES version is the exception, as changes were made to fit the game on a smaller cartridge and take advantage of the NES's superior sound capacity, and is also significantly easier (true of many console adaptations of computer games), though it still follows the same overall design.  The tabletop adventure is even more different, if it even counts.

The later games in the series are, in order: Curse of the Azure Bonds, Secret of the Silver Blades, and Pools of Darkness.  You can also transfer a character to and from Hillsfar, which is an action RPG.

While this document \*can\* be used as a walkthrough, it is primarily intended to provide complete game details for either hardcore RPG fans, or those who have already completed the game at least once.  I don't make much effort to either avoid spoilers or keep things brief.  If you are a more casual fan, the best gameplay sections to read are the ones on party creation, character development, and combat tactics.  You may also want to use the section on detailed game mechanics in sections 7 to 10 as a reference.

The most recent version of this document should be uploaded first to GameFAQs. (If it ever becomes unsuitable, I'll have to improvise.)

The fastest way to contact me is via e-mail; I do not check anything else regularly.

## 15 - Appendix

### 15.1 - References

Here are some other sources you can consult about the game.

AD&D Pool of Radiance Clue Book, ISBN not known (I suspect there isn't one), 64 pp.  This has a complete set of maps, is reasonably comprehensive, and is the classic reference for the game.  Physical copies are of some interest to collectors.  Despite being published by SSI, this isn't actually all that accurate, though it is still far more accurate than the average Prima strategy guide.  Its details appear to better reflect the Apple II or Commodore 64 versions of the game.

These three books are the core D&D 1E books that have many of the basic rules: AD&D 1st Edition Player's Handbook, ISBN 0-935696-01-6. (PHB) AD&D 1st Edition Dungeon Master's Guide, ISBN 0-935696-02-4. (DMG) AD&D 1st Edition Monster Manual, ISBN 0-935696-00-8. (MM) Any source that claims these games primarily use BECMI or D&D 2E is wrong.  The 2E rules are relatively similar to 1E rules (they're the pair of editions that are most closely related), but significant differences still exist.  At the time of Pool of Radiance's release, OD&D/BECMI/1E were all that existed.  Later Gold Box games still use mostly D&D 1E rules even though 2E was then the latest and greatest in the tabletop world.

AD&D 1st Edition Unearthed Arcana, ISBN 088038-084-5. (UA)  These optional rules released later in 1st Edition's lifecycle are mostly not used in the Gold Box games, though there are a few exceptions, primarily magical items.

AD&D 1st Edition Monster Manual II, ISBN 0-88038-031-4. (MM2) This has several relevant monsters not described in the original Monster Manual, and also the rules for statistics of 19 and higher.

AD&D 1st Edition Field Folio, ISBN 0-935696-21-0.  (FF)  While all the other D&D Gold Box games draw some inspiration from here, and some monsters featured in other CRPGs made their debut here, nothing from this book is in Pool of Radiance.

AD&D 1st Edition Deities & Demigods, ISBN 0-935696-22-9.  (DD)  This has the rules for statistics above 18.  I don't think it has anything else relevant. (DD does clearly spell out the magic resistance rules; the DMG also has them, but good luck locating them!)

AD&D Forgotten Realms Campaign Set (1st Edition), ISBN 0-88038-472-7.  This has the original campaign information for the Forgotten Realms.

AD&D Forgotten Realms Ruins of Adventure Official Game Adventure, ISBN 0-88038-588-X.  (RoA)  This is the official tabletop game adaptation of the computer game.  It follows the same rough overall plot, but there are many differences in detail.  It has a reputation for being nowhere near as good as the computer game, mostly because it doesn't take advantage of the additional interaction a human DM can provide.  It is also generally easier than the Gold Box version in principle, perhaps because the computer version has the potent magic of "quit and load saved game".

Pool of Radiance, by James M. Ward and Jane Cooper Hong, ISBN 0-88038-735-1, 316 pp.  This is the official novelization of the computer game.  Like the adventure module, its reputation is nowhere near as good as the computer game.

Quest for Clues II, ed. Shay Addams, ISBN 0-929373-01-04 (same as for QfC III which is odd), 181 pp.  This is the Quest for Clues book with a Pool of Radiance walkthrough, on pages 83...93.  As with all Questbusters walkthroughs, it isn't particularly detailed.

Computer Gaming World references: #49 (Aug 1988) p. 20...21: Sneak preview. #54 (Dec 1988) p. 28, 60...62: Two reviews, by Ken St. Andre and Tracie Forman Hines; many criticisms, both positive and negative, look strange in retrospect.  Scorpia never gave a full-length review, even though she played and completed the game. #55 (Jan 1989) p. 33: early sales reports. #64 (Oct 1989) p. 41: nominee for 1989 RPG of the Year. #72 (Jun 1990) p. 18: yes, it really was that slow on an original IBM PC. #76 (Nov 1990) p. 70: yes, the AI really was that bad in earlier versions. #85 (Aug 1991) p. 51: Scorpia gives a hint about Tyranthraxus. #87 (Oct 1991) p. 20: Scorpia gives a brief review in her RPG survey.

CGW's reader ratings initially were high, though not as high as Magic Candle, Ultima V, or Wasteland.  (You should play all of those, too!)

```text
  Minor mentions (including ads):
  #38 (Jul-Aug 1987) p. 42
  #42 (Dec 1987) p. 23
  #44 (Feb 1988) p. 36
  #45 (Mar 1988) p. 17
  #48 (Jun 1988) p. 57
  #49 (Aug 1988) p. 10
  #50 (Sep 1988) p. 22, p. 46
  #52 (Oct 1988) p. 38
  #53 (Nov 1988) p. 50
  #56 (Feb 1989) p. 63
  #60 (Jun 1989) p. 8...9
  #61 (Jul 1989) p. 40...41
  #62 (Aug 1989) p. 8...9
  #66 (Dec 1989) p. 69
  #67 (Jan 1990) p. 86
  #68 (Feb 1990) p. 64
  #77 (Dec 1990) p. 127
```

QuestBusters references: #47 (Vol. V #10, Oct 1988) p. 1, 11...13: review by Shay Addams.  Mentions it's combat-heavy and faithful to the tabletop version.  It also says it's fast on a Commodore 64. #49 (Vol. V #12, Dec 1988) p. 14: user-written hints.  And by user, I mean Ken St. Andre, best known for Wasteland. #51 (Vol. VI #2, Feb 1989) p. 2: announcement of IBM conversion There was never a full-scale walkthrough published in QuestBusters; it only appeared in Quest for Clues II.

Minor mentions (includes user-written hints, normal for QuestBusters): #48 (Vol. V #11, Nov 1988) p. 14 #50 (Vol. VI #1, Jan 1989) p. 13...14 #51 (Vol. VI #2, Feb 1989) p. 13...14 #52 (Vol. VI #3, Mar 1989) p. 2 #53 (Vol. VI #4, Apr 1989) p. 2 #57 (Vol. VI #8, Aug 1989) p. 2 #58 (Vol. VI #9, Sep 1989) p. 13 #61 (Vol. VI #12, Dec 1989), p. 13

http://gbc.zorbus.net/index.html Gold Box Companion home page.  Already listed elsewhere, but this page also has links to many other Gold Box Web pages worth mentioning.

http://www.gamebanshee.com/poolofradiance/ Polished and reasonably comprehensive Web-based walkthrough.

http://www.gamefaqs.com/ nes/587518-advanced-dungeons-and-dragons-pool-of-radiance/faqs/51292 This is the best walkthrough I know of for the NES version.

https://rpgcodex.net/forums/threads/ lets-play-pool-of-radiance-with-one-character.129308/ Null Null's single-character playthrough.  (Yes, this is possible.)

http://crpgaddict.blogspot.com/ CRPG Addict has extensive coverage of Pool of Radiance (significantly more than what he has tagged).

For more technical references, see Hacking Overview.

### 15.5 - Legal Notice

This document is licensed under CC BY-NC 4.0.  To view a copy of this license, visit: https://creativecommons.org/licenses/by-nc/4.0/

One-sentence summary: You may redistribute or adapt all you want, but you must credit me, and it must not be primarily/specifically for commercial gain (exception to the last part: GameFAQs itself).
