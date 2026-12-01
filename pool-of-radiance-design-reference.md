# Pool of Radiance (SSI, 1988): design and technical reference

A reference for building a browser game in the style of the first AD&D "Gold Box" RPG. It describes how the 1988 DOS version looks, plays and stores its data, and proposes a browser architecture.

Researched 2026-12-01. The request said "1998"; this covers the 1988 original, not the 2001 sequel *Ruins of Myth Drannor*.

## How to read this document

Every fact carries a tag showing where it comes from, because the sources differ a lot in reliability.

| Tag | Meaning |
|---|---|
| **[M]** | Stated in SSI's printed rule book, Adventurer's Journal, clue book or PC reference card. Checked by three independent verifiers against two text extractions. This is what SSI documented, not proof of what the code does. |
| **[R]** | From fan reverse-engineering code (Gold Box Explorer, coab, wish-goldbox). Three sources agree unless noted. |
| **[S]** | Measured by me from the native 320x200 screenshots in `reference/dos-crpgaddict/`. Exact for layout and colour. |
| **[U]** | Single source, not independently verified. Treat as a lead. |
| **[P]** | My proposal for the browser build, not a fact about the original. |
| **[C64]** | Observed in the C64 version running in VICE (`reference/c64/README.md`). Same rules, different platform details. |

Section 13 lists what is still unknown.

### What to reuse and what to make new

The rules structure, screen layout, menu flow and data model are documented here in full and are fine to build on. The original's artwork, maps, story text, journal entries, monster portraits and the *Pool of Radiance*, *AD&D* and *Forgotten Realms* names are copyrighted and trademarked (SSI/TSR, now Wizards of the Coast). A browser game should ship its own name, art, maps and text. For that reason this document describes how areas and quests are structured but does not transcribe the original maps or scripts.

---

## 1. The game in one page

- Party-based, turn-based fantasy RPG. Up to 6 player characters plus 2 NPC slots. **[M]**
- A safe hub town. A city council clerk hands out commissions (quests) that send the party to ruined districts, then to wilderness sites, then to a final castle. **[M]**
- Three ways of seeing the world, plus full-screen text screens: **[M]**
  1. **3-D view**: first-person, grid-step movement through 16x16 maps.
  2. **Area view**: overhead map of the current 16x16 block.
  3. **Wilderness view**: overhead travel across a larger overland map.
  4. **Combat**: separate overhead tactical screen, one character acts at a time.
- Progress is gated by "clearing" districts: win the fixed fights plus a quota of random encounters, after which random encounters there stop and the council pays out. **[M]**
- Levelling requires experience, gold and a visit to a training hall. **[M]**
- Story text is partly on screen and partly in a printed journal that the game refers to by entry number. **[M]**

Core loop: take commission → travel → explore block (events, encounters, treasure) → fight → camp to heal and re-memorise spells → return to town to collect reward, train, shop, heal → next commission.

---

## 2. Display

### 2.1 Screen and palette

- 320x200 pixels, 16 colours in EGA mode. CGA (4 colours) and Tandy 16-colour modes also exist; there is no VGA mode. **[M]** for modes, **[S]** for resolution.
- Everything sits on a 40x25 grid of 8x8-pixel character cells. All panels, frames and text align to it. **[S]**
- On a 4:3 monitor the pixels were 1.2 times taller than wide. **[P]** Offer two display modes: exact integer scaling (320x200) and aspect-corrected (scale height by 1.2).

The 16 colours are the standard EGA set. All 16 appear in the combat screenshots. **[S]**

| # | Hex | Name | Where it is used **[S]** |
|---|---|---|---|
| 0 | `#000000` | black | background of exploration and text screens |
| 1 | `#0000AA` | blue | art |
| 2 | `#00AA00` | green | art, wilderness |
| 3 | `#00AAAA` | cyan | art |
| 4 | `#AA0000` | red | frame braid (dark strand) |
| 5 | `#AA00AA` | magenta | art |
| 6 | `#AA5500` | brown | floors, art |
| 7 | `#AAAAAA` | light grey | walls, stone |
| 8 | `#555555` | dark grey | combat floor and combat panel background |
| 9 | `#5555FF` | light blue | art |
| 10 | `#55FF55` | light green | body text, numbers, unselected menu words |
| 11 | `#55FFFF` | light cyan | character names |
| 12 | `#FF5555` | light red | frame braid (light strand) |
| 13 | `#FF55FF` | light magenta | menu prompt labels |
| 14 | `#FFFF55` | yellow | frame corner studs, monster names, altered values |
| 15 | `#FFFFFF` | white | headers, selected item, hotkey letters, prompts |

### 2.2 Font

- 8x8 cell, glyphs 7 pixels tall with a blank bottom row, serifed capitals. **[S]**
- Text is upper case only. Digits and punctuation `, . : ' " ! ? ( ) < > / + - =` appear in the screenshots. **[S]**
- One colour per glyph; no anti-aliasing.
- **[P]** Draw your own 8x8 bitmap font to a sprite sheet rather than using a web font, so glyphs land on the cell grid.

### 2.3 Frame

A braided rope border, one cell thick, drawn in red and light red with a yellow square stud at every corner and junction. The same border separates the panels inside the screen. **[S]**

### 2.4 Exploration screen layout

Cell coordinates are (column, row), zero-based, each cell 8x8 pixels. **[S]** from `103-explore-encounter-picture-and-text.png`.

