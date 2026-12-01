# Reference material

Material about the original game that this project did not write, plus its own captures of the C64 game. Nothing here is edited; findings and corrections go into `docs/spec/`.

| Folder | What | Trust | Licence |
|---|---|---|---|
| `faq/` | "Exhaustive Game Information" by Stephen S. Lee, v2.00, split by chapter: every area with its map and events, the rules, spells, items, monsters, file formats, scripts and the code walk-through. Index in `faq/README.md` | high: taken from the PC game's code and data (version 1.3) | CC BY-NC 4.0 |
| `screens/c64/` | own captures of the C64 game in VICE, native 320x200. Index in `screens/c64/README.md` | highest: this is the version the remake follows | game imagery © SSI / TSR |
| `screens/dos/` | 61 captures, native 320x200, of the DOS EGA version from the CRPG Addict's play-through (2011). File names say what each shows | looks only, until the C64 has the same screen | game imagery © SSI / TSR; captures by the blog |
| `screens/overland-map-wikipedia.png` | the overland map (300x245) | looks only | from Wikipedia, game imagery © SSI / TSR |
| `journal/` | the Adventurer's Journal transcribed from a scan: `pool_radiance_journal.md`, page images and pictures | SSI's own text | © SSI / TSR; local only, not in git |

The game imagery is kept to study layout and behaviour. It is not shipped with the game: art is drawn anew.

## Which source wins

The C64 game as seen, then the FAQ, then SSI's printed manuals. See `docs/spec/README.md`.

## The DOS captures

The number in a file name is its order in the play-through, and the rest of the name says what it shows. Files named `combat-post-NNN` are further combat screens that were not looked at one by one. `bleedingandmovement.png` is a composite and not native size.

Source posts: https://crpgaddict.blogspot.com/2011/05/game-57-pool-of-radiance-1988.html and the posts that follow it in June 2011.

## Not kept here

- SSI's printed material as scans: rule book, Adventurer's Journal, clue book with area maps, PC reference card. https://archive.org/details/pool-of-radiance-docs
- Rule book as PDF: https://www.mocagh.org/ssi/pool-manual.pdf
- Captures of the other versions (Amiga, Apple II, Macintosh, NES, PC-98): https://www.mobygames.com/game/502/pool-of-radiance/screenshots/
- Tools that read the original's data files: Gold Box Explorer (https://github.com/bsimser/Gold-Box-Explorer) and Gold Box Companion (https://gbc.zorbus.net/). The FAQ's `file-formats.md` and `scripts.md` describe the same formats.
- wish-goldbox, Python decoders for the C64, DOS and Amiga data: https://wish-goldbox.readthedocs.io/en/latest/api/generated/goldbox.html
- A reconstruction of the DOS game's source by "Talonius", announced in November 2026: https://github.com/talonius . Not looked at yet.
