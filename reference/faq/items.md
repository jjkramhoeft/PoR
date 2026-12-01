> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

## 9 - Items

### 9.1 - Item Basic Mechanics

Standard coin valuation is as follows:

```text
10 copper pieces (cp)   = 1 silver piece
20 silver pieces (sp)   = 1 gold piece
 2 electrum pieces (ep) = 1 gold piece
 1 platinum pieces (pp) = 5 gold pieces
```

Whenever you are asked for gold, platinum is always acceptable.  The converse is not necessarily true.

A quick way to exchange a large number of low-value coins is to go to a shop, pool all your money, then buy something cheap like a stack of arrows.

Gems and jewelry have random values, and must be individually appraised in a shop.  You should sell immediately at full value; otherwise, they will go to regular inventory slots and subsequently only sell at half value.

```text
To determine the value of a gem, roll 1d100:
  Roll  Gold Value
  1-25          10  A gem sells for an average of 275 gold.
 26-50          50
 51-70         100
 71-90         500
 91-99        1000
   100        5000

To determine the value of a piece of jewelry, roll 1d100:
  Roll  Gold Value
  1-10   100-  999  The game will pick any integer in the indicated range, not
 11-20   200- 1199    just nice even multiples of 100 or 1000.  Yes, you are
 21-40   300- 1799    deprived of 1 gold of maximum value.  Also, if you sell,
 41-50   500- 2999    you lose any gold that cannot be converted into platinum.
 51-70  1000- 5999  A piece of jewelry sells for an average of ~2910 gold.
 71-90  2000- 7999
91-100  2000-11999
```

10 coins (or gems, or pieces of jewelry) weigh 1 pound.  (Those coins are heavy!  They get lighter in later editions.)

Items do not have fully consistent attributes in the Gold Box games.  There are many cases of almost identical items that are slightly different, most often in value.  You'll notice this if you collect equipment from monsters and try to sell it -- monster equipment is worth much less than shop equipment.  For that reason a fully comprehensive description of each item is not given below.

Armor and weapons are based on "Armour & Weapons" by Charles John ffoulkes (1909); yes that's a "ff", you find that in medieval English names. Historiography has progressed in the century-plus since then.

Inventory items have a standard value that shops appraise them at.  If you sell any item to a shop, the usual offer is half its value; arrows or bolts sell at 5% of value.

Items have a weight measured in coins.  An item is considered:\
\* light if it is less than 2.5 pounds\
\* medium if it is 2.5 pounds to 25.5 pounds\
\* heavy if it is more than 25.5 pounds

Most magical items can be readily identified as magical with the Detect Magic spell, and their properties can often be deduced by the effect on your visible statistics, but the only way to formally identify most of them is to pay a shop to do so, which costs 200 gold.  Magical scrolls may be formally identified with the Read Magic spell.

Magical items are worth multiples of 400 experience, varying with the item. Items that have a plus are worth 400 XP per magical plus, and Bracers of Defense are worth 400 XP per point of AC they grant.  Money is worth:

```text
      Type  Experience
    copper       0.005  This experience gets divided by the number of people
    silver        0.05    in your party and rounded down.
  electrum         0.5
      gold           1
  platinum           5
       gem         250
   jewelry        2200
```

#### 9.2.1 - Basic Weapons

The table below describes standard weaponry you can buy.

\#: base item ID. "Name": if you find a "Heavy Crossbow", in your characters' hands it actually functions as a Fine Composite Long Bow. "Weight (coins)": any fractions are rounded down.  Note that most weapons in D&D 1E/2E weigh FAR more than their real-life versions. "Value (gold)": what a shop will think it is worth when it is buying it from you, which is not quite the same as what you can buy it for. "H": hands needed to equip the item.  (Bastard swords are always two-handed in this game.) "T": damage type: B for bashing, P for piercing, S for slashing.  Some monsters may take reduced damage from specific damage types; the most common case is skeletons taking half damage from P or S weapons.  Some of these also don't make much sense (all of them P and S getting reversed); the only case where that makes any difference is against a Juju Zombie.  The game does not support having more than one damage type, which in real life was why many of these weapons even existed. "Damage v. S/M": damage weapon does against Small or Medium opponents (default) "Damage v. L+": damage weapon does against Large or larger opponents (either defined as Large in tabletop, or has an icon that is 2 tiles tall) "Thrown Range": this weapon may also be thrown; ranges are short/medium/long.