| Region | Cells | Pixels | Content |
|---|---|---|---|
| Outer frame | row 0, row 23, col 0, col 39 | | braid |
| Picture frame | cols 2-14, rows 2-14 | | inner braid, studs at its four corners |
| **Picture window** | cols 3-13, rows 3-13 | 88x88 at (24,24) | 3-D view, or a portrait, or a location picture, or the wilderness view |
| Vertical divider | col 16, rows 0-16 | | braid |
| Party roster | cols 17-38, rows 1-15 | | header on row 2: `NAME` at col 17, `AC` and `HP` right-aligned near cols 33 and 37; one character per row from row 4 (8 rows) |
| Status line | row 15, from col 17 | | `X,Y FACING HH:MM` plus a mode word, e.g. `12,14 S 19:52 SEARCH`, `13,11 N 01:09 CAMPING` |
| Horizontal divider | row 16 | | braid, studs at cols 0, 16, 39 |
| Text window | cols 1-38, rows 17-22 | 304x48 | 6 lines of 38 characters |
| Bottom frame | row 23 | | braid |
| Menu / prompt line | row 24, cols 0-39 | | outside the frame |

The 88x88 picture window size is also reported independently by one blog. **[U]**, consistent with **[S]**.

The picture window is shared: walking shows the 3-D view; an event swaps in a full 88x88 portrait or scene (`008`, `013`, `065`, `144`); the wilderness shows terrain (`119`). The roster and text window stay put.

Roster colours **[S]**: header white; names light cyan; AC and HP light green; the currently selected character's name is white. HP figures appear in yellow or the name in another colour when a character is hurt or down (seen in `020`); the exact rule is not confirmed.

### 2.5 Combat screen layout

**[S]** from `106-combat-main-menu-indoor.png` and `084`.

| Region | Cells | Pixels | Content |
|---|---|---|---|
| Outer frame | row 0, row 22, col 0, col 39 | | braid |
| **Combat map** | cols 1-21, rows 1-21 | 168x168 at (8,8) | 7x7 tiles of 24x24 pixels |
| Vertical divider | col 22, rows 0-22 | | braid |
| Info panel | cols 23-38, rows 1-21 | | row 1 name; row 3 `HITPOINTS n`; row 5 `AC n`; row 7 readied weapon; rows 10-12 action messages |
| Status line | row 23 | | e.g. `RANGE = 3`, `SPELL: SLEEP` |
| Menu line | row 24 | | combat menu or `(USE CURSOR KEYS) TARGET CENTER EXIT` |

- The whole screen background, including the info panel, is dark grey `#555555`. **[S]**
- Combatant icons are 24x24, one tile each. Large creatures use bigger icons spanning more than one tile (about 2 tiles wide in `140`). **[S]**, footprint not measured exactly.
- The acting character's tile is drawn highlighted (inverse box). The view opens centred on the highest-initiative character and scrolls to follow. **[M]** for centring, **[S]** for highlight.
- Walls are drawn as grey masonry, either square or as 45-degree diagonal runs; outdoors the grid is scattered with trees, stumps and rocks. **[S]**
- Player names show in light cyan and monster names in yellow in the info panel. **[S]**
- Each character has two icon poses, "ready" and "action", and the player can recolour and re-equip their icon in an editor (`006`: `WEAPON BODY FACE SHIELD ARM LEG EXIT`). **[S]**

### 2.6 Full-screen text screens

**[S]** These use the outer frame only (rows 0 and 23), black background, menu on row 24.

- **Character sheet** (`005`, `007`, `054`): name on row 1; sex, race, age; alignment; class; six ability scores down the left (fighters with 18 strength show a percentile, e.g. `18(25)`); money on the right; `LEVEL` and `EXP`; `AC`, `THAC0`, `ENCUMBRANCE`; `HP`, `DAMAGE`, `MOVEMENT`; readied `WEAPON` and `ARMOR`; `STATUS`. An 88x88 portrait sits top right in its own box (cols 28-38, rows 1-11).
- **Item list** (`053`, `118`): `NAME'S ITEMS`, a `READY` column of `YES`/`NO`, then item names.
- **Shop** (`010`, `023`): centred `SHOP` title, item names left, prices right, paged with `NEXT`/`PREV`.
- **Spell lists** (`061`): spells grouped under level headings, with a count of what the caster can still memorise.
- **Money** (`019`, `051`): one line per coin type.
- **Result screens** (`028`, `049`, `042`): short centred messages such as experience awards.

### 2.7 Menu line conventions

**[S]**

- Horizontal list of words on row 24.
- The highlighted command is entirely white. Other commands are light green with a white first letter, which is the hotkey.
- A prompt label, when present, comes first in light magenta: `ITEMS: BUY NEXT EXIT`, `CHOOSE SPELL: MEMORIZE PREV EXIT`.
- `PRESS <ENTER>/<RETURN> TO CONTINUE` in white pauses after every block of text.
- Story choices reuse the same line: `YES NO`, `ENTER LEAVE`, `ATTACK LEAVE PAY`, `ACCEPT THE COMMISSION  REJECT IT`. Longer choices are listed in the text window (`092`).

---

## 3. Controls and menus

### 3.1 Keys

**[M]** from the PC reference card.

