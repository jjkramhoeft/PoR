# Areas

Milestone 10: the content of the game, built area by area on the engine of milestones 1 to 9.

The game is recreated as it was: the same maps, encounters, treasure, texts and commissions. The source for each area is its file in `reference/faq/areas/`, which gives the map and every event on it, checked against the C64 game where the two can differ.

## What an area is made of

| Part | Source |
|---|---|
| Map: walls, doors, secret and illusionary walls | the map in the area's FAQ file; the C64 wall data dumped with `por_map.py` to check it |
| Wall set and ceiling, floor and sky colours | C64 captures of the area |
| Events, square by square, with their texts and choices | the area's FAQ file; the texts as the C64 game prints them |
| Set encounters: monsters, distance, morale, treasure, experience | the area's FAQ file |
| Random encounters: table, chance, quota, where rest is safe | the area's FAQ file |
| Monsters | `reference/faq/bestiary.md` |
| Items and magic items found | `reference/faq/items.md` 9.3 to 9.5 |
| Pictures and portraits shown by events | C64 captures; redrawn for the remake |
| Journal entries referred to | `reference/faq/journal-entries.md`, text in `reference/journal/` |
| Flags the area sets and reads | `reference/faq/scripts.md` 12.4.1 |
| Commission and reward | `reference/faq/areas/02-civilized-area.md` |

The FAQ gives what an event does, not always its exact wording. The wording comes from playing the area on the C64. An area's texts are collected that way before it is built and kept in `docs/spec/areas/`, one file per area, added when its turn comes.

## The areas

In the FAQ's order, which is its suggested order of difficulty. "Script" is the number of the original event script, which is also how the FAQ's flag list names areas.

| # | Area | FAQ file | Script | Notes |
|---|---|---|---|---|
| 1 | New Phlan (Civilized Area) | `02-civilized-area.md` | 0, 8, 11 | the town; no random encounters; built with milestone 8 |
| 2 | Slums | `03-slums.md` | 20 | first commission; 15 random encounters |
| 3 | Sokal Keep | `04-sokal-keep.md` | 21 | reached by boat; opens boat travel |
| 4 | Kuto's Well | `05-kutos-well.md` | 29 | 10 random encounters |
| 5 | Kuto's Well Catacombs | `06-kutos-well-catacombs.md` | 29 | below the well |
| 6 | Mendor's Library | `07-mendors-library.md` | 15 | the books commission |
| 7 | Podal Plaza | `08-podal-plaza.md` | 18 | the auction; stealth |
| 8 | Cadorna Textile House | `09-cadorna-textile-house.md` | 2 | |
| 9 | Kovel Mansion | `10-kovel-mansion.md` | 14 | traps and locks |
| 10 | Wealthy Area | `11-wealthy-area.md` | 24 | |
| 11 | Temple of Bane | `12-temple-of-bane.md` | 24 | shares the Wealthy Area's script |
| 12 | Wilderness | `13-wilderness.md` | 25, 26, 27 | the overland map; needs milestone 9 |
| 13 | Wilderness lairs | `14-wilderness-lairs.md` | 25, 26, 27 | |
| 14 | Nomad Camp | `15-nomad-camp.md` | 17 | |
| 15 | Kobold Caves | `16-kobold-caves.md` | 13 | fights in low tunnels with their own modifiers |
| 16 | Yarash's Pyramid (Sorcerer's Island) | `17-yarashs-pyramid.md` | 22, 23 | three levels, teleporters; the clue book says a door password near the end reads differently in C64 version 1.0 |
| 17 | Lizardman Keep | `18-lizardman-keep.md` | 16 | with catacombs |
| 18 | Buccaneer Base | `19-buccaneer-base.md` | 1 | |
| 19 | Zhentil Keep Outpost | `20-zhentil-keep-outpost.md` | 28 | |
| 20 | Valhingen Graveyard | `21-valhingen-graveyard.md` | 10 | scales with Party Strength; one of the last |
| 21 | Stojanow Gate | `22-stojanow-gate.md` | 9 | |
| 22 | Valjevo Castle | `23-valjevo-castle.md` | 3, 4, 6 | four map blocks |
| 23 | Valjevo Castle Hedge Maze | `24-valjevo-castle-hedge-maze.md` | 5 | |
| 24 | Valjevo Castle Inner Tower | `25-valjevo-castle-inner-tower.md` | 7 | the end of the game |

The Silver Dragon's lair (script 19) is described with the wilderness.

No commission has to be done except the last: nothing stops a party going straight for the final fight. `[FAQ 6.1]`

## Order of building

`[Decision]`

1. **Early game**: New Phlan, the Slums, Sokal Keep, Kuto's Well and its catacombs.
2. **Middle game**: Mendor's Library, Podal Plaza, Cadorna Textile House, Kovel Mansion, the Wealthy Area and the Temple of Bane; then the wilderness, its lairs and its seven sites.
3. **Late game**: Valhingen Graveyard, Stojanow Gate, Valjevo Castle with its maze and tower.

An area is done when it can be played from entry to its commission reward with the same events, fights and treasure as the original.

## Bugs in the original

`reference/faq/bugs.md` lists the original's bugs. A bug is kept only when players would notice its absence; the choice is noted with the area or rule it belongs to. `[Decision]`
