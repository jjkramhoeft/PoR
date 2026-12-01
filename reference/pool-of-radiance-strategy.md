# Pool of Radiance (SSI, 1988): strategy, tips and party building

How to play the 1988 Gold Box game well: party building, character creation, combat, exploration and economy, and the main dangers. Written as player-side reference for the browser remake, next to the rules and data in `../pool-of-radiance-design-reference.md`.

Researched 2026-12-01. Everything is summarised in my own words; no journal entries, maps or long passages are reproduced. Passwords and puzzle solutions from the clue book are deliberately left out (this is not a walkthrough).

## How to read this document

Tags follow the design reference, plus one for community advice.

| Tag | Meaning |
|---|---|
| **[M]** | SSI printed material: rule book, Adventurer's Journal, clue book, PC quick start card. The clue book calls itself the definitive source, so its strategy advice is SSI's own. This is what SSI printed, not proof of what the code does. |
| **[R]** | Fan reverse-engineering code. Here only coab (a reimplementation of the sequel *Curse of the Azure Bonds*, same engine family), so treat it as strong evidence, not proof, for Pool of Radiance. |
| **[U]** | Single source, not independently verified. A lead. |
| **[C]** | Community advice (CRPG Addict, GameBanshee, GameFAQs, GOG forum, C64-Wiki). Practical experience, not SSI's word. |
| **[C64]** | Observed in the C64 version in VICE (`c64/README.md`). |