- 3-D and Area views: Up = step forward, Left/Right = turn 90 degrees, Down = turn around.
- Wilderness and combat: numeric keypad, 8 directions.
- Menus: first letter of the command, or move the highlight and press Enter.
- Combat: Esc takes back a move; Alt-Q sets every character to computer control; Space returns manual control.
- The DOS version is keyboard only. **[U]**
- **[P]** Keep all of this, and add mouse and touch: click a menu word, click a combat tile to move or target.

### 3.2 Menu tree

Commands a character cannot use are hidden rather than greyed out, for example `TURN` for non-clerics and `CAST` for fighters. **[M]**

| Menu | Commands | Source |
|---|---|---|
| Adventure | `MOVE VIEW CAST AREA ENCAMP SEARCH LOOK` | **[M]**; DOS shows `AREA CAST VIEW ENCAMP SEARCH LOOK` because movement is on the cursor keys **[S]** |
| Wilderness | `CAST VIEW ENCAMP SEARCH LOOK` | **[S]** `119` |
| Encamp | `SAVE VIEW MAGIC REST ALTER EXIT` | **[M]**, **[S]** `014` |
| Magic | `CAST MEMORIZE SCRIBE DISPLAY REST EXIT` | **[M]** |
| View (character) | `ITEMS DROP EXIT` and others by context | **[S]** `054` |
| Items | `READY USE TRADE DROP HALVE JOIN SELL ID EXIT` (varies by place) | **[S]** `053`, `118` |
| Shop | `BUY VIEW TAKE POOL SHARE APPRAISE EXIT` | **[M]** |
| Temple | `HEAL VIEW TAKE POOL SHARE APPRAISE EXIT` | **[M]** |
| Encounter | `COMBAT WAIT FLEE ADVANCE`; `ADVANCE` becomes `PARLAY` once adjacent | **[M]**, **[S]** `030` |
| Parlay | `HAUGHTY SLY NICE MEEK ABUSIVE` | **[M]**, **[S]** `027` |
| Combat | `MOVE VIEW AIM USE CAST TURN QUICK DONE` | **[M]**, **[S]** `120` |
| Aim | `NEXT PREV MANUAL TARGET CENTER EXIT` | **[M]** (manual omits `CENTER`), **[S]** `112` |
| Done | `GUARD DELAY QUIT BANDAGE SPEED EXIT`; `BANDAGE` only when someone is dying | **[M]** |

`SEARCH` is a toggle shown in the status line. `LOOK` searches the current square once. `AREA` switches to the overhead view. `POOL` and `SHARE` gather and redistribute party money. `HALVE` and `JOIN` split and merge item stacks such as arrows.

---

## 4. World model

### 4.1 Blocks

- A map "block" is 16x16 squares. (0,0) is the north-west corner and (15,15) the south-east. **[M]**
- The party's X,Y and facing are always on screen. **[M]**, **[S]**
- Blocks connect through corridors, stairs and caves. **[M]**
- Walls live on the edges between squares, not in the squares. Each square has four wall slots (N, E, S, W), each an index 0-15 into the block's wall set, and four door slots. **[R]** See section 10.
- Wall appearance and passability are stored separately: an edge can look like a wall and still be walkable (an illusionary wall), and an edge with no wall art is always passable. **[U]**
- Map legends in the clue book distinguish wall, illusionary wall, impassable area, secret door and rubbled wall. **[M]**

### 4.2 The 3-D view

- First person, one of four facings, step-based with no smooth motion ("flip-screen"). **[M]**, **[U]**
- Rendered inside the 88x88 window from pre-drawn wall pieces at several distances. Ceiling and floor are flat colour bands; ceiling colour varies by area (cyan sky outdoors, white, red or grey indoors). **[S]** `025`, `072`, `122`
- Wall art is assembled from 8x8 tiles; the data files are named `8X8D` and `WALLDEF`. A wall-definition block in the sequel's engine is 780 bytes, which is 5 x 156. **[R]**, **[U]** for the file roles. How many depth steps are drawn, and the exact slice geometry, were not established.
- Doors, objects and distant figures are drawn into the same view (`037`, `048`). **[S]**

- **[C64]** Measured in VICE: three squares deep, facing walls 56, 24 and 8 pixels across, squares to the side drawn at the same sizes. Full measurements are in `reference/c64/README.md`.

**[P]** A simple faithful approach: pre-render each wall type at depths 0 to 3 for the left, centre and right columns, as front-facing and side-facing pieces, and paint back to front. No ray casting.

### 4.3 The Area view

Overhead map of the current block showing only major obstructions (walls, trees, water) and a cursor for the party. It is reachable only from the 3-D view, and some areas disable it. **[M]** It shows walls but not doors. **[U]** No screenshot of it is in the reference set. **[C64]** Seen in VICE: it fills the 88x88 picture window with 11x11 squares, white wall lines on black, a blinking block for the party, and scrolls to keep the party centred (`reference/c64/area-view.png`).

### 4.4 The wilderness

- An overhead grid larger than one block; coordinates above 15 occur. **[M]**, **[S]** (`119` shows 26,26)
- Eight-direction movement. Each square costs half a day. The view shows two moves in every direction around the party. **[M]**
- Sites appear as squares that open an `ENTER LEAVE` prompt with a picture (`141`, `144`). **[S]**
- The DOS version stores an overland travel map separately from the block maps. **[U]**

### 4.5 Time

