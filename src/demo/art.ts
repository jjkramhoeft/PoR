import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";

/**
 * Placeholder art, drawn in code. It is replaced when the combat map gets
 * its real renderer.
 */

/** A masonry wall tile for the combat map. */
export function drawWallTile(screen: Screen, x: number, y: number, size: number): void {
  screen.fillRect(x, y, size, size, C.LightRed);
  for (let row = 0; row * 6 < size; row++) {
    const yy = y + row * 6;
    screen.fillRect(x, yy + 5, size, 1, C.White);
    for (let xx = row % 2 === 0 ? 5 : 11; xx < size; xx += 12) screen.fillRect(x + xx, yy, 1, 5, C.White);
  }
}
