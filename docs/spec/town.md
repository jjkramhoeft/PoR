# New Phlan and its services

Milestone 8. Not built yet.

The map of New Phlan with every location, and the full list of commissions and rewards, are in `reference/faq/areas/02-civilized-area.md`.

## Arriving

`BEGIN ADVENTURING` puts the party at the docks (15,1), where Rolf offers a tour. The tour walks the party past the Temple of Tyr and the docks (11,2), the training halls (5,2), City Hall (4,3), Sune's temple and the park (1,4), and ends at 0,4 facing the west gate to the Slums. The status line is hidden during the tour. `[C64]` Captures: `tour-01.png` to `tour-08.png`.

A new party has no armour or weapons and only its starting gold. `[C64]`

## City Hall and the council clerk

- City Hall is entered from 4,3. 4,4 is the hallway; 4,5 is outside the clerk's office, which lies to the east. South of 4,5 is the guarded council door, which asks `DO YOU LEAVE? YES NO`. `[C64]`
- The clerk first pays any rewards due, then lists the commissions on offer. The first visit offers three: clear the Slums, clear Sokal Keep on Thorn Island, and bring in books and maps from before the fall. `[C64]`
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

Prompt `[DOS]`: `050`.

## Shops

Menu: `BUY VIEW TAKE POOL SHARE APPRAISE EXIT`. `[Manual]`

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

## Taverns

`[FAQ 6.2.2]`

- A pickpocket may strike on entry (26 in 256): the party loses 20% of its money and 5% of its light items. There is a 1 in 2 chance of catching him, and grabbing him starts a brawl.
- Gambling: 30% to lose the stake, 20% to win as much again.
- Tavern tales: one of the 23 in the Adventurer's Journal.
- A brawl breaks out 1 time in 4 if the party did not gamble. Who joins depends on Party Strength. Winning it brings the city guard.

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

Sheet `[DOS]`: `054`.

## Duels

The arena pays 100 experience per hit die of the opponent beaten, and no treasure. `[FAQ 7.4]`