- One step in the 3-D view takes 1 game minute, or 10 with Search on. Turning is free. **[M]** **[C64]** One minute a step and free turns seen in VICE; `LOOK` took 10 minutes.
- A 24-hour clock is shown. Shops open only in daytime. **[S]**, **[U]**
- Combat time: 10 rounds make 1 turn, 6 turns make 1 hour. **[M]**

---

## 5. Characters

### 5.1 Creation

**[M]** unless noted.

- Races: dwarf, elf, gnome, half-elf, halfling, human.
- Classes: cleric, fighter, magic-user, thief. Humans take one class. Only non-humans multi-class.
- Sex, age and alignment are recorded (the nine AD&D alignments appear on character sheets **[S]**).
- Six abilities, 3 to 18, with racial minimums and maximums: STR, INT, WIS, DEX, CON, CHA. Fighters with STR 18 roll a percentile.
- The player may accept or re-roll, and can edit scores (`MODIFY CHARACTER: KEEP EXIT` **[S]**).
- Names are up to 15 letters.
- Starting gold is random, 30 to 180 gp.
- Magic-users start with four 1st-level spells and learn one more per level.
- Each character gets a portrait and an editable combat icon. **[S]**
- **[C64]** Measured in VICE (`reference/c64/README.md`, "Character creation"): scores are the best of six 3d6 rolls, plus 1 to strength and constitution for the starting age, plus the racial adjustments, held inside the race's limits; starting age is fixed per race; a first-level hit die never comes up low; a new character is saved but is not put in the party. The class lists per race, the alignment lists and the starting THAC0 and AC figures are there too.

### 5.2 Level limits

**[M]**

| Race | Cleric | Fighter | Magic-user | Thief |
|---|---|---|---|---|
| Human | no limit | no limit | no limit | no limit |
| Dwarf | - | 9 | - | no limit |
| Elf | - | 7 | 11 | no limit |
| Gnome | - | 6 | - | no limit |
| Half-elf | 5 | 8 | 8 | no limit |
| Halfling | - | 6 | - | no limit |

The training hall stops everyone at fighter 8, thief 9, cleric 6, magic-user 6. So the racial limits that actually bite are elf fighter 7, gnome and halfling fighter 6, and half-elf cleric 5.

### 5.3 Hit points, experience, training

- Hit dice: cleric d8, fighter d10, magic-user d4, thief d6. **[M]**
- Multi-class: experience is split evenly between classes, even after one class is capped; hit points per level are averaged. **[M]**
- A prime requisite of 15 or more gives an experience bonus according to this manual. Standard AD&D uses 16, and the size of the bonus is not stated. **[M]**, unresolved.
- Advancing needs enough experience and enough gold, at a trainer for that class. Training takes no game time. **[M]** The fee is not in the verified sources.
- Experience comes from kills, from treasure found and from quest rewards; it is announced per character after a fight (`028`, `049`). **[S]** Enemies that flee or surrender give none. **[U]**

Experience needed to reach each level. Level-1 bands are confirmed against the journal; the rest are the AD&D 1st edition values, which the journal is reported to match. Re-read the journal scan before relying on them.

| Level | Cleric | Fighter | Magic-user | Thief |
|---|---|---|---|---|
| 2 | 1,501 | 2,001 | 2,501 | 1,251 |
| 3 | 3,001 | 4,001 | 5,001 | 2,501 |
| 4 | 6,001 | 8,001 | 10,001 | 5,001 |
| 5 | 13,001 | 18,001 | 22,501 | 10,001 |
| 6 | 27,501 | 35,001 | 40,001 | 20,001 |
| 7 | | 70,001 | | 42,501 |
| 8 | | 125,001 | | 70,001 |
| 9 | | | | 110,001 |

### 5.4 Derived values seen on the character sheet

**[S]**

- A level-1 fighter shows THAC0 20; a level-3 fighter shows 18. That fits THAC0 = 21 - level for fighters, from two data points only.
- Unarmoured movement is 12. A character in chain mail shows 9.
- Unarmed damage shows as `1D2` plus the strength bonus.
- Encumbrance is a running total in coin-weights.

THAC0 for other classes, saving throws, thief skills and turn-undead tables were not verified. Use the AD&D 1st edition tables as a starting point and check them against the reconstructed source in section 12.

### 5.5 Money, weight and armour

- Coins: 200 cp = 20 sp = 2 ep = 1 gp = 1/5 pp. Gems and jewellery also exist. **[M]**
- Coins have weight and slow the party; converting to platinum or jewellery is the fix. **[M]**
- Heavy loads reduce movement to a floor of 3 squares per turn. **[M]**
- A shield improves AC by 1. **[M]**

Armour table from the journal. **[M]** Bracketed AC values were unreadable in the scan text and are the standard AD&D figures.

| Armour | Weight | AC | Max movement |
|---|---|---|---|
| None | 0 | 10 | 12 |
| Padded | 100 | 8 | 9 |
| Leather | 150 | 8 | 12 |
| Studded leather | 200 | 7 | 9 |
| Ring mail | 250 | (7) | 9 |
| Chain mail | 300 | 5 | 9 |
| Scale mail | 400 | 6 | 6 |
| Splint mail | 400 | 4 | 6 |
| Plate mail | 450 | 3 | 6 |
| Banded mail | 350 | (4) | 9 |
| Small shield | 50 | -1 to AC | |

---

## 6. Combat

### 6.1 Starting a fight