```text
MELEE WEAPONS              Weight  Value        Damage  Damage
  # Name                  (coins) (gold)  H  T  v. S/M   v. L+  Thrown Range
  1 Battle Axe                 75      5  1  P     1d8     1d8
  2 Hand Axe                   50      1  1  S     1d6     1d4  1/2/3
  3 Bardiche                  125      7  2  S     2d4     3d4
  4 Bec De Corbin             100      6  2  S     1d8     1d6
  5 Bill-Guisarme             150      6  2  S     2d4    1d10
  6 Bo Stick                   15      1  1  B     1d6     1d3
  7 Club                       30      1  1  B     1d6     1d3  1/2/3
  8 Dagger                     10      2  1  P     1d4     1d3
 10 Fauchard                   60      3  2  S     1d6     1d8
 11 Fauchard-Fork              80      8  2  S     1d8    1d10
 12 Flail                     150      3  1  B   1d6+1     2d4
 13 Military Fork              75      4  2  S     1d8     2d4
 14 Glaive                     75      6  2  S     1d6    1d10
 15 Glaive-Guisarme           100     10  2  S     2d4     2d6
 16 Guisarme                   80      5  2  S     2d4     1d8
 17 Guisarme-Voulge           150      7  2  S     2d4     2d4
 18 Halberd                   175      9  2  S    1d10     2d6
 19 Lucern Hammer             150      7  2  P     2d4     1d6
 20 Hammer                     50      1  1  B   1d4+1     1d4  1/2/3
 22 Jo Stick                   40      1  1  B     1d6     1d4
 23 Mace                      100      8  1  B   1d6+1     1d6
 24 Morning Star              125      5  1  B     2d4   1d6+1
 25 Partisan                   80     10  2  S     1d6   1d6+1
 26 Military Pick              60      8  1  P   1d6+1     2d4
 27 Awl Pike                   80      3  2  P     1d6    1d12
 29 Ranseur                    50      4  2  S     2d4     2d4
 30 Scimitar                   40     15  1  S     1d8     1d8
 31 Spear                      50      1  2  P     1d6     1d8  1/2/3
 32 Spetum                     50      3  2  S   1d6+1     2d6
 33 Quarter Staff              50      1  2  B     1d6     1d6
 34 Bastard Sword             100     25  2  S     2d4     2d8
 35 Broad Sword                75     10  1  S     2d4   1d6+1
 36 Long Sword                 60     15  1  S     1d8    1d12
 37 Short Sword                35      8  1  S     1d6     1d8
 38 Two-Handed Sword          250     30  2  S    1d10     3d6
 39 Trident                    50      4  1  S   1d6+1     3d4
 40 Voulge                    125      2  2  S     2d4     2d4

For the below, "Range" gives how far short, medium, and long range are; "RoF"
is rate of fire (number of missiles that can be launched per round).  Notes:
* Holy water only works against vulnerable enemies (i.e., undead).
* Flasks of Oil inflict untyped damage, not fire damage.
* The tabletop version does not define launcher weights.
* Boulders require Strength 19 to use.  (I don't think Large Boulders actually
  exist anywhere, which is why I don't know how much they weigh.)
LAUNCHERS                  Weight  Value        Damage  Damage
  # Name                  (coins) (gold)  H  T  v. S/M   v. L+   Range    RoF
 41 Composite Long Bow         80    100  2  shoots arrows       7/14/21  2
 42 Composite Short Bow        50     75  2  shoots arrows       6/12/18  2
 43 Long Bow                  100     60  2  shoots arrows       7/14/21  2
 44 Short Bow                  50     15  2  shoots arrows       5/10/15  2
 45 Fine Composite Long Bow    60  25000  2  shoots arrows w/Str 6/12/19  2
 46 Light Crossbow             50     12  2  shoots quarrels     6/12/18  1
 47 Sling                       2      0  1  B   1d4+1   1d6+1   6/12/20  1
AMMUNITION
 28 Quarrel                     0.15   0  0  P     1d4     1d4
 73 Arrow                       0.4    0  0  S     1d6     1d6
THROWN WEAPONS
  9 Dart                        0.5    0  1  P     1d3     1d2   1/2/5    3
 21 Javelin                    10      0  1  P     1d6     1d6   2/4/6    1
 85 Holy Water Vial            10     25  1  S     1d6     1d6   1/2/3    1
 86 Flask of Oil               30      1  1  S     2d6     2d6   1/2/3    1
 87 Boulder                  4500      0  2  B   1d8+8   1d8+8   3/6/9    1
 88 Large Boulder               ?      ?  2  B  1d12+8  1d12+8   3/6/9    1

SILVER WEAPONS
These perform the same as their regular equivalents, except they can do damage
to some monsters immune to regular weapons.
                           Weight  Value        Damage  Damage
  # Name                  (coins) (gold)  H  T  v. S/M   v. L+
  8 Silver Dagger              10     20  1  P     1d4     1d3
 23 Silver Mace               100     80  1  B   1d6+1     1d6
 34 Silver Bastard Sword      100    250  2  S     2d4     2d8
 35 Silver Broad Sword         75    100  1  S     2d4   1d6+1
 36 Silver Long Sword          60    150  1  S     1d8    1d12
 37 Silver Short Sword         35     80  1  S     1d6     1d8
 38 Silver Two-Handed Sword   250    300  2  S    1d10     3d6

 28 Silver Quarrel              3     20  0  P     1d4     1d4
 73 Silver Arrow                0.5    1  0  S     1d6     1d6
```

