import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Area, type Dir, E, N, type Position, S, W } from "./area";

/**
 * The overhead view of an area in the 88x88 picture window: 11x11 squares of
 * 8 pixels, walls as white lines two pixels thick on black. Doors are not
 * marked. The window follows the party and stops at the map's edges.
 */
export const MAP_CELL = 8;
export const MAP_CELLS = 11;
const SIZE = MAP_CELL * MAP_CELLS;

/** The party marker pointing north, 6x6. */
const ARROW = ["..##..", ".####.", "######", "..##..", "..##..", "..##.."];

/** First map column or row shown, so that the party is centred where the map allows it. */
export function mapScroll(party: number, mapSize: number): number {
  return Math.max(0, Math.min(party - (MAP_CELLS - 1) / 2, mapSize - MAP_CELLS));
}

/** Draw the overhead view. `marker` is false in the dark half of the party marker's blink. */
export function drawAreaMap(
  screen: Screen,
  at: { x: number; y: number },
  area: Area,
  pos: Position,
  marker: boolean,
): void {
  screen.fillRect(at.x, at.y, SIZE, SIZE, C.Black);
  const fill = (x: number, y: number, w: number, h: number, colour: number) => {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(SIZE, x + w);
    const y1 = Math.min(SIZE, y + h);
    if (x1 > x0 && y1 > y0) screen.fillRect(at.x + x0, at.y + y0, x1 - x0, y1 - y0, colour);
  };

  const left = mapScroll(pos.x, area.width);
  const top = mapScroll(pos.y, area.height);
  for (let row = 0; row < MAP_CELLS; row++) {
    for (let col = 0; col < MAP_CELLS; col++) {
      const cx = left + col;
      const cy = top + row;
      const x = col * MAP_CELL;
      const y = row * MAP_CELL;
      // Each line straddles the edge between two squares and overlaps its corners.
      if (area.wall(cx, cy, N)) fill(x - 1, y - 1, MAP_CELL + 2, 2, C.White);
      if (area.wall(cx, cy, S)) fill(x - 1, y + MAP_CELL - 1, MAP_CELL + 2, 2, C.White);
      if (area.wall(cx, cy, W)) fill(x - 1, y - 1, 2, MAP_CELL + 2, C.White);
      if (area.wall(cx, cy, E)) fill(x + MAP_CELL - 1, y - 1, 2, MAP_CELL + 2, C.White);
    }
  }

  if (!marker) return;
  const mx = (pos.x - left) * MAP_CELL + 1;
  const my = (pos.y - top) * MAP_CELL + 1;
  const n = ARROW.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (ARROW[r]![c] !== "#") continue;
      const [dx, dy] = rotate(c, r, n, pos.facing);
      fill(mx + dx, my + dy, 1, 1, C.Yellow);
    }
  }
}

/** Turn a point of the north-pointing marker to another facing. */
function rotate(c: number, r: number, n: number, facing: Dir): [number, number] {
  if (facing === E) return [n - 1 - r, c];
  if (facing === S) return [n - 1 - c, n - 1 - r];
  if (facing === W) return [r, n - 1 - c];
  return [c, r];
}