- Encounters open with a picture and text, then the Encounter menu: fight, wait, flee, or advance and parlay. **[M]**
- Parlay picks an attitude (haughty, sly, nice, meek, abusive). The right attitude for a given creature type can avoid the fight or gain information. **[M]**
- The party can be surprised (`sshot_6`: "YOU ARE SURPRISED BY GOBLINS"). **[S]**
- The combat map is generated from the party's surroundings: walls nearby in the 3-D map appear as walls on the battlefield, and open ground gives an open field. **[S]**, mechanism not verified.
- Encounter size scales with party strength. One reverse-engineering source describes a script opcode that sums each living character's THAC0, maximum HP, AC and spell levels, divides by 10, and feeds the result into the monster count. It uses maximum HP, so wounds do not shrink encounters. **[U]**

### 6.2 Round structure

**[M]**

- Order each round = dexterity-based value plus a random number, re-rolled every round. The dice are not documented.
- On a turn a character may move, attack, cast, use an item, turn undead, guard or delay.
- `DELAY` lowers the character's initiative number by 1 so they act later.
- `GUARD` readies an attack on the first enemy to come adjacent, struck before that enemy attacks.
- `QUICK` hands the character to the computer. That AI shoots until out of ammunition or engaged, then melees; it never guards, uses items or backstabs. **[U]** for the AI detail.

### 6.3 Movement

**[M]**

- Square grid, 8 directions. The status line counts down `MOVE LEFT = n`. **[S]**
- Movement allowance comes from armour and load (section 5.5).
- Moving into an enemy's square attacks it.
- Moving away from an adjacent enemy gives that enemy, and any others passed, a free attack at the mover's back. One source adds that a free attack uses up the enemy's action for the round if it has not acted yet. **[U]**
- Leaving the battlefield edge to flee: certain if faster than every enemy, 50% if equal to the fastest, impossible if slower.

### 6.4 Hitting

**[M]**

- Roll 1-20. Needed number = attacker's THAC0 - defender's AC. A roll greater than or equal to it hits. Example: THAC0 18 against AC 4 needs 14; against AC -1 needs 19.
- Facing is automatic and tracked per defender per round: the first and second attackers strike the front; the third strikes the rear unless all the attackers are adjacent to each other; the fourth and later strike the rear. AC is much worse from the rear.
- Not documented: what a natural 1 or 20 does, and the size of the rear modifier.

### 6.5 Backstab

- A thief attacking from exactly opposite the first attacker backstabs: better chance to hit and multiplied damage. **[M]**
- Multiplier x2 at thief levels 1-4, x3 at 5-8, x4 at 9 and up. Stated in the clue book and matching one reverse-engineered formula, ((level - 1) div 4) + 2. **[U]**
- Players report it triggers less reliably in the DOS version than the manual suggests. **[U]**

### 6.6 Ranged attacks and multiple attacks

**[M]**

- Missile weapons need line of sight and cannot be fired with an enemy adjacent.
- `AIM` cycles targets with `NEXT`/`PREV` or moves a free cursor with `MANUAL`; the status line shows `RANGE = n`. **[S]**
- Bows fire twice per turn.
- High-level fighters get 2 attacks every other turn.
- Fighters "sweep": against several weak enemies they get one blow at each (`084`: "OCTAVIANUS SWEEPS"). **[S]**

### 6.7 Damage, dying and morale

- At 0 HP a character is down and loses 1 HP per round until bandaged; at -10 they die. `BANDAGE` takes another character's action. **[U]**, consistent with the manual's "dying" rule for when `BANDAGE` appears **[M]**.
- A spellcaster damaged before the spell goes off loses it. Wands and other items cannot be interrupted. **[U]**
- NPCs and monsters have morale and may run or surrender. **[M]** Thresholds are not documented.
- Monster AI was not established by any verified source.

### 6.8 After the fight

Experience screen, then a treasure screen where characters `TAKE` items and money, `POOL`/`SHARE` coins, and can detect magic. **[M]**, **[S]**

---

## 7. Magic

### 7.1 Memorising

**[M]**

- A spell is used up when cast and must be memorised again.
- Magic-users need the spell in their spell book and can `SCRIBE` new ones from scrolls. Clerics pray and need no book.
- Memorising needs rest: at least 4 hours for any spells, 6 hours if any are 3rd level, plus 15 game minutes per spell level.
- Spells are learned one at a time in the order chosen. If the rest is interrupted, only the completed ones are kept. Example: two Magic Missiles and one Invisibility take 4 h + 1 h; interrupted at 4 h 15 min, the caster has one Magic Missile.
- Natural healing is 1 HP per 24 uninterrupted hours.
- Random encounters can interrupt rest.

Spell slots per level were not verified; start from the AD&D 1st edition tables (cleric bonus spells for high wisdom apply, and the clue book recommends wisdom 17+ **[M]**).

### 7.2 Spell lists

From the journal's appendix. Confidence is medium: the scan text has a gap in the magic-user level-1 list, and the three spells marked * come from a secondary site.

