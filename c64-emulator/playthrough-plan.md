# Playthrough plan: Pool of Radiance on the C64, start to win

Goal: win the game in VICE and leave three save points for play testing: two mid-game, one late-game. The plan follows the FAQ in `reference/faq/` (section numbers in brackets). Nothing is poked in RAM: only the game's own rules, plus VICE snapshots to retry a lost fight.

## Where things stand (2026-12-02)

- **Party:** six level-1 characters, every score at its racial maximum through `MODIFY CHARACTER` [FAQ 3.1], on `por-saves.d64`. Party order:
  - Wren: elf fighter/magic-user/thief
  - Varek: half-elf cleric/fighter/magic-user
  - Tavin, Doran, Kael: elf fighter/magic-users
  - Selene: human cleric
- **Gear:** banded mail, shield and long sword (flail for the two clerics), short bows and arrows. Everyone is at AC -1 or 0 and has 8–10 hit points.
- **Done so far:** commissions taken. In the Slums, the set fights at 1 (orcs), 2 (goblin trainer) and 6 (kobolds, Bracers AC 6 taken) are won. Snapshot `35-slums-kobolds-done`.
- **What went wrong:** a random encounter with 18 orcs (4 leaders with long bows) beat the party three times.
  - Characters put on `QUICK` stay on it in later fights, so the computer ran the whole party. Its magic is off, so it cast nothing.
  - My Sleep routine sent three Sleeps at the same three orcs, because it can't tell who is already asleep.
  - Lesson: at level 1, no fight goes to `QUICK` until Sleep has landed on every group.

## Ground rules for every fight

1. **Save first, judge the odds.** Snapshot before each set fight and before every new area. A fight with very bad odds is not fought (see "Decisions"). After a loss, reload and avoid the fight or change the tactic once; a fight lost twice is avoided until the party is stronger.
2. **Take control.** Press `SPACE` at the start of each fight to take every character off `QUICK`.
3. **Open with spells.** Casters cast first. Each Sleep goes at a different group, and at the archers and leaders first [FAQ 5.2]. Monsters already put to sleep are left out of the count; they can be read from the `FALLS ASLEEP` messages or the monster's state in the combat table.
   - Sleep reaches 7 squares at level 1 and catches a 3x3 area [FAQ 8.3.1].
   - If no group is in range, the caster uses `DELAY` until one is.
4. **Use the ground.** Fighters stand in a line with a wall at each end. Selene stands behind the line [FAQ 5.1].
5. **Then `QUICK`** for the rest of the fight, once the threats are asleep or dead.
6. **Recover and train.**
   - Rest at the inn (1 platinum) or in a cleared room.
   - Selene and Varek keep Cure Light Wounds memorised.
   - Characters train as soon as a level is due: 1,000 gold per class level, one level per visit [FAQ 4.3].
   - Gems and jewellery are appraised and sold to pay for training.
7. **Don't flee** with anyone unconscious, don't fight the city guard, stay out of taverns [FAQ 6.2.2].
8. **Searching:** Search mode only where a treasure needs it; it raises the chance of random encounters.

## Route

The order follows the FAQ's difficulty order [FAQ 6.1]: commissions first, the Valhingen Graveyard late.

### Part 1: New Phlan and the Slums (levels 1–3)

1. Reload `35-slums-kobolds-done` and memorise Sleep again.
2. Slums set fights, each with Sleep first:
   - 9: 20 orcs at 3,3. Loot is 3 Broad Swords +1, Chain Mail +1 and a Flail +1, which go to Varek and Selene.
   - 10: hobgoblins at 0,2, then search for their hoard: Ring of Protection +1 and a Short Bow +1.
   - 13: 32 orcs at 0,7. Fought in the corridor so only a few can reach the line at once.
   - 14: ogre, gnolls and hobgoblin leaders at 1,5. The ogre gets a Sleep.
   - 15: 23 goblins at 3,11.
