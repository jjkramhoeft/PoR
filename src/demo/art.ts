import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";

/**
 * Placeholder art, drawn in code. It is replaced when the combat map gets
 * its real renderer.
 */

const SKULL = [
  "............",
  "............",
  "...XXXXXX...",
  "..XXXXXXXX..",
  "..XX.XX.XX..",
  "..XX.XX.XX..",
  "..XXXXXXXX..",
  "...XX..XX...",
  "...XXXXXX...",
  "....X.X.X...",
  "X..........X",
  "XX........XX",
  ".XXX....XXX.",
  "...XXXXXX...",
  "...XXXXXX...",
  ".XXX....XXX.",
  "XX........XX",
  "X..........X",
];

/** The tile left where a combatant went down: a skull and crossed bones, red on black. */
export function drawSkullTile(screen: Screen, x: number, y: number): void {
  screen.fillRect(x + 1, y + 2, 22, 20, C.Black);
  SKULL.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === "X") screen.fillRect(x + c * 2, y + 3 + r, 2, 1, C.Red);
    }
  });
}

/** A masonry wall tile for the combat map. */
export function drawWallTile(screen: Screen, x: number, y: number, size: number): void {
  screen.fillRect(x, y, size, size, C.LightRed);
  for (let row = 0; row * 6 < size; row++) {
    const yy = y + row * 6;
    screen.fillRect(x, yy + 5, size, 1, C.White);
    for (let xx = row % 2 === 0 ? 5 : 11; xx < size; xx += 12) screen.fillRect(x + xx, yy, 1, 5, C.White);
  }
}