| Class and level | Spells |
|---|---|
| Cleric 1 | Bless/Curse, Cure/Cause Light Wounds, Detect Magic, Protection from Evil/Good, Resist Cold* |
| Cleric 2 | Find Traps, Hold Person, Resist Fire, Silence 15' Radius, Slow Poison, Snake Charm, Spiritual Hammer |
| Cleric 3 | Animate Dead, Cure/Cause Blindness, Cure/Cause Disease, Dispel Magic, Prayer, Remove/Bestow Curse |
| Magic-user 1 | Burning Hands, Charm Person, Detect Magic, Enlarge/Reduce, Friends, Magic Missile, Protection from Evil/Good, Read Magic*, Shield*, Shocking Grasp, Sleep |
| Magic-user 2 | Detect Invisibility, Invisibility, Knock, Mirror Image, Ray of Enfeeblement, Stinking Cloud, Strength |
| Magic-user 3 | Blink, Dispel Magic, Fireball, Haste, Hold Person, Invisibility 10' Radius, Lightning Bolt, Protection from Evil/Good 10' Radius, Protection from Normal Missiles, Slow |

One source counts 31 magic-user and 24 cleric spells, counting reversible spells separately. **[U]**

### 7.3 Spell parameters

The clue book has a chart of range, duration and where each spell may be cast: E = camp or the adventure menu, C = combat, T = treasure screen, D = at a door. **[M]** Ranges are in combat squares.

| Spell | Range | Duration | Notes |
|---|---|---|---|
| Bless | 6 | 6 rounds | camp or combat; 5x5 area, skips anyone adjacent to an enemy **[U]** |
| Sleep | 3 + 1/level | 5 rounds/level | up to 16 weak targets, fewer with more hit dice, no save |
| Stinking Cloud | 3 | 1 round/level | 2x2 squares, lingers |
| Hold Person (cleric) | 6 | 4 + 1 round/level | |
| Hold Person (magic-user) | 12 | 2 rounds/level | |
| Fireball | 10 + 1/level | instant | 1d6 per level, save for half; hits friends too |
| Lightning Bolt | 4 + 1/level | instant | 1d6 per level, a line 4 or 6 squares long that rebounds off walls |

Fireball radius: the printed sources give 3 squares indoors and 2 outdoors. Later Gold Box manuals and player reports give the reverse. Check before coding. The rest of the chart needs reading from the page scan; the text extraction is garbled.

Area spells use the same targeting cursor as missiles (`045`, `143`). **[S]**

---

## 8. Town, quests and progression

### 8.1 Hub services

| Service | Behaviour | Source |
|---|---|---|
| Council clerk | lists open commissions, pays rewards, announces new ones. Commissions need not be accepted, and finishing one before hearing of it still pays. Several are open at once; over two dozen in total. | **[M]** |
| Training halls | one trainer per class; checks experience and gold | **[M]**, **[S]** `050` |
| Shops | weapons, armour, general goods, holy items, silver, jewellery; buy, sell, appraise; daytime only | **[M]**, **[U]** |
| Temples | healing and cures for a fee; all temples charge the same | **[M]**, **[U]** |
| Inn | safe rest for a fee (1 platinum reported) | **[U]** |
| Taverns | a random event on entry (rumour, pickpocket or brawl) and gambling | **[U]**, **[S]** `015` |
| Arena | duels for experience (100 x level reported), no treasure | **[U]** |
| Docks | boat travel; destinations unlock as areas are cleared | **[U]**, **[S]** `065` |
| Hirelings | NPCs join for a share of treasure and fill the two extra party slots; they have morale and act on their own in combat | **[M]**, **[S]** `054` |

### 8.2 Area design pattern

Each explorable block follows the same recipe, which is the part worth copying. **[M]**

- A one-paragraph introduction when the party enters.
- A handful of fixed encounters at set squares, often with a choice (attack, talk, bribe, sneak, lie).
- A random-encounter table that fires while walking and while resting.
- A clearing rule: all fixed encounters plus a quota of random ones (15 in the first district, 10 in others, or a specific boss fight). When met, random encounters stop for good and the clerk pays.
- Secrets: illusionary walls, secret doors, hidden treasure found with Search or Look.
- One or two links to neighbouring blocks.
- Optional role-play outcomes: letting captives go, disguises, passwords.

The original has about a dozen city areas, a multi-part final castle and three wilderness regions with around eight sites. **[M]** The area list and maps are in the clue book (linked in `reference/README.md`); they are not reproduced here.

Clearing counters are documented design intent, not confirmed in the game code.

### 8.3 Journal entries

The Adventurer's Journal holds 58 numbered journal entries and 23 tavern tales. The game prints "read journal entry N" instead of the text; maps and letters found in play are delivered this way. Some entries are fakes to catch players reading ahead. **[U]** for the counts.

**[P]** In a browser, show the entry in an overlay styled as a paper page and keep a "journal" screen of entries already unlocked.

### 8.4 Saving

Saving is only possible in camp (`ENCAMP` then `SAVE`). Ten slots, lettered A to J. **[M]**

---

## 9. Platform notes

- DOS: 8088 or better, 384K RAM for CGA, 512K for EGA, 640K for Tandy; about 1.75 MB installed; PC speaker or Tandy sound only. **[M]**, **[U]** for sound.
- Copy protection was a paper code wheel. **[M]** Omit it. On the C64 the prompt picks one of the 12 readable wheel words and one of 3 paths; the full decode is in `reference/c64/README.md`. **[C64]**
- A 5-line `POOL.CFG` holds graphics mode, sound mode, data path, save path and intro type. **[U]**
- Versions also exist for Commodore 64, Apple II, Amiga, Atari ST, Macintosh, PC-98 and NES. Their palettes, resolutions and layouts were not researched; the MobyGames gallery linked in `reference/README.md` covers them.
- The C64 version runs in VICE in this project. What has been observed there (controls, creation order, early-game flow, memory map, area wall format) is in `reference/c64/README.md`, tagged **[C64]** when cited here. One difference that matters for creation: the C64 rolls abilities before the class is picked, and offers only the classes the roll qualifies for. **[C64]**

