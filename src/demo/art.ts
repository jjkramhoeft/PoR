import { C } from "../gfx/palette";
import type { Rect, Screen, Sprite } from "../gfx/screen";

/**
 * Placeholder art, drawn in code. All of it is replaced when the real
 * renderers and drawn assets arrive.
 */

/** An empty portrait box: a crossed-out panel. */
export function drawPlaceholderPortrait(screen: Screen, r: Rect): void {
  screen.fillRect(r.x, r.y, r.w, r.h, C.Blue);
  screen.line(r.x, r.y, r.x + r.w - 1, r.y + r.h - 1, C.LightBlue);
  screen.line(r.x + r.w - 1, r.y, r.x, r.y + r.h - 1, C.LightBlue);
  screen.strokeRect(r.x, r.y, r.w, r.h, C.LightBlue);
}

/**
 * A 24x24 combat figure in four sprite colours, drawn at double pixel width
 * from a 12x24 pattern: 1 body, 2 skin, 3 weapon, 4 legs.
 */
const FIGURE = [
  "............",
  "....222.....",
  "...22222....",
  "...22222....",
  "...22222....",
  "....222...3.",
  "...11111..3.",
  "..1111111.3.",
  ".1111111113.",
  ".11.111.1133",
  ".11.111.1223",
  ".11.111..23.",
  ".22.111...3.",
  ".22.111.....",
  "....111.....",
  "...44444....",
  "...44.44....",
  "...44.44....",
  "...44.44....",
  "...44.44....",
  "...44.44....",
  "...44.44....",
  "..444.444...",
  "............",
];

function figureSprite(): Sprite {
  const pixels = new Uint8Array(24 * 24);
  FIGURE.forEach((row, y) => {
    for (let x = 0; x < 12; x++) {
      const v = row[x] === "." ? 0 : Number(row[x]);
      pixels[y * 24 + x * 2] = v;
      pixels[y * 24 + x * 2 + 1] = v;
    }
  });
  return { w: 24, h: 24, pixels, transparent: 0 };
}

export const FIGURE_SPRITE: Sprite = figureSprite();

/** Colour table for `Screen.blit`: sprite colours 1-4 to the given palette indices. */
export function figureColours(colours: readonly [number, number, number, number]): number[] {
  return [0, ...colours];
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