#### 9.2.2 - Basic Armor

The table below describes standard armor you can buy.

\#: base item ID. "Name": note that "mail" here doesn't have the modern technical meaning of specifically armor made of linked rings.  By 1E rules, "plate armor" is different from "plate mail", and is too technologically advanced to exist. Sometimes you run into items called "plate armor", but they function as plate mail and not plate armor.  In later editions of the tabletop game or the Krynn Gold Xox games, plate armor is available, and is better than plate mail. "Weight (coins)": these numbers make more sense than the weapon numbers above. "Value (gold)": what a shop will think it is worth when it is buying it from you, which is not quite the same as what you can buy it for. "AC": bonus to Armor Class provided by wearing this. "Max Move": maximum normal movement while wearing this armor, if you are otherwise not heavily burdened. There is no functional difference between a Brass Mirror and a Silver Mirror. The holy symbols of Sune and Tempus have no function.

```text
BODY ARMOR                 Weight  Value       Max
  # Name                  (coins) (gold)  AC  Move
 50 Leather Armor             150      5   2    12
 51 Padded Armor              100      4   2    12 (supposed to be 9)
 52 Studded Leather Armor     200     15   3     9
 53 Ring Mail                 250     30   3     9
 54 Scale Mail                400     45   4     6
 55 Chain Mail                300     75   5     9
 56 Splint Mail               400     80   6     6
 57 Banded Mail               350     90   6     9
 58 Plate Mail                450    400   7     6
HELD IN OFF-HAND
 59 Shield                    100     15   1
 71 Brass Mirror               10     10   0  can reflect/stop gaze attacks
 71 Silver Mirror              10     20   0  can reflect/stop gaze attacks
 71 Wooden Holy Symbol of Tyr  30      1   0  can stop vampire gaze attacks

FANCY BODY ARMOR (these don't accomplish anything additional)
 55 Silver Chain Mail         300    750   5     9
 58 Silver Plate Mail         450   4000   7     6
```