Short citation keys are links; the full list is under [Sources](#sources). Page numbers are the printed page numbers: clue book = **CB**, rule book = **RB**, Adventurer's Journal = **AJ**.

---

## 1. The short version

- Six player characters, built to cover four jobs: front-line fighting, clerical spells, magic-user spells and one thief. Humans take the single-class roles (fighter, cleric); demi-humans take the multi-class roles. **[M]** ([CB p.53][cb])
- Strongest demi-human builds: elf or half-elf **fighter/magic-user**, half-elf **cleric/fighter/magic-user**, dwarf or half-elf **fighter/thief**. Avoid gnomes and halflings except as fighter/thieves. **[M]** ([CB p.53–54][cb])
- Dexterity matters for everyone; Strength 18/xx for fighters; Wisdom 17+ for clerics; Constitution 16+ (18 for fighters). Re-roll freely, and scores may be edited before the first level-up. **[M]** ([CB p.54][cb])
- In combat: straight line, flanks on walls, heaviest armour in front, casters behind. Use Sleep, Hold Person and Stinking Cloud to make enemies helpless, and shoot enemy casters first. **[M]** ([CB p.57–61][cb])
- Training costs 1,000 gp per level per character. Train as soon as a level is due. **[C]** + **[R]**
- Rest only in safe places (the inn costs 1 pp per stay, as long as you like). An inn is cheaper than temple healing. **[M]** ([CB p.3, p.56][cb])
- Never flee a fight with characters down: unconscious and dead members left behind are lost for good. **[M]** ([RB p.20][rb])

---

## 2. Party building

### 2.1 Size and the jobs to cover

- Up to 6 player characters, plus 2 slots for NPCs (hirelings and volunteers). The rule book suggests keeping the party at 7 or fewer so a volunteer NPC can join. **[M]** ([RB p.6–7][rb])
- The clue book's checklist for a balanced party is at least: 4 characters who fight well, 2 with clerical spells, 2 with magic-user spells, 2 with bows, 1 with thief skills, and at least one fighter with exceptional (18/xx) strength. Six bodies cannot hold that many single-class characters, so some must multi-class. **[M]** ([CB p.53–54][cb])
- You can win with almost any party; a good party just makes it easier. **[M]** ([CB p.53][cb])
- Encounter size scales with party strength. Monster counts in many blocks are a fraction of a "party strength" figure. **[M]** for the principle ([CB p.54][cb]), **[C]** for the formulas ([GameFAQs FAQ §6][faq]). Consequences:
  - Very high ability scores make a level-1 party look stronger than it is, which can mean bigger fights before you have the hit points, spells or magic items to handle them. **[M]** ([CB p.54][cb])
  - Hirelings also raise party strength. **[C]** ([GameFAQs FAQ §5][faq]; reader comments on [CRPG Addict "Heroes"][cra-heroes])

### 2.2 Level limits that matter

Racial maximums (back cover of the rule book) against the Phlan training-hall cap (fighter 8, thief 9, cleric 6, magic-user 6). **[M]** ([RB p.7 and back cover][rb])

| Race | Classes allowed | Racial cap that bites in this game |
|---|---|---|
| Human | any single class (no multi-class) | none |
| Dwarf | F, T, F/T | none (fighter 9 > hall cap 8) |
| Elf | F, MU, T, F/MU, F/T, MU/T, F/MU/T | fighter 7 |
| Half-elf | C, F, MU, T and combinations | cleric 5 |
| Gnome | F, T, F/T | fighter 6 |
| Halfling | F, T, F/T | fighter 6 |

- Only humans and half-elves can be clerics, and only humans reach cleric 6. A 6th-level cleric can destroy skeletons and zombies outright rather than just turn them. **[M]** ([CB p.53][cb])
- Elves and half-elves both reach the magic-user cap of 6. **[M]** ([CB p.53][cb])
- The printed Pool of Radiance material offers multi-classing only; it never mentions dual-classing. A GameFAQs guide confirms dual-classing is unavailable in this game. **[M]** (absence in [RB p.4–7][rb]) + **[C]** ([GameFAQs FAQ §5][faq])

### 2.3 Human vs. non-human

| | Human (single class) | Demi-human (multi-class) |
|---|---|---|
| Level ceiling | none from race; hall caps apply | racial caps (table above) |
| Speed of advance | full XP to one class | XP split evenly between classes, typically 1–2 levels behind a single-class character **[M]** ([CB p.53][cb]) |
| Strength | male fighters up to 18/00; female humans up to 18/50 | dwarf male 18/99, half-elf 18/90, elf 18/75, gnome 18/50, halfling 17 (male maxima) **[M]** ([RB back cover][rb]) |
| Flexibility | one role | several roles; can wear armour and use fighter weapons while casting **[M]** ([RB p.5][rb]) |
| Hit points | class die | dice averaged across classes **[M]** ([RB p.5][rb]) |

- SSI's advice: let humans be the single-class characters (best pure fighter, only full-level cleric) and let non-humans multi-class. **[M]** ([CB p.53][cb])
- Experience is split between classes even after one class hits its cap, so a capped class keeps absorbing its share. **[M]** ([RB p.5][rb])
- The community view is that the game caps levels, not experience, so multi-classing costs little in the long run because single-class casters also stop at 6. **[C]** ([CRPG Addict intro post][cra-intro]; [GameBanshee character creation][gb-cc])
- Female characters are at a disadvantage only as fighters (lower strength maximum). As clerics and cleric/magic-users they are as good as males. Gnomes and halflings do no class particularly well. **[M]** ([CB p.53–54][cb])
- Elves cannot be raised from the dead, according to community reports (this follows the tabletop rule). Not confirmed in SSI's printed material. **[C]** **[U]** ([CRPG Addict "First Expedition" comments][cra-first]; [GOG thread][gog])

### 2.4 Which multi-classes are strongest, and why

All from the clue book ([CB p.53][cb]) unless tagged otherwise. **[M]**

- **Elf or half-elf fighter/magic-user.** Magic-users provide most of the party's offensive punch but have few hit points and no armour. Adding fighter gives hit points, armour and bows for when spells run out. SSI's default recommendation for arcane casters.
- **Half-elf cleric/magic-user and cleric/fighter/magic-user.** The best use of the half-elf's capped cleric levels; brings healing and Hold Person plus arcane spells.
- **Dwarf or half-elf fighter/thief.** Thieves level fastest and every race can be one without a cap. Dwarves and half-elves have the highest strength and fighter maximums, so they make the best fighter/thieves. With exceptional strength and a good sword their backstab can drop big monsters in one hit ([CB p.59][cb]).
- **Elf fighter/magic-user/thief.** Recommended by a GameFAQs guide as the party's thief slot. **[C]** ([GameFAQs FAQ §5][faq])
- Thieves need no more than one slot. A pure thief has little to do. **[C]** ([GameBanshee character creation][gb-cc]) SSI's checklist also asks for just one. **[M]**
- A multi-class fighter/thief must unready armour heavier than leather before backstabbing, picking locks or using thief skills. **[M]** ([CB p.56][cb])

### 2.5 Ability score priorities

From [CB p.54][cb] unless tagged. **[M]**

| Class | Priority | Why |
|---|---|---|
| Fighter (and F/x) | STR 18/xx, then CON 18, DEX | strength gives THAC0 and damage bonuses; CON 18 for the full fighter HP bonus |
| Cleric | WIS 17+, then CON 16, DEX | WIS 17 for the most spells. The journal says bonus spells start at WIS 13 ([AJ p.36][aj]) |
| Magic-user | INT 16+, then DEX, CON 16 | the clue book says INT 16 gives the XP bonus (but see below) |
| Thief | DEX | prime requisite ([RB p.3][rb]) |
| Everyone | DEX as high as possible | acts earlier, +1 AC per point above 14, +1 missile THAC0 per point above 15 |
| Spokesman | CHA 18 | best parlay reaction |

- **Disagreement:** the rule book says a prime requisite of **15** or more raises experience ([RB p.3][rb]); the clue book says magic-users need **16** for the bonus ([CB p.54][cb]). Standard AD&D uses 16. Unresolved.
- A dextrous party matters more than any other single stat if you don't edit scores. **[C]** ([GameFAQs FAQ §5][faq])
- Enlarge on a weak character sets effective strength to 18 at caster level 1, rising to 18/00 at caster level 6. That makes a 6th-level magic-user worth a strength boost for a pure cleric. **[M]** ([CB p.62][cb])

### 2.6 Three recommended parties

**Party A: SSI's balanced six.** Built directly from the clue book's checklist and race advice. **[M]** for the reasoning ([CB p.53–54][cb]); the exact line-up is my synthesis.

| # | Character | Role |
|---|---|---|
| 1 | Human fighter (male, STR 18/xx) | best front-liner, no level cap, exceptional strength |
| 2 | Human cleric | only route to cleric 6; Bless, Cure Light Wounds, Hold Person, Prayer, turning |
| 3 | Dwarf fighter/thief | thief slot with high STR and fighter 9 |
| 4 | Elf fighter/magic-user | arcane caster who can stand in the line or shoot |
| 5 | Half-elf fighter/magic-user | second arcane caster, second bow |
| 6 | Half-elf cleric/fighter/magic-user | second cleric, third caster, extra fighter |

Coverage: 5 fighters, 2 clerics, 3 magic-users, 1 thief, 4 bow users. Meets every item on SSI's list.

**Party B: heavy multi-class (GameFAQs).** Three elf fighter/magic-users, one half-elf cleric/fighter/magic-user, one female human cleric, one elf fighter/magic-user/thief. Everyone except the cleric can wear armour, shoot and cast, and there are five arcane casters, so Sleep and later Fireball come from many directions. Weakness: no pure fighter, lower strength, and multi-class magic-users reach Fireball late. **[C]** ([GameFAQs FAQ §5][faq])

**Party C: faster Fireball.** A variant that answers a CRPG Addict reader's warning that two multi-class mages take a long time to reach Fireball. **[C]** ([CRPG Addict intro comments][cra-intro]). Human fighter, human cleric, **human magic-user**, dwarf fighter/thief, half-elf fighter/cleric, elf fighter/magic-user. A pure magic-user reaches level 5 (first 3rd-level spell) at 22,501 XP; a fighter/magic-user needs twice that in total, a three-class character three times ([AJ p.35–36][aj], **[M]**). The price is a fragile caster who needs guarding, as the clue book warns ([CB p.58][cb]).

GameBanshee proposes a further option: 1 fighter, 1 fighter/thief, 2 fighter/clerics, 2 fighter/magic-users, arguing that a second cleric matters because Cure Light Wounds is the only castable healing spell. **[C]** ([GameBanshee character creation][gb-cc])

---

## 3. Character creation tricks

- **Re-rolling:** rolling is instant, so re-roll until the scores fit the class you want. SSI explicitly says this is "no crime". **[M]** ([CB p.54][cb]; [RB p.6][rb]) Rolls are generous; usable sets come within a few tries. **[C]** ([CRPG Addict intro][cra-intro])
- **Modify Character:** you can edit ability scores and hit points after creation (meant for importing a tabletop character), but only before the character's first level-up. **[M]** ([RB p.7][rb]; [CB p.54][cb]) Many players set everything to the racial maximum. **[C]** ([CRPG Addict intro][cra-intro]; [GameFAQs FAQ §5][faq]) Trade-off: maxed stats inflate encounter sizes (2.1).
- Racial minimums and maximums limit both rolls and edits; the table is on the rule book's back cover. **[M]**
- **Starting gold:** each character starts with a random 30–180 gp and no equipment. **[M]** ([RB p.8][rb]) One community trick for more: create throwaway characters, add them, trade their gold to the real party, then drop them. **[C]** ([GameBanshee tips][gb-tips])
- **Magic-users:** start with four 1st-level spells in the spell book and add one spell per level gained; others must be scribed from scrolls (cast Read Magic first). A level-1 magic-user can memorise only one spell. **[M]** ([RB p.4, p.21–23][rb]; [AJ p.36][aj]) Which four spells you start with, and whether you pick them, is not stated in the printed material (see Open questions). Get Sleep first. **[C]** ([C64-Wiki][c64w])
- **Hit points on training:** HP gains are random; some players save, train and reload for a good roll. **[C]** ([GameFAQs FAQ §5][faq])
- Alignment has little effect on play. **[C]** ([GameFAQs FAQ §5][faq])
- Choose the combat icon carefully: it is how you tell characters apart on the battle map. Icons can be changed later in camp (Alter, Icon). **[M]** ([RB p.15][rb])

---

## 4. Combat tactics

### 4.1 Reading the fight

Before deciding tactics, compare both sides on four questions: ranged weapons, area spells, front-line armour and movement speed, plus the terrain (walls, doorways, open field). **[M]** ([CB p.57][cb])

### 4.2 Formation and positioning

All **[M]** from [CB p.57–60][cb] unless tagged.

- **Keep a straight line**, **anchor both flanks** on walls or impassable terrain, and put the **lowest-AC, highest-HP** characters in front.
- **Outnumbered or even:** form the shortest line the enemy cannot get around; doorways and corridors are ideal. Concentrate several attacks on one target at a time for quick kills, then envelop once you outnumber them.
- **You outnumber them:** pin the enemy with your toughest fighters, then send others around the flanks to hit from behind. Rear attacks are much more likely to land (fourth and later attackers always strike the rear, [RB p.17][rb]).
- **Keep casters behind the line**, even after they have spent their spells.
- Don't let characters with different movement rates drift apart.
- The first four characters in the marching order form the front rank. Set it with Encamp, Alter, Order. **[M]** ([RB p.15][rb])
- Moving away from an adjacent enemy gives it a free attack at your back. A GameFAQs guide reports large bonuses on these attacks. **[M]** ([RB p.18][rb]) + **[C]** ([GameFAQs FAQ §5][faq])
- **Guard** strikes the first enemy that steps adjacent before it attacks; **Delay** lets enemies come to you. **[M]** ([RB p.19][rb]) Guard hits more often than bows against melee monsters. **[C]** ([CRPG Addict "Combat"][cra-combat])
- Armour Class is the best investment, especially against swarms of weak monsters. Give the front line the best AC. **[M]** ([CB p.58][cb])

### 4.3 Ranged combat

- **Only you have missiles:** start at maximum range and screen archers with clerics and fighters who carry no bows. **[M]** ([CB p.57][cb])
- **Both sides do:** shoot enemy archers and spellcasters first, then anyone turning your flank. Don't waste shots on enemy front-liners. **[M]** ([CB p.57–58][cb])
- **Only they do:** close fast. Adjacent enemies cannot shoot, and walls can block their line of sight. **[M]** ([CB p.58][cb]; [RB p.17][rb])
- Bows fire twice per round, which makes them strong early. Fighters should carry the best bow they can get. **[M]** ([RB p.18][rb]) + **[C]** ([C64-Wiki][c64w])
- Magic-users with darts and clerics with flasks of oil are short-range only. **[M]** ([CB p.57][cb])
- Hitting a caster for any damage before its spell goes off ruins the spell. Magic Missile is ideal for this. **[M]** ([CB p.58, p.61][cb])
- If you surprise an encounter, take the free round; it is an extra volley of arrows. **[M]** ([RB p.16][rb]) + **[C]** ([CRPG Addict "First Expedition"][cra-first])

### 4.4 Key spells

SSI's spell advice ([CB p.60–62][cb]) **[M]**, ranges from the clue book chart ([CB p.63][cb]).

| Spell | When and how |
|---|---|
| **Sleep** (MU1) | The best low-level spell: up to 16 weak targets, no save. Range only 3 + 1/level, and it can catch your own front line if aimed too close. Useless against big monsters such as trolls. Your characters are immune from 5th level on. **[M]** Reported not to work on creatures of 6+ hit dice. **[C]** ([GameFAQs FAQ §5][faq]) |
| **Hold Person** (C2/MU3) | SSI's top clerical attack spell: up to 3 targets (cleric) or 4 (magic-user), humanoids only. Hold the enemy archers, or hold the front rank so it blocks the rest. **[M]** Choosing fewer targets reportedly makes the save harder. **[C]** ([CRPG Addict "Heroes" comments][cra-heroes]) |
| **Stinking Cloud** (MU2) | Exact 2x2 area, range 3. Best once the enemy has closed on your line. **[M]** Some players drop it just in front of the line as enemies arrive. **[C]** ([CRPG Addict "Combat"][cra-combat]) |
| **Magic Missile** (MU1) | No save, cannot be interrupted, hits undead, never catches allies. Use it on enemy casters before they cast. **[M]** |
| **Charm Person** (MU1) | Turns one enemy for the fight; his allies then attack him. Attacking him angers your NPCs, and if he survives he leaves with his treasure. **[M]** |
| **Fireball** (MU3) | Radius 3 squares in walled maps, 2 in the open; keep your own people out of it. **[M]** ([CB p.61][cb]; [RB p.26][rb]) |
| **Lightning Bolt** (MU3) | Same damage as Fireball, in a line. Better indoors: it can be fired through a melee past your own people, and can bounce off a wall to hit a target twice. It always rebounds straight back towards the caster. **[M]** |
| **Bless / Prayer / Protection from Evil** | Preparation spells. Bless affects characters not adjacent to enemies, so cast it before contact. Prayer works after combat starts and also penalises enemies. **[M]** |
| **Enlarge / Strength** | Big melee boost for weak characters (2.5). **[M]** |
| **Cure Light Wounds** | "Everyone's best friend": heal up after every fight, or in combat to keep someone standing. **[M]** |
| **Invisibility 10' Radius** | Move unseen, set up backstabs, sweeps and bouncing bolts, then have everyone Delay and strike together. **[M]** |

- **Pre-buffing:** if you know a big fight is coming, encamp right before triggering it, cast every preparation spell, then go straight into the fight. **[M]** ([CB p.61–62][cb])
- Clerics should take the spells both classes share (Detect Magic, Protection from Evil, Hold Person, Dispel Magic) because clerics get more slots. **[M]** ([CB p.60][cb])
- Memorise situational spells (Slow Poison, Cure Disease, Remove Curse, Read Magic) only when needed. **[M]** ([CB p.62][cb])
- Suggested magic-user picks on level-up: Enlarge or Charm Person; then Knock and Stinking Cloud; then Fireball, Haste and Slow. Haste reportedly ages everyone it affects by a year. **[C]** ([GameFAQs FAQ §5][faq])
- When the enemy has area spells or breath weapons (dragons, driders), spread out and keep a reserve to plug gaps. **[M]** ([CB p.58][cb])

### 4.5 Backstab

- A thief backstabs when attacking from exactly opposite the first attacker: better to-hit and x2 damage (thief level 1–4), x3 (5–8), x4 (9+). **[M]** ([RB p.17][rb]; [CB p.59][cb])
- **SSI's reliable method:** everyone Delays so the monster acts first and its facing settles. Then a fighter or cleric attacks it, which turns it to face that character. Then the thief attacks from directly opposite. **[M]** ([CB p.59][cb])
- Backstab only when you outnumber the enemy; a lightly armoured thief behind enemy lines is a target. **[M]** ([CB p.60][cb])
- Players report backstab is hard to trigger in practice. **[C]** ([CRPG Addict "Combat"][cra-combat])

### 4.6 Special enemies

**[M]** ([CB p.6, p.58][cb])

- **Trolls** regenerate and stand up again. Bring them all down at about the same time, then finish the rest. Moving a character onto a fallen troll's square stops it getting up. Fire also stops regeneration. **[C]** ([GOG thread][gog])
- **Phase spiders** can only be hit as they move: Guard or Delay, then strike.
- **Driders** cast spells like a magic-user: spread out.
- **Level drainers** (wights, wraiths, vampires, spectres) take levels and reset XP to the minimum of the new level. A restoration scroll read by a cleric gives back one level but not the lost XP. **[M]** ([CB p.54–55][cb])
- Skeletons take reduced damage from edged and pointed weapons; use blunt ones. **[C]** ([CRPG Addict "Heroes" comments][cra-heroes])

### 4.7 Dying and bandaging

All **[M]** ([RB p.8–9, p.19–20][rb]).

- **Unconscious** = exactly 0 HP: out of the fight but not dying.
- **Dying** = below 0: will die unless another character uses **Bandage** (it appears in the Done menu only when someone is dying) or healing magic. Bandaged characters become Unconscious; healing makes them OK.
- Anyone still Dying when the fight ends is bandaged automatically.
- **Dead** characters can be raised by a temple; success depends on Constitution. **Gone** (dragon breath, disintegration) cannot be raised.
- Unconscious and dead characters earn no experience from that fight. **[C]** ([CRPG Addict "Heroes"][cra-heroes])
- Community reports put the bleed rate at 1 HP per round, death at -10. **[C]** ([CRPG Addict "Combat"][cra-combat])

### 4.8 Retreat, fleeing, parlay and morale

- **Decide early.** Retreating is easiest before contact; the worst time is after someone has fallen. **[M]** ([CB p.59–60][cb])
- **Disengage the line:** kill a few enemies to open holes so each front-liner has few attackers, then pull back to a position the enemy cannot flank, staying on Guard. Don't let archers and casters outrun the fighters. **[M]** ([CB p.60][cb])
- **Leaving the map:** faster than every enemy = certain escape; equal to the fastest = 50%; slower = impossible. Unreadying heavy armour raises movement. **[M]** ([RB p.18][rb]; [CB p.60][cb])
- **Never flee leaving bodies:** if the party flees, all unconscious and dead members are permanently lost. If at least one character fights to the end, the bodies come along. **[M]** ([RB p.20][rb])
- **Flee from the encounter menu:** works only if you are faster, and you may run off and get lost. **[M]** ([RB p.16][rb]) It rarely works at low level. **[C]** ([CRPG Addict "First Expedition"][cra-first])
- **Parlay** picks a spokesman and one of five attitudes. Use the character with the highest Charisma. In the wilderness, SSI suggests Abusive against intelligent nasty creatures and Nice against neutral or friendly ones. **[M]** ([RB p.16–17][rb]; [CB p.22][cb])
- **Morale:** monsters and NPC hirelings check morale and may run. Bless adds 1 to friendly NPC morale. Once enemy morale breaks, finish them with arrows. Fleeing foes are dangerous when cornered. **[M]** ([RB p.8, p.23][rb]; [CB p.59][cb])
- Enemies that flee or surrender give no XP. **[C]** ([CRPG Addict "Combat" comments][cra-combat])

### 4.9 Quick combat (computer control)

All **[M]** ([CB p.55–56][cb]) unless tagged.

- Characters with a readied bow and arrows stand and shoot until engaged; others charge. They use readied magic items.
- With Magic On, the AI casts but cancels area spells when allies are in the area, so give quick-combat casters single-target spells (Magic Missile, Hold Person, Stinking Cloud).
- Fine for easy fights; take manual control (spacebar) if things go badly. The computer is a worse tactician than you.
- PC keys: Alt-Q all characters to Quick, Alt-M toggles magic for Quick characters. **[M]** ([PC quick start card][card])
- The AI never guards or backstabs. **[C]** ([CRPG Addict "Combat"][cra-combat])

---

## 5. Exploration and economy

### 5.1 Resting and memorising

- Memorising needs uninterrupted rest: at least 4 hours (6 if any 3rd-level spell) plus 15 minutes per spell level, learned in the order chosen. **[M]** ([RB p.14, p.21–22][rb])
- Natural healing: 1 HP per 24 uninterrupted hours. **[M]** ([RB p.14][rb])
- Each mission area says where it is safe to rest. Typical rules: in rooms where you beat a set encounter (Slums), after a number of patrols are destroyed (Sokal Keep), or only after the block is cleared (graveyard, Kovel Mansion, Temple of Bane). **[M]** ([CB p.4–51][cb])
- In town the only rest is at an inn: 1 platinum for the party, any length, no interruptions. Resting in the street after dark brings the city guard. **[M]** ([CB p.3][cb])
- Wilderness rest is a gamble: sometimes interrupted at once, sometimes days of peace. If badly hurt, camping in the open is reasonable. **[M]** ([CB p.22][cb])
- Search mode costs 10 minutes per step and draws more wandering monsters but finds secret doors, traps and hidden treasure. Use it in libraries, mansions and caves, where SSI tells you to. **[M]** ([RB p.13][rb]; [CB p.11, p.19, p.29][cb])
- **Disagreement on time pressure:** the rule book says the longer a mission takes, the harder it gets ([RB p.11][rb]), and the graveyard's undead multiply while you wait ([CB p.42][cb]). GameBanshee says there is no time limit and you can leave Search on permanently ([GameBanshee tips][gb-tips]). Both may be true: no global deadline, but some areas grow worse over time.

### 5.2 Training and levelling

- Advancing needs enough XP, enough money and the right class's trainer in New Phlan. It takes no game time. Phlan's trainers stop at fighter 8, thief 9, cleric 6, magic-user 6. **[M]** ([RB p.7][rb]; [CB p.3][cb])
- **Fee: 1,000 gp per level per character.** Stated by several community sources and hard-coded in coab, which also refuses to train characters who are not conscious. Not printed by SSI. **[C]** ([CRPG Addict "First Expedition"][cra-first]; [C64-Wiki][c64w]; [GameFAQs FAQ §5][faq]) + **[R]** ([coab ovr018.cs][coab])
- **Train as soon as a level is due.** Training grants one level at a time, and players report that experience beyond the next threshold is lost when you train late. **[C]** ([GOG thread][gog]; [GameFAQs FAQ §5][faq]) coab's training routine computes a cap at one point below the level after next but has the assignment commented out, so this is likely but unconfirmed for Pool of Radiance. **[R]** **[U]** ([coab ovr018.cs][coab])
- Multi-class characters show their highest class level on screen but fight at their fighter level. **[M]** ([AJ p.35–36][aj])
- Treasure and quest rewards give far more experience than early fights. **[C]** ([CRPG Addict "First Expedition"][cra-first]; [CRPG Addict "Heroes"][cra-heroes])
- The arena (Dueling & Hiring Hall) gives experience for duels. Community: 100 XP x level, no treasure. **[M]** for the duel ([CB p.3][cb]), **[C]** for the amount ([GameBanshee New Phlan][gb-phlan])

### 5.3 Early money

- **Clearing rewards and commission rewards** from the council clerk are the main income. Finishing a mission pays even if the clerk never offered it. **[M]** ([CB p.2, p.54][cb])
- **Slums treasure:** several fixed spots hide loot that only Search, Look or Detect Magic reveals (an illusionary wall, searchable rooms, monster treasure mixed with junk). **[M]** ([CB p.5–6][cb]) One hidden room paid the CRPG Addict's party about 15,000 gp in gems and jewellery. **[C]** ([CRPG Addict "First Expedition"][cra-first])
- **Side errand in the Slums:** a magic-user there offers a magic-item reward for fetching a potion. **[M]** ([CB p.5–6][cb])
- **Library books:** the council pays a bounty per useful book. **[M]** ([CB p.11–12][cb]) About 500 XP and 100 pp each. **[C]** ([GameBanshee New Phlan][gb-phlan])
- **Cadorna's treasure box:** return it unopened for the reward. **[M]** ([CB p.16][cb])
- **Tavern gambling** with save and reload is a known (cheesy) money source; taverns also have pickpockets and brawls, which are dangerous at level 1. **[C]** ([GameBanshee tips][gb-tips]; [CRPG Addict "Story Begins"][cra-story])
- Selling captured mundane weapons and copper is nearly worthless. **[C]** ([CRPG Addict "First Expedition"][cra-first])

### 5.4 What to buy first

- **Armour:** the journal's table makes **banded mail** the standout: AC 4, 350 coin-weight, movement 9, against plate's AC 3, 450 and movement 6. **[M]** ([AJ p.35][aj]) GameFAQs recommends banded plus a shield for fighters and clerics. **[C]** ([GameFAQs FAQ §5][faq]) Chain (AC 5, 300, move 9) is the budget option.
- **Weapons by class:** clerics club, flail, hammer, mace or staff; magic-users dagger, dart or staff; thieves leather armour only, club, dagger, dart, sling or one-handed swords; fighters anything. **[M]** ([AJ p.38][aj]) Long sword for most fighters, flail for pure clerics, quarterstaff for pure magic-users. **[C]** ([GameFAQs FAQ §5][faq])
- **Bows and arrows** for every fighter type; don't forget the arrows. **[M]** ([RB p.9][rb]) + **[C]** ([GOG thread][gog])
- **Wooden holy symbol of Tempus** from the general shop: Tempus is lawful good and the symbol repels vampires. **[M]** ([CB p.4][cb])
- The silver shop sells a **fine composite bow**, rated better than other bows. **[M]** ([CB p.4][cb]) + **[C]** ([GameBanshee New Phlan][gb-phlan]) GameFAQs gives its price as 25,000 gold. **[U]**
- All shops charge the same and all temples charge the same; shops close after dark (city guard). **[M]** ([CB p.3–4][cb]) Shops do not sell magic items. **[C]** ([CRPG Addict "First Expedition"][cra-first])
- Mirrors are useful against gaze attacks. **[C]** ([GameFAQs FAQ §6][faq]) SSI's own advice for the library basilisk is spells that raise saving throws. **[M]** ([CB p.11][cb])

### 5.5 Encumbrance and loot

- Coins have weight and slow characters in combat, down to a floor of 3 squares. **[M]** ([AJ p.35][aj]; [RB p.11–12, p.18][rb])
- Convert coins into **gems and jewellery** (the jeweller sells pieces worth 75 to 50,000 gp for carrying money). **[M]** ([CB p.4][cb]) Keep gems unsold until needed. **[C]** ([GOG thread][gog]) GameFAQs advises the opposite: sell early, since more keeps coming. **[C]** Both agree jewellery is a store of value, not loot to haul.
- Use **Pool** and **Share** in shops and after fights to spread coins; **Detect** on the treasure screen (or Detect Magic) separates magic items from junk. **[M]** ([RB p.12, p.20][rb]; [CB p.5, p.62][cb])
- Monsters' ordinary gear is often not even listed. Keep any item that stands out from its group; it may be magic. **[M]** ([RB p.20][rb]) + **[C]** ([GameBanshee tips][gb-tips])
- Sold items vanish from the shop; you cannot buy them back. **[M]** ([RB p.12][rb])
- Later in the game, leave surplus coins behind. **[C]** ([GameBanshee tips][gb-tips])

### 5.6 Healing economy

- Temples raise the dead, turn stone to flesh and neutralise poison; nothing else can. A 3rd-level cleric's Slow Poison keeps a poisoned character "alive" so the temple only has to neutralise, not also raise. **[M]** ([CB p.56][cb])
- For lost hit points, a long inn stay is cheaper than temple cures. **[M]** ([CB p.56][cb]) Temple healing is faster. **[C]** ([CRPG Addict "Heroes" comments][cra-heroes])
- Keep cash in reserve for raising a dead character. **[C]** ([CRPG Addict "Story Begins" comments][cra-story])

### 5.7 Hirelings

- Hired at the Dueling & Hiring Hall; they take a cut of treasure before you see it. **[M]** ([CB p.3][cb]) The computer runs them and they have morale; they can be traitors. **[M]** ([RB p.7–8][rb])
- Once an NPC has an item you cannot trade it back unless he dies. **[M]** ([RB p.8–9][rb])
- SSI suggests hiring for the two hardest early fights (the Slums trolls and ogres, the Sokal Keep assault) and giving the hireling a readied bow. **[M]** ([CB p.6, p.8][cb])
- Fighters make the best hirelings; spell-casting hirelings fire spells when they like. Shares can be large (three or four PC shares). **[C]** ([CRPG Addict "Heroes"][cra-heroes])

### 5.8 Commissions and the usual order

- Not every block, mission or monster must be dealt with. The goal is to defeat the Boss; when he falls, his forces collapse. **[M]** ([CB p.1–2][cb])
- The clerk's first three commissions are the Slums, Sokal Keep and recovering pre-fall books. **[C64]** (`c64/README.md`)
- A council block is "cleared" after its set encounters plus a quota of random encounters (15 in the Slums, 10 in most others) or a specific boss fight. Random encounters then stop and you can rest. **[M]** ([CB p.6, p.14, p.16][cb])

Typical order, combining the clue book's sequence ([CB contents][cb]) with community practice:

| Stage | Areas | Notes |
|---|---|---|
| 1 | Slums | Do everything except the trolls/ogres in the old Rope Guild; clear the 15 randoms outside before going in. **[M]** ([CB p.6][cb]). Come back for the trolls at about level 3. **[C]** ([GOG thread][gog]) |
| 2 | Sokal Keep (boat) | Talking, not fighting, solves the key encounter. Clearing it opens boat trips to the wilderness and the north bay. **[M]** ([CB p.3, p.8][cb]) |
| 2b | Kuto's Well | Good alternative if the Slums trolls or the Sokal ambush are still too hard. **[C]** ([GameFAQs FAQ §6][faq]) |
| 3 | Mantor's Library, Podol Plaza, Cadorna Textile House | Library needs Search mode; Podol Plaza is a stealth mission. **[M]** ([CB p.11–16][cb]) |
| 4 | Wealthy Area and Temple of Bane, Kovel Mansion | Treat the wealthy area and temple as one operation (no rest until both are cleared). **[M]** ([CB p.17–20][cb]) |
| 5 | Wilderness: Nomad Camp, Kobold Caves, Sorcerer's Island, Lizard Man Keep, Buccaneer Base, Zhentil Keep outpost | Several sites only appear once the matching commission has been given. **[M]** ([CB p.21–40][cb]) |
| 6 | Valhingen Graveyard | Wait until the council hands over its anti-undead sword and restoration scrolls. **[M]** ([CB p.41][cb]) |
| 7 | Stojanow Gate, then Valjevo Castle | Trickery beats a frontal assault at the gate; return to town to prepare before the castle. **[M]** ([CB p.43–44][cb]) |

- New council contacts open as missions are done (GameBanshee lists the thresholds). **[C]** ([GameBanshee New Phlan][gb-phlan])

---

## 6. Notable dangers and early hints

No passwords or solutions here; the clue book has them. All **[M]** from the page cited unless tagged.

**New Phlan and the Slums**
- Don't fight the city, council or temple guards; you will be banned from shops and temples until you finish another mission. ([CB p.3][cb])
- Taverns: brawls and pickpockets. Brawls give experience but can wreck an unarmed level-1 party. ([CB p.4][cb]) + **[C]** ([CRPG Addict intro][cra-intro])
- Don't attack the fortune teller: it makes the Slums' random encounters much harder. ([CB p.5][cb])
- Goblin guards with leaders: a tough fight; Sleep the leaders to cut down enemy archery. ([CB p.6][cb]) Community guides rate it a fight to take after gaining a level. **[C]** ([GameBanshee Slums guide][gb-slums])
- The four orcs arguing over papers are the beatable first set fight; the papers are a cleric scroll with two spells. **[C]** ([EN World Slums write-up][enw-slums])
- Before entering, equip the party: on the C64 new characters have no armour (AC 10) and only starting gold. A party taken from creation straight into the Slums, with no spell memorised and fought on QUICK, was wiped out by goblins at 11,2. **[C64]** (`c64/README.md`)
- **Trolls and ogres in the Rope Guild** are SSI's "coming-of-age" test. Narrow room: your two best-armoured characters engage the front ogres, everyone else shoots and casts at the trolls behind them, kill the trolls together, the ogres last. ([CB p.6][cb]) A level-1 party is wiped out here. **[C]** ([CRPG Addict "First Expedition"][cra-first])

**Sokal Keep**
- Bring Slow Poison for the scorpions. ([CB p.8][cb])
- A large hobgoblin and orc assault with archers comes at a fixed point. Enter from a direction that gives a short line with secure flanks, arrive fully healed and memorised, and use Sleep and Hold Person to stop archers and build a wall of helpless enemies. Their arrows run out after about four rounds. ([CB p.8][cb])
- The spectral commander there drains two levels per hit. Talk, don't fight. ([CB p.8][cb])

**Other city areas**
- Library: basilisk (raise saves first, kill it before it gazes); the madman causes trouble in town; the librarian's ghost attacks if you leave with books. ([CB p.11–12][cb])
- Cadorna's box: if you open it yourself, Cadorna assumes theft. ([CB p.16][cb])
- Kovel Mansion: traps and locks everywhere (Search mode, a thief in leather); repeated small ambushes until all thieves are dead. ([CB p.19][cb])
- Temple of Bane: you are attacked when you find the last treasure or leave early; defiling the altar makes the defenders fight to the death. ([CB p.18][cb])

**Wilderness**
- West: the toughest random monsters, especially thri-kreen. Centre: driders (fast, tough, spellcasters). East: phase spiders (poison, and you cannot hit them unless you Guard or Delay). ([CB p.22–26][cb])
- Don't attack the silver dragon (and certainly not twice). ([CB p.22][cb])
- Kobold Caves and the Nomad Camp are wave fights with no rest between waves. After a wave, choose Continue Combat for a round or two to cast cures. Low cave ceilings reduce movement, AC and damage. ([CB p.29–30, p.62][cb])
- Lizard Man Keep has an anti-magic field; its swampy catacombs hamper fighting. ([CB p.35–36][cb])
- The Zhentil Keep outpost turns hostile after the diplomatic opening: post a watch, then run for the gate. The longer you take, the more waves you fight. ([CB p.39–40][cb])
- Sorcerer's Island: teleporter maze; a door near the end needs the right word, or a monster destroys the party. ([CB p.31–34][cb])

**Late game**
- Valhingen Graveyard: no resting until cleared; mummies' fear and a poison-gas room call for save-boosting spells first; an offered ally turns traitor; the undead spawners rebuild if you leave areas half-cleared. ([CB p.41–42][cb])
- Valjevo Castle: disguises and bluffing avoid many fights; alarms flood the area with patrols for an hour, so hide and rest them out. Preparation spells before the final room. ([CB p.45–51][cb])

**General hints**
- Save before entering any dangerous area. You can save only in camp. **[M]** ([RB p.14][rb]) + **[C]** ([CRPG Addict "First Expedition"][cra-first])
- Read the journal entries only when the game names them; some entries are false. **[M]** ([AJ p.1][aj])
- A cleared room or block stays clear and makes a forward base. **[C]** ([CRPG Addict "Story Begins" comments][cra-story])

---

## 7. C64 version notes

- The clue book flags one text difference: a door password near the end of Sorcerer's Island reads differently in C64 version 1.0 than in other versions. **[M]** ([CB p.34][cb])
- C64 character creation goes race, gender, roll, class, so the class menu only offers classes the roll qualifies for. That is the same order the rule book describes ([RB p.6][rb]). Plan the multi-class before rolling and re-roll until it is offered. Menus are driven with cursor keys and Return; letter hotkeys did not work in the build tested. **[C64]** (`c64/README.md`)
- The game ships on eight disk sides with long load times. **[C]** ([C64-Wiki][c64w])
- C64-only exploit: repeatedly halving an arrow stack with a full inventory creates a glitch weapon that almost always kills. **[C]** **[U]** ([C64-Wiki][c64w])
- Training costs the same 1,000 gp (200 pp) on the C64. **[C]** ([C64-Wiki][c64w])
- C64-Wiki's practical tips match SSI's: Sleep early, fight the Slums orcs first, save before the trolls, fighters with bows, clerics with one-handed weapon and shield, and don't haul shields and plain swords. **[C]** ([C64-Wiki][c64w])
- The NES version is a different, easier adaptation; none of this applies to it. **[C]** ([GameFAQs FAQ header][faq])

---

## Sources

Primary (SSI printed material):

- [rb]: Rule book (US printing, PDF scan; text extracted with `pdftotext` and searched): https://www.mocagh.org/ssi/pool-manual.pdf . Also read in full the 9-89 reprint's OCR text from https://archive.org/details/pool-of-radiance-docs (`PoolOfRadiance-Manual_djvu.txt`). Page numbers above follow that printing.
- [cb]: Clue book, OCR text of the 600 PPI scan: https://archive.org/details/pool-of-radiance-docs (`PoolOfRadiance-ClueBook_djvu.txt`), cross-checked against the second scan at https://archive.org/details/Pool_of_Radiance_Clue_Book (`Pool_of_Radiance_Clue_Book_djvu.txt`). Read in full: introduction, every area section, Selecting Heroes (p.53–54), Definitions and Concepts (p.54–56), Combat (p.57–60), Spells (p.60–62), Spell Parameters Chart (p.63).
- [aj]: Adventurer's Journal appendices (p.35–38): OCR text from https://archive.org/details/pool-of-radiance-docs (`PoolOfRadiance-AdventurersJournal_djvu.txt`), and journal pages 35–37 checked visually in the local scan `resources/pool_radiance_journal.pdf` (PDF pages 36–38; the PDF has no text layer, so pages were extracted as images). Journal entries themselves were not read.
- [card]: PC quick start card, OCR text: https://archive.org/details/pool-of-radiance-docs (`PoolOfRadiance-ReferenceCard-PC_djvu.txt`).

Reverse engineering:

- [coab]: coab `engine/ovr018.cs`, `train_player()`: https://github.com/simeonpilgrim/coab/blob/master/engine/ovr018.cs (sequel engine; used only for the training fee and the XP cap).

Community:

- [cra-intro]: CRPG Addict, "Game 57: Pool of Radiance (1988)": https://crpgaddict.blogspot.com/2011/05/game-57-pool-of-radiance-1988.html
- [cra-story]: CRPG Addict, "Pool of Radiance: The Story Begins": https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-story-begins.html
- [cra-first]: CRPG Addict, "Pool of Radiance: First Expedition": https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-first-expedition.html
- [cra-heroes]: CRPG Addict, "Pool of Radiance: Heroes!": https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-heroes.html
- [cra-combat]: CRPG Addict, "Pool of Radiance: Combat": https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-combat.html
- [gb-phlan]: GameBanshee, New Phlan walkthrough: https://www.gamebanshee.com/poolofradiance/walkthrough/civilizeddistrict.php
- [gb-tips]: GameBanshee, gameplay tips: https://www.gamebanshee.com/poolofradiance/walkthrough/gameplaytips.php
- [gb-cc]: GameBanshee, character creation: https://www.gamebanshee.com/poolofradiance/walkthrough/charactercreation.php
- [faq]: Stephen S. Lee, Pool of Radiance FAQ (GameFAQs): https://gamefaqs.gamespot.com/pc/564785-pool-of-radiance/faqs/73869 . Only the first ~200,000 of about 1,000,000 characters were read (party creation, equipment, money, combat, spells, Slums to Temple of Bane); its mechanics, bugs and platform sections were not reached.
- [gog]: GOG forum, "Pool of Radiance: anything I should not do?": https://www.gog.com/forum/forgotten_realms_collection/pool_of_radiance_anything_i_should_not_do
- [c64w]: C64-Wiki, Pool of Radiance: https://c64-wiki.com/wiki/Pool_of_Radiance
- [gb-slums]: GameBanshee, The Slums: https://dev.gamebanshee.com/pool-of-radiance/guides/the-slums (search summary, 2026-12-01)
- [enw-slums]: EN World, "Pool of Radiance (Part 5): The Slums (Part 1)": https://enworld.org/goto/post?id=9280414 (search summary, 2026-12-01)

Community pages were read through a summarising fetch tool, not line by line, so treat their numbers as leads.

---

## Open questions

| Question | Why it is open |
|---|---|
| Training fee | 1,000 gp is community and coab only; SSI's printed material never states it. |
| Is surplus XP lost when training late? | Community claim; coab has the cap commented out. Needs the Pool of Radiance code (e.g. the Talonius reconstruction named in the design reference). |
| Prime-requisite XP bonus: 15 or 16, and how much? | Rule book says 15, clue book says 16 for magic-users; size of bonus not printed. |
| Which four starting spells does a magic-user get, and can the player choose? | Rule book says four 1st-level spells but not which. GameBanshee's "one spell at level 1" probably means memory slots, not book. |
| Can elves be raised? | Community and tabletop rule only. |
| Sleep hit-dice cap (6+ HD immune?) and how many targets per hit die | GameFAQs and CRPG Addict give different models; SSI only says "up to 16" and "bigger monsters fewer". |
| Does maxing scores with Modify actually enlarge encounters in practice? | SSI says the computer gauges party power; the exact party-strength formula (GameFAQs, design reference [U]) is not verified against code. |
| Fine composite bow price (25,000 gp?) | Single source. |
| Does time really make missions harder outside the graveyard? | Rule book vs. GameBanshee disagree. |
| C64 differences beyond one password and the arrow exploit | The GameFAQs FAQ's platform section was not reached; MobyGames refuses automated fetches. |
| Banded mail weight | The journal scan (p.35) shows **350**, matching AD&D 1st edition. The design reference said 550 and was corrected on 2026-12-01. |

[rb]: https://www.mocagh.org/ssi/pool-manual.pdf
[cb]: https://archive.org/details/pool-of-radiance-docs
[aj]: https://archive.org/details/pool-of-radiance-docs
[card]: https://archive.org/details/pool-of-radiance-docs
[coab]: https://github.com/simeonpilgrim/coab/blob/master/engine/ovr018.cs
[cra-intro]: https://crpgaddict.blogspot.com/2011/05/game-57-pool-of-radiance-1988.html
[cra-story]: https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-story-begins.html
[cra-first]: https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-first-expedition.html
[cra-heroes]: https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-heroes.html
[cra-combat]: https://crpgaddict.blogspot.com/2011/06/pool-of-radiance-combat.html
[gb-phlan]: https://www.gamebanshee.com/poolofradiance/walkthrough/civilizeddistrict.php
[gb-tips]: https://www.gamebanshee.com/poolofradiance/walkthrough/gameplaytips.php
[gb-cc]: https://www.gamebanshee.com/poolofradiance/walkthrough/charactercreation.php
[faq]: https://gamefaqs.gamespot.com/pc/564785-pool-of-radiance/faqs/73869
[gog]: https://www.gog.com/forum/forgotten_realms_collection/pool_of_radiance_anything_i_should_not_do
[c64w]: https://c64-wiki.com/wiki/Pool_of_Radiance