3. Search the treasure rooms 5, 12 (0,0, secret) and 16 [FAQ 6.3.2].
4. Ohlo at 13,10: be `NICE` and accept his errand. Speak `OHLO` to the merchant at 15,12, bring back the potion, and `GIVE` it. The reward includes a random magic item, which I'll reroll with a snapshot until it's a good one.
5. All 15 random encounters, until the block is cleared. Rest at the inn between rounds. A random group too big for the Sleeps the party has left (such as the 18 orcs with 4 archer leaders that won three times) is not fought: reload, or `WAIT`/`FLEE` at the prompt, and meet it after resting with every Sleep ready.
6. The trolls and ogres at 0,14 come last. Fought by the FAQ's recipe: Bless, Sleep both ogres, one troll at a time, someone standing on each dead troll. Bows on the trolls in the back. If the odds look bad, it's put off until Stinking Cloud is available.
7. Back to the clerk for the Slums reward (commission 1). Train.

### Part 2: Sokal Keep and Kuto's Well (levels 3–4)

1. **Sokal Keep:** free boat from the dock at 11,1.
   - Get the passwords at location 1, then use `SHESTNI` in parley to pass the patrols.
   - Collect the treasures at 15, 16 and 17.
   - The orc and hobgoblin ambush at 9 comes last, with full spells (Sleep, then Stinking Cloud once someone has it).
   - Hold the Neutralize Poison money back for the frogs and scorpions: only a temple cures poison.
2. **Kuto's Well:** the 10 random fights for the council reward, and the treasure at 22.
3. Commission 2 reward and Cadorna's mission. Train, then shop: magic weapons, bows for everyone, mirrors for the library.
4. **Mid-game save 1** (see "Save points" below).

### Part 3: the rest of the city (levels 4–6)

| Area | What to do | FAQ |
|---|---|---|
| Podal Plaza | Disguise as monsters and go straight to the auction (commission 4). Optional duel with the buccaneer for his gear. | 6.8 |
| Cadorna Textile House | Thief down the well to Restal (agree). Kill Grishnak at 18, free Skullcrusher with the Brass Key, take the treasure unopened to Restal. Skip the poisonous and level-draining random fights. | 6.9 |
| Kovel Mansion | Set off the ambush at 14, then the set fight at 16, then one more thief. Treasures at 9, 10, 12 and 13. | 6.10 |
| Mendor's Library | Knock memorised (or a hired Theurgist), mirrors equipped. Books at 2 and 4, the basilisk at 5, the Manual of Bodily Health at 13. Ready for the spectral librarian on the way out. | 6.7 |
| Wealthy Area | Location 4 in search mode, then the orcs. | 6.11 |
| Temple of Bane | Carry a leather holy symbol of Bane, take the treasures at 1, 2 and 3, then win the big attack. | 6.12 |
| Norris the Gray | Kuto's Well catacombs: beat him at 12, take his treasure at 13. | 6.6 |

Then train every character to the level caps the guide allows: clerics 6, magic-users 6 (Fireball at level 5), elven fighters 7.

**Mid-game save 2** before leaving for the wilderness.

### Part 4: the wilderness (levels 6–8)

Boat travel opens after Sokal Keep. Outdoor random fights are big and give little [FAQ 6.13], so I go straight to each place by the shortest route and talk my way past monsters where possible.