#### 9.2.3 - Other Items

Other base items in this game have the following base item IDs:

```text
  # Name
 61 Magic-User Scroll
 62 Clerical Scroll
 63 Gauntlets of Ogre Power
 67 Cloak (non-Displacement)
 68 Boots
 69 Ring (non-Protection)
 70 [lots of different items are this]
 71 Holy Symbol [of Sune/Tempus/Tyr] or Potion (non-Giant-Strength)
 72 [lots of different items are this]
 74 Leather Holy Symbol [of Bane]
 75 Brass Key
 76 Cursed Necklace
 77 Bracers
 78 Wand (non-Magic-Missiles)
 79 Wand of Magic Missiles
 82 Efreeti Bottle
 84 Potion of Giant Strength
 87 Boulder
 88 Large Boulder (not used anywhere as far as I know)
 90 Ring of Feather Falling
 91 Pass
 92 Cloak of Displacement (separate from other cloaks as it provides AC)
 93 Ring of Protection (separate from other rings as it provides AC)
```

### 9.3 - Magic Items

Standard magical melee weapons and thrown weapons add their magical bonus both both to hit and to damage.  Bows and crossbows also do the same (they only add to hit starting in Secret of the Silver Blades); arrows and bolts add their magical bonus only to damage.

Standard magical armor add their plus as a bonus to Armor Class when worn, and if its base armor type decreases movement, the magical version increases net movement by 3.

```text
Magical scrolls come in both clerical and magic-user types.    Spellcasting
from a scroll is instantaneous, and have an effective spell level of whichever
is higher of either 6, or the minimum class level needed to cast the spell plus
1.  (So in Pool of Radiance, it will always be 6.)
```

Magic-user spells may be permanently learned from the scroll, which consumes that use of the spell.  In later games, thieves of at least level 10 may attempt to use such scrolls.

Clerical spells include Restoration, which in this game may only be cast from scrolls.  This will restore lost levels to a character that has been drained by level-draining undead, but you will still lose any progress towards the next level.

Magical wands start with a defined number of charges if not random, often less than the 80+1d20 you would find in the tabletop game.  In general, charged items in the tabletop game are far more useful than they are in CRPGs; regular spellcasting is much faster and stronger than it is supposed to be.

If using a magical item that is not a scroll, it has an effective spell level of 12.

You may not equip more than two magical rings at once.

Other magical items include:

