# The wilderness

Milestone 9. Not built yet.

The overland map, the three sets of random encounters and every lair are in `reference/faq/areas/13-wilderness.md` and `14-wilderness-lairs.md`. A picture of the map is in `reference/screens/overland-map-wikipedia.png`.

## Map

- One overhead map of about 44 columns by 36 rows, so coordinates go well above 15. `[FAQ 6.13.2]`
- Terrain: plains, swamp, forest, hills, mountains, river, and open water. Only water matters to movement: the Moonsea and Lake Kuto cannot be crossed, and the Stojanow below Lake Kuto cannot be crossed until Yarash is defeated. Other terrain is appearance only. `[FAQ 6.13.2]`
- The map splits into western, central and eastern parts by column, each with its own script, encounter table and lairs. `[FAQ 6.13.2]`
- Sites are squares on the map: the Nomad Camp, the Kobold Caves, Yarash's Pyramid on Sorcerer's Island, the Lizardman Keep, the Buccaneer Base, the Zhentil Keep Outpost, the Silver Dragon's lair. Their positions are marked on the FAQ map.

## View

- The picture window shows the 5x5 squares around the party. `[FAQ 6.13.2]`
- The rest of the exploration screen stays as it is: roster, status line with position and time, text window. `[DOS]` `119`
- The menu is the adventure menu without `AREA`: `CAST VIEW ENCAMP SEARCH LOOK` on DOS. `[DOS]` `119`

Not yet seen on the C64 (see [../open-questions.md](../open-questions.md)).

## Travel

- Eight directions. `[Manual]`
- Every step takes 12 hours. `[FAQ 7.3]`
- The party reaches the wilderness by boat from the passenger dock, landing at one of three places. `[FAQ 6.2.2]` Other ways in and out are in the area files.
- Entering a site's square shows its picture and asks `ENTER LEAVE`. `[DOS]` `141`, `144`

## Random encounters

`[FAQ 6.13.2]`

- 5% per step. 20 times in 21 it is monsters, otherwise the entrance to a lair.
- The monster comes from the table of the part of the map the party is in. Its number is Party Strength divided by the table's divisor, then by 1, 2 or 3 at random (1, 3 and 2 chances in 6), at least 1.
- The encounter menu, surprise, `WAIT`, `FLEE` and `PARLAY` work as in [events.md](events.md). The best attitude differs: `NICE` in the west, `ABUSIVE` in the centre and east.
- Outdoor fights have no walls to anchor on; the battlefield is open ground with trees and rocks. `[DOS]` `140`, `143`

## Lairs

Small areas entered from a random encounter. They have no random encounters of their own, and their monsters and treasure are restored each time one is entered from the wilderness. `[FAQ 6.14]`

## Camping

Rest in the wilderness can be interrupted like anywhere else; the chances are in the area file.
