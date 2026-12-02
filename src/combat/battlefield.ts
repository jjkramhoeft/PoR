/**
 * The battlefield: a grid of tiles a fight is played on. The original's is
 * 50 columns by 25 rows, of which the screen shows 7 by 7. [FAQ 7.11.1]
 */

export const FIELD_W = 50;
export const FIELD_H = 25;

export const FLOOR = 0;
/** Blocks both movement and sight. */
export const WALL = 1;

/** The eight directions of the combat map, clockwise from north. */
export type Dir8 = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const DX8: readonly number[] = [0, 1, 1, 1, 0, -1, -1, -1];
export const DY8: readonly number[] = [-1, -1, 0, 1, 1, 1, 0, -1];
export const DIRS8: readonly Dir8[] = [0, 1, 2, 3, 4, 5, 6, 7];

export function isDiagonal(dir: Dir8): boolean {
  return dir % 2 === 1;
}

export interface Point {
  x: number;
  y: number;
}

/** True for two different tiles that touch, corners included. */
export function adjacent(a: Point, b: Point): boolean {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return dx <= 1 && dy <= 1 && dx + dy > 0;
}

/**
 * Distance in half squares: a straight step is 2 and a diagonal one 3, so
 * 12 west and 5 south is 29, which the game shows as 14. [FAQ 2.6]
 */
export function distance2(a: Point, b: Point): number {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return 2 * Math.max(dx, dy) + Math.min(dx, dy);
}

/** Distance in squares, fractions dropped. */
export function distance(a: Point, b: Point): number {
  return Math.floor(distance2(a, b) / 2);
}

/** The direction that points most nearly from one tile to another; north if they are the same. */
export function directionTo(from: Point, to: Point): Dir8 {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return 0;
  // Eighths of a turn, clockwise from north, with y growing southwards.
  const eighth = Math.round(Math.atan2(dx, -dy) / (Math.PI / 4));
  return (((eighth % 8) + 8) % 8) as Dir8;
}

export class Battlefield {
  readonly tiles: Uint8Array;
  /** True for open country, where what stands in the way is trees and rocks rather than walls. */
  outdoor = false;

  constructor(
    readonly w = FIELD_W,
    readonly h = FIELD_H,
  ) {
    this.tiles = new Uint8Array(w * h);
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  /** The tile at a position; everything off the field counts as wall. */
  tile(x: number, y: number): number {
    return this.inBounds(x, y) ? this.tiles[y * this.w + x]! : WALL;
  }

  set(x: number, y: number, tile: number): void {
    if (this.inBounds(x, y)) this.tiles[y * this.w + x] = tile;
  }

  isWall(x: number, y: number): boolean {
    return this.tile(x, y) === WALL;
  }

  /**
   * True if nothing stands between two tiles: a straight line is walked from
   * one to the other and no tile strictly between them may be a wall.
   */
  lineOfSight(from: Point, to: Point): boolean {
    let x = from.x;
    let y = from.y;
    const dx = Math.abs(to.x - x);
    const dy = -Math.abs(to.y - y);
    const sx = x < to.x ? 1 : -1;
    const sy = y < to.y ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (x === to.x && y === to.y) return true;
      if ((x !== from.x || y !== from.y) && this.isWall(x, y)) return false;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
}

/** A field from rows of text for tests and hand-made fights: `#` is wall, anything else floor. */
export function fieldFromText(rows: readonly string[]): Battlefield {
  const field = new Battlefield(Math.max(...rows.map((r) => r.length)), rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "#") field.set(x, y, WALL);
  });
  return field;
}

/** The field as rows of text, `#` for wall and `.` for floor. */
export function fieldToText(field: Battlefield): string[] {
  const rows: string[] = [];
  for (let y = 0; y < field.h; y++) {
    let row = "";
    for (let x = 0; x < field.w; x++) row += field.isWall(x, y) ? "#" : ".";
    rows.push(row);
  }
  return rows;
}