1. Nomad Camp: be friendly and defend the camp (commission 8).
2. Kobold Caves: go in by the large entrance. The wyvern at 17 needs Stinking Cloud. Three kobold waves at 9, the guards at 20, then the king at 11 (commission 9).
3. Yarash's Pyramid: take the teleporters to level 3, beat Yarash at 25, be `NICE` to the lizardmen at 24, then the treasure dial at 26 (commission 10).
4. Lizardman Keep: give the friend-word `SAVIOR`, then take the three Shields +2 from pools P4–P6 (commission 11).
5. Buccaneer Base: buy the pass at 6, attack the captain at 5, release the animals at 10, take the heir at 11, leave (commission 12; brings Restoration scrolls).
6. Zhentil Keep Outpost: have dinner, set a watch, survive the night attack, then beat the leaders (commission 13).
7. Valhingen Graveyard, as late as possible:
   - Everyone needs a magic weapon; Fireball on every magic-user; Restoration scrolls ready.
   - Zone by zone: skeletons, zombies, wights, then the vampire.
   - Never leave once the wights have started until the spectre at 22 is beaten [FAQ 6.21].
8. Stojanow Gate: buy the wagon at 9, ambush the tower guards at 1 and 2 one at a time, then the bugbears at 8 (commission 14).

**Late-game save** before the castle assault (commission 15).

### Part 5: Valjevo Castle and the end

1. **Castle:** the washerwomen's disguise at 1 (be `NICE`). Kill the Bane clerics at 10, but leave the altar alone. The sword in the pool at 14.
2. **Hedge maze:** password `RHODIA`. Al-Hyam Dazid at 1 and the false Tyranthraxus at 5 for their items.
3. **Inner tower:** Genheeris at 7 for his wand, if easy. Then Tyranthraxus at 8 [FAQ 5.4]:
   - He has 85% magic resistance, so wands and weapons do the work.
   - Before the bodyguard fight: Dust of Disappearance, Enlarge and Resist Fire.
   - Before ending the bodyguard fight: Bless, Protection from Good, Haste and Prayer.
4. Watch the ending through and save a snapshot of the victory screen.

## Save points for play testing

Each save point is three things, all with the same name (`mid1`, `mid2`, `late`):

- a VICE snapshot in `c64-emulator/snapshots/` with a note on the party's levels, gear, place and the commissions done;
- the game saved to the disk in camp (`SAVE`, slot `DISK`);
- a copy of the save disk at that moment, `c64-emulator/saves/por-saves-<name>.d64`, because the disk changes later on.

| Save | When | Expected party |
|---|---|---|
| `mid1` | after Sokal Keep and Kuto's Well, back in New Phlan, trained | about level 3–4, Sleep and Stinking Cloud, some +1 gear |
| `mid2` | after the Temple of Bane, before the wilderness | level 5–6, Fireball, magic weapons, mirrors |
| `late` | after Stojanow Gate, before the castle assault | close to the level caps, Graveyard done, buff spells known |

All three hold copyrighted game data and stay out of git like the other snapshots.

## How I'll work

- Smaller steps: one area or one set fight per call, a snapshot after each, and a short report at every area and save point.
- No background scripts left running alone. Every wait has a wall-clock limit (the stalls earlier came from a sleep with no upper bound, now fixed in `vicectl.run_for`).
- The helper module `.claude/skills/run-pool-of-radiance/por_play.py` (walking, fights, Sleep aiming, loot, shops, memorising) will be fixed for the problems found and described in the skill file.
- New facts about the C64 game go into the spec files as I find them, as CLAUDE.md asks. Two so far: the roster holds 12 characters, and QUICK carries over between fights.
- Realistic size: many hours of emulator driving, mostly in fights. I'll report at every save point so you can stop or redirect.

## Decisions (reviewed 2026-12-02)

1. **Reloading is allowed**, after a lost fight and to reroll random magic items.
2. **No bug exploits.** Every fight and quest is done the way the game intends.
3. **The save points stay where they are** (`mid1`, `mid2`, `late` as in the table above).
4. **Don't fight long odds.** Before a fight, I weigh it up: enemy numbers and leaders, archers, how many Sleeps and hit points the party has. A fight with very bad odds is not fought: reload the snapshot from before it, and either avoid it (another route, `WAIT` or `FLEE` at the encounter prompt, leaving a set fight for later) or come back stronger. Grinding the same lost fight wastes time.
