# C64 captures

Captured from the C64 game running in VICE 3.9 (PAL), native 320x200 unless a scale is given. What was learned from them is written in `docs/spec/`. Save states for the same points are in `c64-emulator/snapshots/`, so any of these screens can be reopened in about a second.

The images are copyrighted game imagery (SSI / TSR), kept to study layout and behaviour.

| File | Shows | Spec file |
|---|---|---|
| `create-race.png`, `create-gender.png`, `create-roll.png`, `create-class-elf.png`, `create-alignment-thief.png`, `create-name.png`, `create-save.png` | the character-creation screens in order: race, gender, ability roll, class list (an elf's), alignment list (a thief's), name entry (15 letters typed), the finished sheet with `SAVE?` | characters |
| `party-sheets.png` | character sheets of the test party, each with its own portrait | characters |
| `modify-character.png` | `MODIFY CHARACTER`: the sheet without portrait, the score being changed in yellow | characters |
| `party-view-pick.png`, `party-add-list.png` | picking a party member (`VIEW WHICH CHARACTER?`) and the `ADD CHARACTER TO PARTY` list with two characters marked | characters |
| `portrait-heads.png`, `portrait-bodies.png` | the 14 portrait heads and 12 bodies of the portrait editor, numbered as `por_party.py` uses them | characters |
| `icon-weapons.png` | combat-icon weapon and pose parts 0-30 (ready and action frames), numbered as RIGHT steps from a new character's start. The loop has 35 parts; 31-34 are not pictured | characters |
| `icon-body-colours.png` | the icon body colours seen: blue, black, white, red, cyan, purple, green | characters |
| `icon-size.png` | the icon editor after `SIZE`: `SIZE: LARGE EXIT` | characters |
| `tour-01.png` to `tour-08.png` | Rolf's tour of New Phlan, one capture per stop: docks greeting, Temple of Tyr, passenger dock, training halls, City Hall, Sune's temple and park, gate to the Slums, end of tour | town |
| `explore-after-tour.png` | the exploration screen with the adventure menu `MOVE VIEW CAST AREA ENCAMP SEARCH LOOK` | screens |
| `view3d-street.png` | the first-person view (4x) at 0,4 in New Phlan, facing W, N, E and S: walls right beside and right in front of the party | exploration |
| `view3d-plaza.png` | the first-person view (4x) at 4,2, facing E, S, W and N: walls one and two squares away, and squares off to the side | exploration |
| `area-view.png` | the `AREA` overhead view (6x) with the party at 5,3 | exploration |
| `encounter-goblins-street.png` | goblins met in the Slums street at 11,2, menu `COMBAT WAIT FLEE ADVANCE` | events |
| `encounter-orcs.png` | orcs in the old Rope Guild (an earlier party), menu `COMBAT WAIT FLEE PARLAY` | events |
| `combat-party-icons.png` | the combat screen at the start of the goblin fight: the party's six icons, each its own colour and pose | combat |
| `codewheel-espruar.png`, `codewheel-dethek.png`, `codewheel-answers.png` | the code wheel's rune glyphs with their letters and numbers, and all 36 challenges with their answers. Not part of the remake; see `c64-emulator/NOTES.md` | none |

When adding a capture, add its row here and name the spec file it informs.
