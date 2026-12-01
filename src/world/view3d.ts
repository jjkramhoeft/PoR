import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Area, DOOR_NONE, type Dir, type Position, turn } from "./area";
import { cellAhead } from "./movement";
import { EDGE_COLOUR, type WallSet, type WallStyle, doorColour, patternColour } from "./walls";

/**
 * The first-person view: 88x88 pixels, drawn square by square with no ray
 * casting. Four planes cross the line of sight: the near side of the party's
 * own square and the far sides of the squares one, two and three steps ahead.
 * A square's far wall is a flat rectangle on its plane; a wall along the line
 * of sight is the slanted piece between two planes. Nothing beyond the last
 * plane is drawn.
 *
 * The plane sizes follow the depth steps measured from the C64 game
 * (docs/spec/exploration.md): wall faces 56, 24 and 8 pixels across.
 */
export const VIEW_SIZE = 88;
const CENTRE = VIEW_SIZE / 2;
/** Half the width (and height) of a square's cross-section at each plane. */
export const PLANE_HALF: readonly number[] = [44, 28, 12, 4];
/** Squares ahead that are drawn. */
export const VIEW_DEPTH = PLANE_HALF.length - 1;

type Plot = (x: number, y: number, colour: number) => void;

/** The furthest square to either side that reaches into the view at a plane. */
function reach(plane: number): number {
  return Math.ceil((CENTRE / PLANE_HALF[plane]! + 1) / 2) - 1;
}

/** A wall facing the viewer: the far side of the square `depth` ahead and `lateral` to the right. */
function drawFront(plot: Plot, depth: number, lateral: number, style: WallStyle, door: boolean): void {
  const half = PLANE_HALF[depth + 1]!;
  const size = half * 2;
  const x0 = CENTRE + (lateral * 2 - 1) * half;
  const y0 = CENTRE - half;
  const courses = style.courses[depth]!;
  const blocks = style.blocks[depth]!;
  for (let u = Math.max(0, -x0); u < size && x0 + u < VIEW_SIZE; u++) {
    for (let v = 0; v < size; v++) {
      let colour: number | undefined = v === 0 ? EDGE_COLOUR : undefined;
      if (colour === undefined && door) colour = doorColour(u, size, v, size, size >= 24);
      colour ??= patternColour(style.front, courses, blocks, style.stagger, u, size, v, size);
      plot(x0 + u, y0 + v, colour);
    }
  }
}

/**
 * A wall along the line of sight: the left side of the square `depth` ahead
 * and `lateral` squares to the left, or its mirror image on the right.
 */
function drawSide(plot: Plot, depth: number, lateral: number, mirror: boolean, style: WallStyle, door: boolean): void {
  const nearHalf = PLANE_HALF[depth]!;
  const farHalf = PLANE_HALF[depth + 1]!;
  const xNear = CENTRE - (lateral * 2 + 1) * nearHalf;
  const xFar = CENTRE - (lateral * 2 + 1) * farHalf;
  const uSize = xFar - xNear;
  const courses = style.courses[depth]!;
  // A side wall is squeezed into far fewer pixels than a facing one, so it gets the next coarser block count.
  const blocks = style.blocks[Math.min(depth + 1, VIEW_DEPTH - 1)]!;
  for (let u = Math.max(0, -xNear); u < uSize; u++) {
    const half = nearHalf - Math.floor((u * (nearHalf - farHalf)) / uSize);
    const vSize = half * 2;
    const x = mirror ? VIEW_SIZE - 1 - (xNear + u) : xNear + u;
    for (let v = 0; v < vSize; v++) {
      let colour: number | undefined = v === 0 || u === uSize - 1 ? EDGE_COLOUR : undefined;
      if (colour === undefined && door) colour = doorColour(u, uSize, v, vSize, false);
      colour ??= patternColour(style.side, courses, blocks, style.stagger, u, uSize, v, vSize);
      plot(x, CENTRE - half + v, colour);
    }
  }
}

/** Draw what the party sees into the 88x88 window whose top-left corner is `at`. */
export function drawView3d(screen: Screen, at: { x: number; y: number }, area: Area, pos: Position, walls: WallSet): void {
  const plot: Plot = (x, y, colour) => {
    if (x >= 0 && y >= 0 && x < VIEW_SIZE && y < VIEW_SIZE) screen.pset(at.x + x, at.y + y, colour);
  };
  const styleOf = (type: number): WallStyle | undefined => (type === 0 ? undefined : (walls[type] ?? walls[1]));

  const indoor = area.indoor(pos.x, pos.y);
  screen.fillRect(at.x, at.y, VIEW_SIZE, CENTRE, indoor ? area.data.ceiling : area.data.sky);
  screen.fillRect(at.x, at.y + CENTRE, VIEW_SIZE, CENTRE, indoor ? area.data.floor : area.data.ground);
  if (indoor) {
    // Under a roof the far distance is dark.
    const far = PLANE_HALF[VIEW_DEPTH]!;
    screen.fillRect(at.x, at.y + CENTRE - far, VIEW_SIZE, far * 2, C.Black);
  }

  const sides: [Dir, boolean][] = [[turn(pos.facing, -1), false], [turn(pos.facing, 1), true]];
  // Far to near, so nearer walls cover what stands behind them.
  for (let depth = VIEW_DEPTH - 1; depth >= 0; depth--) {
    const out = reach(depth + 1);
    for (let lateral = -out; lateral <= out; lateral++) {
      const cell = cellAhead(pos, depth, lateral);
      const style = styleOf(area.wall(cell.x, cell.y, pos.facing));
      if (style) drawFront(plot, depth, lateral, style, area.door(cell.x, cell.y, pos.facing) !== DOOR_NONE);
    }
    // Side walls from the outside in: each hides the squares beyond it.
    for (let lateral = out; lateral >= 0; lateral--) {
      for (const [dir, mirror] of sides) {
        const cell = cellAhead(pos, depth, mirror ? lateral : -lateral);
        const style = styleOf(area.wall(cell.x, cell.y, dir));
        if (style) drawSide(plot, depth, lateral, mirror, style, area.door(cell.x, cell.y, dir) !== DOOR_NONE);
      }
    }
  }
}
