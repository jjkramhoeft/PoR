import { C } from "../gfx/palette";
import type { Rect, Screen, Sprite } from "../gfx/screen";

/**
 * Placeholder art for the milestone-1 screens, drawn in code. All of it is
 * replaced when the real renderers and drawn assets arrive.
 */

/** A first-person corridor made of flat bands, standing in for the 3-D view. */
export function drawPlaceholderView(screen: Screen, r: Rect): void {
  const half = r.h / 2;
  screen.fillRect(r.x, r.y, r.w, half, C.LightBlue);
  screen.fillRect(r.x, r.y + half, r.w, half, C.Brown);
  // Side walls step inwards at each depth; the far wall closes the corridor.
  const insets = [0, 14, 26, 34];
  for (let d = 0; d < insets.length - 1; d++) {
    const a = insets[d]!;
    const b = insets[d + 1]!;
    const shade = d % 2 === 0 ? C.LightGrey : C.Grey;
    for (let x = a; x < b; x++) {
      // Wall height shrinks linearly with the inset.
      const top = r.y + Math.round((x * half) / 48);
      const height = r.h - 2 * (top - r.y);
      screen.fillRect(r.x + x, top, 1, height, shade);
      screen.fillRect(r.x + r.w - 1 - x, top, 1, height, shade);
    }
    const top = r.y + Math.round((b * half) / 48);
    screen.fillRect(r.x + b, top, 1, r.h - 2 * (top - r.y), C.DarkGrey);
    screen.fillRect(r.x + r.w - 1 - b, top, 1, r.h - 2 * (top - r.y), C.DarkGrey);
  }
  const far = insets[insets.length - 1]!;
  const farTop = r.y + Math.round((far * half) / 48);
  screen.fillRect(r.x + far, farTop, r.w - 2 * far, r.h - 2 * (farTop - r.y), C.DarkGrey);
}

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