Bag of Holding -- If equipped, causes all coins and unequipped items to have no weight, with an upper limit of 5000 coins of extra carrying capacity.  It may take multiple pick up attempts to actually pick up this extra weight (which is a bug).  (This is equivalent to the type the DMG says you get on a roll of 31...70.) Bracers of Defense ("Bracers AC #") -- These do not count as armor and will not stack with it, but will set base Armor Class to the indicated number.  It's generally the defensive equipment of choice on thieves and pure magic-users. Cloak of Displacement -- Grants a -2 bonus to Armor Class; the first physical attack per combat will automatically miss.  Also grants a +2 bonus to saving throws if found as a random item; the one guarded by the basilisk in Mendor's Library doesn't.  (If Dispel Magic is cast upon the wearer, you may need to unequip and re-equip the cloak for it to work again.) Cloak of Elvenkind -- This makes the wearer invisible 95% of the time; this is checked every minute, and if the roll succeeds the wearer is granted invisibility for 1 minute.  (In the tabletop version, you must be outside, and the quality of the invisibility depends upon terrain.) Cursed Necklace -- This penalizes both AC and all saving throws by 5.  This is bad for actual gameplay, but fantastic for experiments. Dust of Disappearance -- This will make invisible:\
\* out of combat: the entire party for (2d10) \* 10 minutes\
\* in combat: up to 4 creatures at range 1 for (1d10 + 10) \* 10 minutes This is a special form of invisibility that is not dispelled by attacking or spellcasting, nor does the ability to see invisible work on it.  Yes, it is very powerful -- there is a reason this does not exist at all in Gold Box games later than Curse of the Azure Bonds.  This effect is described in "D"isplay as "invisible", which differs from the normal "invisibility". Efreeti Bottle -- The efreeti in this bottle will emerge to help you fight against the vampire in the Valhingen Graveyard when you first encounter it. Gauntlets of Ogre Power -- Wearing this raises Strength to 18(00). Javelin of Lightning -- This single-shot consumable creates a lightning bolt that does 20+1d6 electrical damage.  This acts like the magic-user spell, but with a range of 9, and the bolt only travels 3 squares. Keoghtum's Ointment -- A jar of this has 5 applications, each of which will restores 8+1d4 hit points of damage and cure disease.  (The tabletop version of "Keoghtom's" ointment also neutralizes poison.  The Gold Box version seems to convert poisoned characters to outright dead ones.  I don't think that's the intended meaning of "neutralize".) Long Sword +2 Flame Tongue -- This is supposed to do extra damage against creatures that use cold, birds, undead, or fire-vulnerable creatures, but it doesn't.  It also should prevent trolls from regenerating, but that doesn't happen either (and it doesn't do extra damage against those as it should). So this is just a Long Sword +2. Manual of Bodily Health -- Using this book consumes it; after 24 hours, the user will start to train over the course of one month (always 30 days in the Forgotten Realms).  At the end, +1 permanent Constitution is gained.  An attempt to adjust hit points is made, but that function has several bugs. Unlike the tabletop game, you may benefit from such an item more than once, and you can in fact use and benefit from several at once.  This is the only way to permanently gain base statistics in any of the Gold Box games (without exploiting transfer bugs). Necklace of Missiles -- shoots range 7 fireballs (as the 3rd-level magic-user spell) that do (1d3 \* 2 + 1)d6 damage.  Normally, this only has several charges; if you find this as a random magical item, it typically has 20. (This is closest to the type rolled on 9...12 in the DMG.) Potion of Extra Healing -- has three doses, each of which restores 1d8 hit points of damage; internally identical to casting Cure Light Wounds. Potion of Giant Strength -- grants frost giant (21) Strength for 4+1d4 turns (50-80 minutes), which confers the ability to throw boulders. Potion of Healing -- restores 2d4+2 hit points of damage. Potion of Speed -- acts as a Haste spell that lasts for 5d4 rounds: removes any Slow effect, and doubles movement and number of physical attacks, at the cost of magically aging the user by 1 year. Ring of Feather Falling -- prevents falling damage.  Or at least it is supposed to; it doesn't actually prevent damage from falls that I have seen. Ring of Fire Resistance -- grants a +4 bonus to saving throws against fire, and subtracts 2 (minimum 1) from each die of damage. Ring of Invisibility -- this casts the Invisibility spell on the wearer when equipped, at the end of every round of combat.  This is unlimited, but the invisibility effect lasts only for 1 minute every time. Ring of Protection -- this grants its bonus of the best ring: (1) to Armor Class if the wearer is not also wearing magical armor; (2) to all saving throws.  The second effect is not present on most Rings of Protection; the only one I know of where this actually works is the one carried by the THEURGIST (#110).  (The saving throw bonus becomes more common in later Gold Box games.) Sling of Seeking +2 -- this grants its bonus both to hit and to damage. Wand of Fireballs -- shoots fireballs (as the 3rd-level magic-user spell) which which do 6d6 damage.  (The saving throw should be vs. rod/staff/wand, but is vs. spell.) Wand of Lightning (Bolt) -- shoots lightning bolts (as the 3rd-level magic-user spell) which do 6d6 damage.  (The saving throw should be vs. rod/staff/wand, but is vs. spell.) Wand of Magic Missiles -- shoots 2 magic missiles (as the 1st-level magic-user spell), which do 2d4+2 damage at range 12 to a single target (and aren't blocked by the Shield spell). Wand of Paralyzation -- attempts to hold any single monster (range 6) for 5d4 rounds; a saving throw vs. paralyzation negates.  (The DMG says to use rod/ staff/wand.)

Magical treasure is also worth experience.  Any magical item with a plus is worth 400 XP per plus.  Other cases:\
\* Bracers or Cloaks of Displacement count as +1 per point of AC they grant;\
\* Minuses do not count against you;\
\* A stack of ammunition counts as a single item;\
\* Scrolls count usually count as +1 (always if randomly generated), sometimes +2;\
\* Miscellaneous magical items usually count as +1 (always if randomly generated), but can be higher (some placed wands count as +10).

### 9.4 - Random Magical Items

Here's how random magical generation works in v1.3 (it's known to work differently in v1.0, or in any other Gold Box game):

Roll 1d100 for item type:

```text
* Item type 1...60: weapon/armor.  Roll 1d100 for weapon/armor type, then roll
  1d20 for plus: 1...14 is +1, 15...19 is +2, 20 is +3.
  * Weapon/armor type 1...20, 22...44, 46...47, or 50...59: weapon or armor of
    this specific type (see section 9.2 for which one).  Darts are generated
    in stacks of 5, bolts in stacks of 10, anything else is singular.
  * Weapon/armor type 21: javelin.  Roll 1d5 for javelin type:
    * Javelin type 1...4: magical regular Javelin
    * Javelin type 5: should be a Javelin of Lightning, but it looks like there
      was a typo in the source here; you'll instead get a buggy item with
      hard-to-predict name and behavior.
  * Weapon/armor type 45: this normally would be a Fine Composite Long Bow, but
    this is special-cased so you can't actually get a magical one; this is
    replaced by a Shield (which is also possible in the generic list).
  * Weapon/armor type 60...90: sword.  Roll 1d10 (all of these are also in
    the above generic list):
    * Sword type 1...4: Long Sword
    * Sword type 5...7: Broad Sword
    * Sword type 8: Bastard Sword
    * Sword type 9: Short Sword
    * Sword type 10: Two-Handed Sword
  * Weapon/armor type 91...94: Arrows, in a stack of 10
  * Weapon/armor type 95...97: Ring of Protection.  Only provides an AC bonus
    and not also a saving throw bonus.
  * Weapon/armor type 98...100: Bracers of Defense.  The magical plus is
    converted here to AC 6 (70%), AC 4 (25%), or AC 2 (5%).
  * Weapon/armor type 48...49: Not handled in the code; this results in an item
    with no name that does nothing.
* Item type 61...85: Magic-user scroll.  Roll 1d3 for number of spells, then
  for each spell roll 1d3 for spell level.  Spells of the same level have equal
  probability.  Always worth 400 XP.
* Item type 86...92: Clerical scroll.  Roll 1d3 for number of spells, the
  for each spell roll 1d3 for spell level; Restoration is not possible.  Spells
  of the same level have equal probability.  Always worth 400 XP.
* Item type 93...98: (technically 91...98, but 91...92 are trapped by the
  above) Miscellaneous item.  Except as noted, any item generated either here
  or in the 99...100 roll is worth 400 XP.
  * Miscellaneous item type 1...7: Non-Giant-Strength potion.  Roll 1d11 for
    type:
    * Potion type 1...5: Potion of Healing
    * Potion type 6...8: Potion of Extra Healing
    * Potion type 9: Potion of Speed
    * Potion type 10: Keoghtum's Ointment (5 applications), only possible here
    * Potion type 11: buggy item with hard-to-predict name and behavior
  * Miscellaneous item type 8...9: Other item.  Roll 1d10 for type:
    * Other item type 1...7: Necklace of Missiles (20 charges)
    * Other item type 8...10: Bag of Holding, only possible here
  * Miscellaneous item type 10: Potion of Giant Strength
  * Miscellaneous item type 11...12: Non-Magic-Missile wand.  Roll 1d3+1 for
    type:
    * Wand type 1: Wand of Lightning (can't get here: can't roll 1 on 1d3+1)
    * Wand type 2: Wand of Paralyzation (20 charges)
    * Wand type 3: Wand of Fireballs (20 charges), only possible here
    * Wand type 4: buggy item with hard-to-predict name and behavior
  * Miscellaneous item type 13...14: Wand of Magic Missiles (30 charges)
  * Miscellaneous item type 15: Cloak of Displacement, worth 800 XP; also
    provides a +2 bonus to all saving throws, unlike non-random Cloaks of
    Displacement.
  * Miscellaneous item type 16: Cloak of Elvenkind, only possible here
* Type type 99...100: Non-Protection ring.  Roll 1d10 for type:
  * Ring type 1: Ring of Feather Falling
  * Ring type 2...6: Ring of Fire Resistance
  * Ring type 7...10: Ring of Invisibility, only possible here
```

### 9.5 - Summary of Locations with Magic Items

Here is a checklist of noteworthy magical items you may find in the game, by location.  Numbers indicate locations on the corresponding maps.  This is not comprehensive for sake of brevity; check the maps' notes for more details.

Civilized Area (New Phlan) Once you become strong enough, and are about to be rewarded for completing a commission (and you don't mind being a murderhobo), you can fight the city guards for magical items, then get the mission reward to negate anger: 4TH LVL FIGHTER (#41): Long Sword +1, Chain Mail +1 6TH LVL FIGHTER (#75): Two-Handed Sword +2, Chain Mail +1, Javelin of Lightning 7TH LVL CLERIC (#83): Mace +2, Banded Mail +2 8TH LVL FIGHTER (#85): Two-Handed Sword +2, Plate Mail +2, Ring of Protection +3 LEVEL 3 MU (#94): Wand of Magic Missiles (67 charges)

```text
The Slums
1 - Clerical Scroll (Cure Light Wounds, Cure Light Wounds)
2 - Leather Armor +1
3 - 1 random magic item
5 - Short Bow +1, 20 Arrows +1
6 - Bracers AC 6
9 - 3 Broad Swords +1, Chain Mail +1, Flail +1
10 - Ring of Protection +1, Short Bow +1
12 - Short Bow +1, 20 Arrows +1
16 - Shield +1, Magic-User Scroll (Magic Missile)
20 - 3 random magic items

Sokal Keep
15 - Hammer +1
17 - Shield +1, Long Sword +1, Chain Mail +1, Mace +2

Kuto's Well
22 - Banded Mail +1, Quarter Staff +1, Bracers AC 4
```

Kuto's Well Catacombs 12 - Long Sword +1

Mendor's Library 5 - Potion of Giant Strength, Cloak of Displacement, Clerical Scroll (Restoration, Restoration) 8 - 3 Potions of Extra Healing 13 - Manual of Bodily Health

```text
Podal Plaza
2 - 2 Long Swords +1

Cadorna Textile House
18 - Magic-User Scroll (Reduce, Detect Invisibility, Fireball),
     Magic-User Scroll (Burning Hands, Mirror Image, Blink)
21 - Gauntlets of Ogre Power (wherever you get the box opened; it is possible
     to exploit a bug to get this more than once)

Kovel Mansion
9 - Short Sword +2, Leather Armor +4
12 - Magic-User Scroll (Fireball, Haste, Hold Person),
     Magic-User Scroll (Blink, Ray of Enfeeblement, Slow),
     Clerical Scroll (Hold Person, Cure Blindness, Bestow Curse),
     Clerical Scroll (Prayer, Remove Curse, Animate Dead),
     Magic-User Scroll (Reduce, Detect Invisibility, Fireball),
     Magic-User Scroll (Burning Hands, Mirror Image, Blink)
14 - Shield +2, Chain Mail +1
```

Wealthy Area 3 - Potion of Extra Healing, Ring of Feather Falling, Clerical Scroll (Animate Dead, Cure Blindness)

```text
Temple of Bane
1 - Clerical Scroll (Animate Dead, Cause Disease, Prayer),
    Magic-User Scroll (Fireball, Ray of Enfeeblement, Stinking Cloud)
2 - Potion of Giant Strength, Potion of Speed, Wand of Magic Missiles (20
     charges), Dust of Disappearance
```

Wilderness Lairs (all repeatable) Western Wilderness, Thri-Kreen Lair 13: 1 random magic item Eastern Wilderness, Wyvern Lair 2: 1 random magic item Eastern Wilderness, Giant Lizard Lair 8: 1 random magic item

Nomad Camp If you attack the nomads: Long Sword +2, Shield +1, Scale Mail +2, Dagger +2, Bracers AC 4 (says AC 2, actually is AC 4), Wand of Magic Missiles (50 charges) If you attack only the kobolds: Two-Handed Sword +2, Wand of Magic Missiles (35 charges)

```text
Kobold Caves
9 - 2 Two-Handed Swords +2
26 - 2 random magic items
27 - Magic-User Scroll (Charm Person, Protection from Evil, Strength),
     Magic-User Scroll (Friends, Invisibility, Protection from Normal Missiles)

Yarash's Pyramid
19 - 3 random magic items
20 - 3 random magic items
21 - 3 random magic items
25 - Bracers AC 4, Wand of Paralyzation (23 charges), Potion of Speed
```

Lizardman Keep P4, P5, P6 (three different locations) - Shield +2

Buccaneer Base The captain carries: Long Sword +4, Shield +2, Plate Mail +3

Zhentil Keep Outpost 5 - Gauntlets of Ogre Power, Plate Mail +2, Shield +1, 2 Rings of Fire Resistance, 3 Potions of Extra Healing, Javelin of Lightning, Bracers AC 3, Wand of Lightning (20 charges)

```text
Valhingen Graveyard
5 - 4 Clerical Scrolls (Restoration, Restoration)
8 - Wand of Lightning Bolt (3 charges), 2 Clerical Scrolls (Restoration,
    Restoration)
12 - Hammer +3, Sling of Seeking +2, Potion of Extra Healing,
     Clerical Scroll (Restoration, Restoration),
     Magic-User Scroll (Slow, Hold Person, Invisibility 10' Radius)
24 - Plate Mail +2, Long Sword +2 (lawful good), Ring of Fire Resistance,
     Shield +1, 4 Clerical Scrolls (Restoration, Restoration)
26 - Ring of Protection +2
28 - Wand of Magic Missiles (33 charges), Shield +1,
     5 Clerical Scrolls (Restoration, Restoration)

Stojanow Gate
2 - Ring of Protection +2
13 - 2 Rings of Protection +2

Valjevo Castle
10 - Mace +3, Plate Mail +1, Necklace of Missiles (6 charges)
11 - 2 Long Swords +3 (lawful evil)
14 - Long Sword +2 Flame Tongue
18 - Potion of Speed
```

Valjevo Castle Hedge Maze 1 - Bracers AC 3, Ring of Fire Resistance, Wand of Lightning (20 charges) 5 - Long Sword +5, Ring of Protection +3, Gauntlets of Ogre Power

```text
Valjevo Castle Inner Tower
7 - Wand of Lightning (56 charges)
8 - 12 Two-Handed Swords +2, 12 Plate Mails +2, 12 Rings of Protection +3
```