---

## 10. Original data formats

Useful if you want an importer that reads a player's own copy of the game, or just as a proven data model.

### 10.1 File set (DOS)

Data is split by type into numbered archives: `GEO1-8` (maps), `ECL1-8` (event scripts), `WALLDEF1-8` (wall sets), `8X8D1-8` (8x8 tile graphics), `SPRIT1-8`, `CPIC1-8` (combat pictures), `MON*CHA/ITM/SPC` (monster stats, items, specials), `ITEM1-8`, plus `START.EXE` and `GAME.OVR`. **[U]** The role given to each name is one source's interpretation.

### 10.2 DAX archive

**[R]**

```
u16 LE   headerLength
repeat headerLength / 9 times:
    u8   blockId
    u32  offset        relative to end of header (headerLength + 2)
    u16  rawSize
    u16  compressedSize
then the block data
```

Blocks are run-length encoded with a signed count byte `n`:

- `n >= 0`: copy the next `n + 1` bytes.
- `n < 0`: repeat the next byte `-n` times.
- An entry with `rawSize` 0 is stored uncompressed.

Guard against blocks that overrun the input. The Amiga `.dax` is a different big-endian format, and the C64 stores maps as plain PRG files.

### 10.3 GEO map block

**[R]** A decoded block is 0x402 bytes: a 2-byte prefix, then four 256-byte planes over the 16x16 grid. Index = `x + (y << 4)`, origin top-left, y increasing southward.

| Plane | Offset | Contents |
|---|---|---|
| 0 | 2 | wall type: north in the high nibble, east in the low |
| 1 | 258 | wall type: south in the high nibble, west in the low |
| 2 | 514 | event byte: low 7 bits are the event id; bit 7 reported as "roofed/indoor" **[U]** |
| 3 | 770 | doors, 2 bits per side: N bits 0-1, E 2-3, S 4-5, W 6-7. 0 = open, 1 = door, 2 = locked, 3 = wizard-locked |

Each wall is stored twice, once from each side, so the two sides can differ. One analysis found the two copies agree on 99.1% of shared edges.

### 10.4 Scripts

Events are bytecode ("ECL") stored per area. A script block in the sequel's engine is 0x1E00 bytes. **[R]** The instruction set was not documented by any verified source; Gold Box Explorer and Gold Box Companion both contain decoders.

### 10.5 Characters and saves

coab documents a 0x11D-byte Pool of Radiance character record with named offsets (`PoolRadPlayer.cs`). The `wish` project maps the DOS `SAVGAM<slot>.DAT` save field by field, including the commission ledger. **[R]**, **[U]**

---

## 11. Proposed browser architecture

All of this section is **[P]**.

### 11.1 Rendering

- One `<canvas>` with a 320x200 backing buffer. Scale with CSS `image-rendering: pixelated` at integer multiples; optional 1.2 vertical stretch.
- A cell-grid text layer: `drawText(col, row, string, colourIndex)`.
- A frame drawer that takes a list of rectangles in cell units and places studs at junctions.
- Indexed-colour sprites (16 colours) so combat icons can be recoloured by palette swap, as the original icon editor does.
- Three layout presets taken from section 2: exploration, combat, full-screen.

### 11.2 State machine

```
Title → PartyBuild → Explore3D ⇄ AreaMap
                        ⇅            
                     Wilderness
Explore3D / Wilderness → Event → (Encounter → Combat → Treasure) → back
Explore3D / Wilderness → Camp (save, magic, rest, view)
Explore3D → Shop / Temple / Training / Council / Tavern
any → CharacterSheet / Items / Spells (modal)
```

Each state owns its menu line and a key handler. Menus are data: `{label, hotkey, enabledWhen, action}`, with hidden-when-unusable behaviour.

### 11.3 Data model

Keep the original's edge-based walls; it is compact and makes illusionary walls and one-way doors trivial.

```jsonc
// area.json
{
  "id": "district-1", "size": [16, 16], "wallSet": "ruins-a",
  "ceiling": 11, "floor": 6, "areaMapAllowed": true,
  "walls":  [/* 256 × {n,e,s,w}: wall type 0-15 */],
  "doors":  [/* 256 × {n,e,s,w}: 0 none, 1 door, 2 locked, 3 wizard-locked */],
  "block":  [/* 256 × {n,e,s,w}: passable? independent of wall art */],
  "events": [/* 256 × event id or 0 */],
  "indoor": [/* 256 × bool */],
  "randomEncounters": { "table": "district-1", "quota": 15, "chancePerStep": 0.03 },
  "clearWhen": ["event:boss-defeated", "quota"]
}
```

- Replace ECL bytecode with declarative event scripts: a list of steps such as `text`, `picture`, `choice`, `encounter`, `giveItem`, `setFlag`, `ifFlag`, `teleport`, `journal`.
- Monsters, items, spells, classes and races as JSON tables so the rules engine has no hard-coded content.
- A `rules/` module with pure functions: `toHit(attacker, defender, facing)`, `initiative(combatant, rng)`, `movementAllowance(character)`, `memorisationTime(spells)`, `fleeChance(character, enemies)`. Pure functions make the manual's worked examples directly usable as unit tests.
- One seeded random-number generator passed everywhere, so fights can be replayed in tests.

