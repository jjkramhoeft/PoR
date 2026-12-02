# New Phlan and its services

Milestone 8. The services are built as screens and event steps, and tried out in a small town in the test grounds; New Phlan itself comes with milestone 10. Code: `src/states/shop.ts` (shops and temples), `src/states/hall.ts`, `src/states/items.ts`, `src/rules/money.ts` (the catalogue, readying, prices), `src/rules/levels.ts`, `src/events/commissions.ts`. The arms shop, the item list, a training hall and an inn were visited on the C64 on 2026-12-02 from save state `07-phlan-on-your-own`.

What is not built: the city guard, the passenger dock and the duelling arena, which are New Phlan's own (milestone 10); the silver and jewellery shops' goods; `ID` and magic items; tavern brawls with allies; hirelings' betrayals.

The map of New Phlan with every location, and the full list of commissions and rewards, are in `reference/faq/areas/02-civilized-area.md`.

## Arriving

`BEGIN ADVENTURING` puts the party at the docks (15,1), where Rolf offers a tour. The tour walks the party past the Temple of Tyr and the docks (11,2), the training halls (5,2), City Hall (4,3), Sune's temple and the park (1,4), and ends at 0,4 facing the west gate to the Slums. The status line is hidden during the tour. `[C64]` Captures: `tour-01.png` to `tour-08.png`.

A new party has no armour or weapons and only its starting gold. `[C64]`

## City Hall and the council clerk

- City Hall is entered from 4,3. 4,4 is the hallway; 4,5 is outside the clerk's office, which lies to the east. South of 4,5 is the guarded council door, which asks `DO YOU LEAVE? YES NO`. `[C64]`
- The clerk first pays any rewards due, then lists the commissions on offer. The first visit offers three: clear the Slums, clear Sokal Keep on Thorn Island, and bring in books and maps from before the fall. `[C64]`
- Built as data (`src/events/commissions.ts`): a commission has a title, the clerk's words on accepting and on paying, a test for when it is offered, a test for when it is done, and a reward of money, things and experience. `clerkSteps` turns a list of them into the steps of a visit: pay for everything done and not yet paid, then offer what is open as a list in the text window, with `NONE OF THEM` last. A commission's state is the flag `commission.<id>`: 0, 1 accepted, 2 paid. The reward is handed over on the treasure screen. `[Decision]`
- A commission need not be accepted, and finishing one before it is offered still pays. `[Manual]`
- More commissions and council contacts open as others are done. The list, the conditions and the rewards (money, jewellery, experience) are in `[FAQ 6.2.2]`.
- City Hall is open by day only. `[FAQ 7.3]`

## Training halls

One per class, along the north side: clerics (5,0), magic-users (7,0), fighters (8,0), thieves (9,0). `[FAQ 6.2.2]`

- Training one level costs 1,000 gold. It takes no game time. `[FAQ 7.4]`
- A character must have the experience, and is trained one level per class per visit. `[FAQ 7.4]`
- The halls stop at cleric 6, fighter 8, magic-user 6, thief 9. `[FAQ 7.7]`
- A magic-user picks one new spell on gaining a level. `[FAQ 7.7.3]`
- NPCs of all four classes are hired here (below). `[FAQ 4.2]`
- Saved games can be loaded here after dropping the whole party. `[FAQ 2.6]`

Seen at the clerics' hall (5,0): `[C64]` `hall-ask.png`, `hall-menu.png`

- Walking in asks `'WE TRAIN ONLY CLERICS HERE. DO YOU WANT TO TRAIN?'` with `YES NO`.
- `YES` opens the party menu with one more line: `CREATE NEW CHARACTER`, `DROP CHARACTER`, `MODIFY CHARACTER`, `TRAIN CHARACTER`, `VIEW CHARACTER`, `ADD CHARACTER TO PARTY`, `REMOVE CHARACTER FROM PARTY`, `SAVE CURRENT GAME`, `BEGIN ADVENTURING`, under the roster with its `AC` and `HP` columns.
- `TRAIN CHARACTER` asks `WHO TRAINS?` on the command line, with `EXIT` as a row under the names. Picking a character with no experience did nothing and said nothing.

Built (`src/states/hall.ts`):

- The hall's menu is `TRAIN CHARACTER`, `VIEW CHARACTER`, `ADD CHARACTER TO PARTY` (hiring), `REMOVE CHARACTER FROM PARTY`, `BEGIN ADVENTURING`. Creating, dropping, modifying and saving from a hall are left out. `[Decision]`
- A character is trained in the first of the hall's classes it has the experience for, if it can pay; otherwise nothing happens. On success the hall says `NAME IS NOW A LEVEL n CLASS` and `AND GAINS n HIT POINTS.` (our words). `[Decision]`
- Experience for each level and the caps by class and race: `[FAQ 7.7]`. A multi-class character's experience counts as divided evenly among its classes. `[FAQ 7.4]`
- Hit points gained: the class's die and its constitution bonus; for several classes the die plus every class's bonus, divided by the number of classes. At least 1. `[FAQ 7.4]`
- A character with experience for two levels more is cut back to one point short of the second. `[FAQ 7.4]`
- THAC0 follows the level `[FAQ 7.8.1]`, with level 1 as the C64 sheet shows it (see [../open-questions.md](../open-questions.md)). Saving throws and spells held follow the level too.
- A magic-user picks the new spell from a list of those of the levels it can cast that are not in its book. Leaving the list gives the choice up. `[Decision]`

