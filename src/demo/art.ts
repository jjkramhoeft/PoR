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

const FIRE = [
  "......Y.....",
  ".....YY.....",
  "....YYRY....",
  "...YRRRY.Y..",
  "...RRYRRYY..",
  "..RRYYYRRY..",
  "..RYYWYYRR..",
  ".BRYWWWYRB..",
  "BBBRYWYRBBB.",
  ".BBBBBBBBB..",
];

/**
 * The picture of a camp: a fire on dark ground with a bedroll beside it.
 * Placeholder art drawn in code, after the C64's subject. `camp-menu.png`
 */
export function drawCampPicture(screen: Screen, rect: { x: number; y: number; w: number; h: number }): void {
  screen.fillRect(rect.x, rect.y, rect.w, rect.h, C.Black);
  // Ground.
  screen.fillRect(rect.x, rect.y + 52, rect.w, rect.h - 52, C.Brown);
  for (let i = 0; i < 12; i++) screen.fillRect(rect.x + ((i * 37) % (rect.w - 6)), rect.y + 56 + ((i * 11) % 28), 6, 1, C.Black);
  // The fire.
  const colours: Record<string, number> = { Y: C.Yellow, R: C.LightRed, W: C.White, B: C.DarkGrey };
  FIRE.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const colour = colours[row[c]!];
      if (colour !== undefined) screen.fillRect(rect.x + 30 + c * 3, rect.y + 22 + r * 4, 3, 4, colour);
    }
  });
  // The bedroll.
  screen.fillRect(rect.x + 8, rect.y + 66, 34, 10, C.LightGrey);
  screen.fillRect(rect.x + 8, rect.y + 66, 8, 10, C.White);
  screen.fillRect(rect.x + 10, rect.y + 76, 32, 2, C.Grey);
}