### 11.4 Combat engine

- Grid of tiles with `blocksMove` and `blocksSight`; build the battlefield from the 3-D map around the party (walls near the party become wall tiles) or from an outdoor template.
- Per-round: roll order, then step through combatants. Track per-defender "attackers this round" to resolve front and rear.
- Bresenham line for line of sight; a second pass for lightning-bolt rebound.
- Area templates as tile masks (2x2 cloud, radius-2 and radius-3 discs, line).
- Monster AI is unspecified in the sources, so design it: approach nearest, prefer wounded or rear targets, casters stay back, flee below a morale threshold.

### 11.5 Persistence and input

- Save to IndexedDB with ten named slots; allow saving only in camp if you want the original tension, or anywhere as an option.
- Export and import a save as a JSON file.
- Keyboard first, with mouse and touch layered on.

### 11.6 Suggested build order

1. Canvas, palette, font, frame, the three layouts with placeholder content.
2. 3-D view on one hand-made 16x16 area, with movement, clock and area map.
3. Character creation and character sheet.
4. Combat on an empty field: movement, melee, initiative, facing.
5. Ranged attacks, spells, area effects, morale, fleeing.
6. Camp: rest, memorise, heal, save.
7. Events, encounters, parlay, treasure.
8. Town services and the commission ledger.
9. Wilderness travel.
10. Content.

---

## 12. Sources

Primary documents:

- Rule book: https://www.mocagh.org/ssi/pool-manual.pdf (UK printing: https://www.mocagh.org/ssi/pooluk-manual.pdf)
- Rule book, Adventurer's Journal, clue book and PC reference card, 600 PPI scans: https://archive.org/details/pool-of-radiance-docs
- Clue book: https://archive.org/details/Pool_of_Radiance_Clue_Book
- Adventurer's Journal text: https://archive.org/stream/ssi-pool-of-radiance-a2-v1.1-ph/components/pool%20of%20radiance%20adventurers%20journal_djvu.txt

Reverse engineering:

- Gold Box Explorer (MIT licence; DAX, GEO, wall set, ECL and image decoders): https://github.com/bsimser/Gold-Box-Explorer
- coab, a C# reimplementation of the sequel *Curse of the Azure Bonds*; no licence stated, dormant since 2013: https://github.com/simeonpilgrim/coab
- wish-goldbox (Python decoders for C64, DOS and Amiga data): https://wish-goldbox.readthedocs.io/en/latest/api/generated/goldbox.html
- Gold Box Companion (format notes, DAX and ECL dump tools): https://gbc.zorbus.net/
- A reconstruction of the DOS game's source by "Talonius", announced November 2026: https://github.com/talonius . This is the only source-level reference for Pool of Radiance itself and the best place to settle the open questions below. Its existence was confirmed; its contents were not inspected, it has had no independent review, and it is reverse-engineered from a copyrighted program, so use it to learn behaviour rather than to copy code.

Secondary:

- CRPG Addict play-through (source of the native screenshots): https://crpgaddict.blogspot.com/2011/05/game-57-pool-of-radiance-1988.html
- DOS Days technical page: https://dosdays.co.uk/topics/Games/game_poolrad.php
- Development history: https://www.filfre.net/?p=2297
- GameBanshee walkthrough: https://gamebanshee.com/poolofradiance/walkthrough/civilizeddistrict.php

The research run fetched 21 sources, extracted 85 claims and put the 25 most important through three-way adversarial verification; all 25 held (two by a 2-1 vote: the spell lists, and one bundle covering menus and rest timing). Layout measurements were made afterwards from the screenshots.

---

## 13. What is still unknown

| Gap | Best way to close it |
|---|---|
| 3-D view geometry: number of depth steps, slice sizes, how `WALLDEF` maps 8x8 tiles to wall pieces | Gold Box Explorer's wall-set decoder; measure from `025`, `026`, `044`, `114` |
| Area view appearance | capture one in DOSBox, or MobyGames |
| Wilderness tile size and map format | wish-goldbox `SQRDATA` notes |
| Large-monster icon footprints | measure more combat captures |
| THAC0 above level 1, saving throws, thief skills, turn undead, spell slots | journal page scans, then the Talonius source (level-1 THAC0 was read off the C64) |
| First-level hit points of multi-class characters (cleric/fighters came out low) | more C64 samples; the PC fan FAQ in `reference/Exhaustive-Game-Information/` |
| Initiative dice, rear-attack modifier, natural 1 and 20, backstab to-hit bonus | Talonius source |
| Fireball radius indoors versus outdoors | Talonius source, or test in DOSBox |
| Monster AI and morale thresholds | Talonius source |
| ECL instruction set | Gold Box Explorer and Gold Box Companion ECL tools |
| Shop prices, training fees, temple fees | journal scans; capture in DOSBox |
| Prime-requisite bonus threshold and size | Talonius source |
| Other platforms' graphics | MobyGames gallery |

Most rules here describe what SSI printed, not what the program was verified to do. Where the two are known or suspected to differ (Fireball radius, backstab reliability, the 15+ prime requisite, clearing counters), the text says so.