Prompt `[DOS]`: `050`.

## Shops

Menu: `BUY VIEW TAKE POOL SHARE APPRAISE EXIT`. `[Manual]`

Seen at the arms shop at 8,11: `[C64]` `shop-arms.png`, `shop-menu.png`, `shop-buy.png`

- Walking in shows a picture and `THE SHOP SPECIALIZES IN ARMS AND ARMOR. 'CAN I SHOW YOU OUR WARES?'` with `YES NO`.
- The shop's menu read `BUY VIEW POOL APPRAISE EXIT`: `TAKE` and `SHARE` were not there with nothing pooled.
- `BUY` opens the goods as a full-screen list, sixteen to a page, names from column 2 and prices from column 33, with an `EXIT` row and `ITEMS: NEXT BUY EXIT`, which becomes `ITEMS: NEXT PREVIOUS BUY EXIT` after the first page.
- `BUY` there asks `BUY WHICH ITEM` and highlights a whole row; Return buys it for the chosen character with nothing said, and the highlight stays.
- Things that come in numbers are sold by the bundle: `4 DART`, `2 JAVELIN`, `20 QUARREL(S)`, `10 ARROW(S)`, each for 1 gold.
- The list and its prices are the 57 rows of `SHOP_STOCK.arms` in `src/rules/money.ts`, in the C64's order; the prices are the values of `[FAQ 9.2]`.
- After buying a quarter staff for 1 gold, a character who had 120 gold had `PLATINUM 23` and `GOLD 4`: the shop changes money up.
- Leaving the shop left the party on the shop's own square (8,11).
- Seen buying for a whole party, 2026-12-02: `[C64]`
  - The goods ran to four pages; armour and the shield are on the last.
  - On the shop's menu, Up and Down change the character the purchase is for.
  - With money pooled, the menu read `BUY VIEW TAKE POOL SHARE APPRAISE EXIT`; `SHARE` dealt the rest out and left `BUY VIEW POOL APPRAISE EXIT`.
  - `VIEW`, `ITEMS` and `READY` work from the shop. For two clerics, items shown as readied in the shop (`YES`) were found unreadied (`NO`) after a rest at the inn, and had to be readied again; the elves' kept theirs. The cause is not known.

Built (`src/states/shop.ts`), with these choices: `[Decision]`

- `TAKE` and `SHARE` show only while money is pooled. `TAKE` opens the pool as the treasure screen's list of money.
- A purchase is paid from the chosen character's own money, or from the pool if that does not reach. Nothing is sold to a character with no place for the thing or who could not bear its weight.
- After any payment the payer's coins are changed up into platinum and gold, with silver and copper for what is left over.
- Leaving deals out whatever is still pooled.
- `APPRAISE` values one gem (or, with no gems, one piece of jewellery) of the chosen character by `[FAQ 9.1]`, says `THE GEM IS VALUED AT n GOLD PIECES.` and asks `SELL IT: YES NO`. Kept, it stays a gem and is valued afresh next time; the FAQ's "half value once in the item list" is not built.
- A general store sells mirrors, a holy symbol, flasks of oil and vials of holy water. The silver and jewellery shops are not stocked yet.

| Shop | Sells |
|---|---|
| Weapons and armour | all standard weapons and armour |
| General | mirrors, holy symbols, flasks of oil, vials of holy water |
| Jewellery | jewellery, as a light way to carry money |
| Silver | silver weapons and armour, the fine composite long bow |

`[FAQ 6.2.2]`

- Shops are open by day. `[FAQ 7.3]`
- A shop buys an item at half its value; arrows and bolts at 5%. Monster gear is worth far less than shop goods. `[FAQ 9.1]`
- Gems and jewellery are appraised one by one. Sold at once they fetch full value; once taken into the item list, half. `[FAQ 9.1]`
- Platinum is accepted wherever gold is asked. Buying something with pooled money changes small coins up. `[FAQ 9.1]`
- Sold items are gone; they cannot be bought back. `[Manual]`
- Prices and item data: `reference/faq/items.md` 9.2.

Screens `[DOS]`: `010`, `023`, `034`.

## Temples

Menu: `HEAL VIEW TAKE POOL SHARE APPRAISE EXIT`. `[Manual]` All temples charge the same. `[FAQ 8.5]`

