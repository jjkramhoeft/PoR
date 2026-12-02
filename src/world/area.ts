/**
 * A map block: a grid of squares with walls on the edges between them, not
 * in the squares. Every square has four sides (N, E, S, W) and each side has
 * its own wall type and door, so a wall can look different from either side.
 */

import type { AreaEvents } from "../events/script";

/** Compass directions, clockwise from north. Also the index of a square's side. */
export type Dir = 0 | 1 | 2 | 3;
export const N: Dir = 0;
export const E: Dir = 1;
export const S: Dir = 2;
export const W: Dir = 3;
export const DIR_LETTERS = "NESW";

/** Step along each direction. (0,0) is the north-west corner, y grows southwards. */
export const DX: readonly number[] = [0, 1, 0, -1];
export const DY: readonly number[] = [-1, 0, 1, 0];

/** Turn by quarter turns: positive to the right (clockwise), negative to the left. */
export function turn(dir: Dir, quarterTurnsRight: number): Dir {
  return ((((dir + quarterTurnsRight) % 4) + 4) % 4) as Dir;
}

export function opposite(dir: Dir): Dir {
  return turn(dir, 2);
}

/**
 * Door on a side. A plain door opens when walked into; a barred one has to
 * be forced or picked, and comes easy or hard to open. The four values are
 * the map file's two bits per side. [FAQ 12.2.5.1]
 */
export const DOOR_NONE = 0;
export const DOOR_CLOSED = 1;
export const DOOR_LOCKED = 2;
export const DOOR_LOCKED_HARD = 3;

function barred(door: number | undefined): boolean {
  return door === DOOR_LOCKED || door === DOOR_LOCKED_HARD;
}

/**
 * Override of what a side lets through. With PASS_AUTO the wall and door
 * decide. PASS_OPEN under wall art is an illusionary wall; PASS_CLOSED
 * without wall art is an unseen barrier.
 */
export const PASS_AUTO = 0;
export const PASS_OPEN = 1;
export const PASS_CLOSED = 2;

/** Where the party stands and which way it looks. */
export interface Position {
  x: number;
  y: number;
  facing: Dir;
}

/**
 * An area as stored (plain JSON). The per-side arrays are indexed
 * `(y * width + x) * 4 + dir`; `indoor` is indexed `y * width + x`.
 * Colours are palette indices.
 */
export interface AreaData {
  id: string;
  name: string;
  width: number;
  height: number;
  /** Name of the wall set that gives the wall types their look. */
  wallSet: string;
  /** Wall type per side: 0 for none, otherwise an index into the wall set. */
  walls: number[];
  /** DOOR_* per side. */
  doors: number[];
  /** PASS_* per side. */
  block: number[];
  /** 1 for squares under a roof. */
  indoor: number[];
  sky: number;
  ground: number;
  ceiling: number;
  floor: number;
  /** False for areas where the overhead view is not offered. */
  areaMapAllowed: boolean;
  start: Position;
  /** How safely the party rests here; left out, nothing disturbs it. [FAQ 12.4.2] */
  rest?: { quietMinutes: number; interruptChance: number };
  /** The area's events: scripts, the squares that set them off, random encounters. */
  events?: AreaEvents;
  /** True for a lair: its flags are forgotten each time it is entered, so its monsters and treasure are there again. [FAQ 6.14] */
  lair?: boolean;
}

/** What happens when the party tries to leave a square through one side. */
export type Passage = "open" | "wall" | "locked" | "edge";

/** A loaded area. Doors can change while playing, so the door table is a private copy. */
export class Area {
  readonly width: number;
  readonly height: number;
  private readonly doors: number[];

  constructor(readonly data: AreaData) {
    this.width = data.width;
    this.height = data.height;
    const cells = data.width * data.height;
    const sides: [string, number[]][] = [["walls", data.walls], ["doors", data.doors], ["block", data.block]];
    for (const [name, table] of sides) {
      if (table.length !== cells * 4) throw new Error(`area ${data.id}: ${name} needs ${cells * 4} entries`);
    }
    if (data.indoor.length !== cells) throw new Error(`area ${data.id}: indoor needs ${cells} entries`);
    if (!this.inBounds(data.start.x, data.start.y)) throw new Error(`area ${data.id}: start is off the map`);
    this.doors = data.doors.slice();
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  private side(x: number, y: number, dir: Dir): number {
    return (y * this.width + x) * 4 + dir;
  }

  /** Wall type on a side, 0 for none and for squares off the map. */
  wall(x: number, y: number, dir: Dir): number {
    return this.inBounds(x, y) ? this.data.walls[this.side(x, y, dir)]! : 0;
  }

  door(x: number, y: number, dir: Dir): number {
    return this.inBounds(x, y) ? this.doors[this.side(x, y, dir)]! : DOOR_NONE;
  }

  indoor(x: number, y: number): boolean {
    return this.inBounds(x, y) && this.data.indoor[y * this.width + x] === 1;
  }

  /** Whether the party can leave a square through one side, judged from inside that square. */
  passage(x: number, y: number, dir: Dir): Passage {
    if (!this.inBounds(x, y) || !this.inBounds(x + DX[dir]!, y + DY[dir]!)) return "edge";
    const at = this.side(x, y, dir);
    const block = this.data.block[at];
    if (block === PASS_OPEN) return "open";
    if (block === PASS_CLOSED) return "wall";
    if (barred(this.doors[at])) return "locked";
    if (this.doors[at] === DOOR_CLOSED) return "open";
    return this.data.walls[at] === 0 ? "open" : "wall";
  }

  /** The door table as it stands, for a saved game. */
  get doorTable(): number[] {
    return this.doors.slice();
  }

  /** Put a saved door table back. A table of the wrong size is ignored. */
  restoreDoors(table: readonly number[]): void {
    if (table.length !== this.doors.length) return;
    for (let i = 0; i < table.length; i++) this.doors[i] = table[i]!;
  }

  /** Unlock a door for good, from both sides. */
  unlock(x: number, y: number, dir: Dir): void {
    if (!this.inBounds(x, y)) return;
    const near = this.side(x, y, dir);
    if (barred(this.doors[near])) this.doors[near] = DOOR_CLOSED;
    const nx = x + DX[dir]!;
    const ny = y + DY[dir]!;
    if (!this.inBounds(nx, ny)) return;
    const far = this.side(nx, ny, opposite(dir));
    if (barred(this.doors[far])) this.doors[far] = DOOR_CLOSED;
  }
}