Built as the shop screen with `HEAL` for `BUY`. `HEAL` lists the cures with their prices for the chosen character; the one picked is paid for like a purchase and the temple says `NAME RECEIVES CURE` (our words). `[Decision]` Cure Light, Serious and Critical Wounds, Cure Blindness, Cure Disease, Remove Curse and Raise Dead do their work; Neutralize Poison and Stone to Flesh take the money and have nothing to cure until poison and petrification exist. No temple screen has been seen on the C64.

| Spell | Gold |
|---|---|
| Cure Light Wounds (1d8) | 100 |
| Cure Serious Wounds (2d8+1) | 350 |
| Cure Critical Wounds (3d8+3) | 600 |
| Cure Blindness | 1,000 |
| Cure Disease | 1,000 |
| Neutralize Poison | 1,000 |
| Stone to Flesh | 2,000 |
| Remove Curse | 3,500 |
| Raise Dead | 5,500 |

Seen on the C64: walking east from 9,5, the temple guards say the bishop is not receiving visitors and offer `LEAVE  FORCE YOUR WAY PAST`. `LEAVE`, the default, left the party at 11,5. `[C64]` Forcing the way in brings the city guard. `[FAQ 6.2.2]`

## Inns

1 platinum buys rest for as long as the party likes, with no interruptions. `[FAQ 6.2.2]` It is the only safe rest in town.

- Walking in asks `'IT WILL COST YOU 1 PLATINUM PIECE TO REST HERE.  DO YOU WANT TO STAY?'` with `YES NO`; `YES` asks `WHO WILL PAY?` on the command line, answered from the roster. `[C64]` `inn-ask.png`, `inn-who-pays.png` Picking the payer says `YOU SET UP CAMP...` and opens the camp menu `ENCAMP: SAVE VIEW MAGIC REST ALTER EXIT`, where the party memorises and rests as in any camp. `[C64]` 2026-12-02
- Built: the `pay` step asks `WHO WILL PAY?` with `EXIT` under the names and takes the price from the one picked; one who cannot pay pays nothing. The `inn` step then opens the camp with nothing to disturb the rest. `[Decision]` for what follows the payment

## Taverns

`[FAQ 6.2.2]`

- A pickpocket may strike on entry (26 in 256): the party loses 20% of its money and 5% of its light items. There is a 1 in 2 chance of catching him, and grabbing him starts a brawl.
- Gambling: 30% to lose the stake, 20% to win as much again.
- Tavern tales: one of the 23 in the Adventurer's Journal.
- A brawl breaks out 1 time in 4 if the party did not gamble. Who joins depends on Party Strength. Winning it brings the city guard.

Built as event steps: `rob` (a share of everyone's money, and things by their weight: light ones with the chance given, middling ones with 50 less, heavy ones with 90 less `[FAQ 12.3.3]`), `wager` (asks `WAGER HOW MUCH GOLD` of the leader; lost, doubled or kept by the chances given) and `tale` (a tavern tale by the dice, shown like a journal entry). The test tavern strings them together with a menu `GAMBLE LISTEN LEAVE`. `[Decision]` for the menu and the words; no tavern has been seen on the C64. The brawl needs fighters on the party's side and the brawlers of the bestiary, and comes with New Phlan.

Screen `[DOS]`: `015`.

## The city guard

The guard comes when the party rests outside an inn, forces its way into the bishop's office, enters a closed shop or City Hall at night, or brawls in a tavern. The party may run or fight. After a fight with the guard, shops and temples refuse service until a commission reward has been paid. `[FAQ 6.2.2]`

## Passenger dock

At 11,1. Before Sokal Keep is cleared the boat goes there only, free. Afterwards a trip costs 1 platinum and goes to Sokal Keep or to three landing places in the wilderness. Boat trips take no time. `[FAQ 6.2.2]`

## Hirelings

`[FAQ 4.2]` unless marked.

- Hired at the training hall. They fill the two NPC places.
- The computer runs them in combat. They check morale; player characters never do.
- They take a share of experience and of money. They never take items, whatever the game says.
- Items can be given to an NPC but not taken back unless it is unconscious or dead.
- They raise Party Strength, and so the size of some encounters.
- A few betray the party near the end.
- Their statistics are in `reference/faq/bestiary.md`.

Built:

- A hall lists those for hire under `ADD CHARACTER TO PARTY`; one hired joins the party as a character marked as a hireling. Two at most. `[FAQ 4.2]` Hiring costs nothing yet; the original's terms are not known.
- The computer plays a hireling in every fight. It runs once it has lost half its hit points, unless blessed. `[Decision]`, after `[FAQ 7.13]`: each NPC has a morale of its own in the original.
- A hireling counts as a party member for experience and for `SHARE`, so it takes its share of both. `[FAQ 4.2]`
- Things can be handed to a hireling with `TRADE` but not taken from one that is on its feet. `[FAQ 4.2]`
- Its name is light blue in the hall's roster. `[Decision]`
- The two for hire in the test grounds are placeholders.

Sheet `[DOS]`: `054`.

## Duels

The arena pays 100 experience per hit die of the opponent beaten, and no treasure. `[FAQ 7.4]`
