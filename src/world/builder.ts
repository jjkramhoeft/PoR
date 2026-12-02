import {
  type AreaData,
  DOOR_CLOSED,
  DOOR_LOCKED,
  DOOR_NONE,
  DX,
  DY,
  type Dir,
  E,
  N,
  PASS_AUTO,
  PASS_OPEN,
  type Position,
  S,
  W,
  opposite,
} from "./area";

/** The settings of an area that are not drawn on its grid. */
export type AreaSettings = Pick<
  AreaData,
  "wallSet" | "sky" | "ground" | "ceiling" | "floor" | "areaMapAllowed" | "rest" | "events" | "lair"
> & { start: Position };

/**
 * Draws an area in code: walls are put on both sides of an edge at once, so
 * neighbouring squares always agree. Rectangles take inclusive corners.
 */
export class AreaBuilder {
  private readonly walls: number[];
  private readonly doors: number[];
  private readonly block: number[];
  private readonly indoorCells: number[];

  constructor(
    readonly id: string,
    readonly name: string,
    readonly width: number,
    readonly height: number,
  ) {
    const cells = width * height;
    this.walls = new Array<number>(cells * 4).fill(0);
    this.doors = new Array<number>(cells * 4).fill(DOOR_NONE);
    this.block = new Array<number>(cells * 4).fill(PASS_AUTO);
    this.indoorCells = new Array<number>(cells).fill(0);
  }

  private inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  /** Apply `set` to a side and to the matching side of the neighbouring square. */
  private both(x: number, y: number, dir: Dir, set: (index: number) => void): void {
    if (!this.inBounds(x, y)) throw new Error(`${this.id}: ${x},${y} is off the map`);
    set((y * this.width + x) * 4 + dir);
    const nx = x + DX[dir]!;
    const ny = y + DY[dir]!;
    if (this.inBounds(nx, ny)) set((ny * this.width + nx) * 4 + opposite(dir));
  }

  /** A wall of the given type on one edge. Type 0 removes the wall and its door. */
  wall(x: number, y: number, dir: Dir, type: number): this {
    this.both(x, y, dir, (i) => {
      this.walls[i] = type;
      if (type === 0) this.doors[i] = DOOR_NONE;
    });
    return this;
  }

  /** A wall along the north side of the squares x0..x1 of row y. */
  hwall(x0: number, x1: number, y: number, type: number): this {
    for (let x = x0; x <= x1; x++) this.wall(x, y, N, type);
    return this;
  }

  /** A wall along the west side of the squares y0..y1 of column x. */
  vwall(x: number, y0: number, y1: number, type: number): this {
    for (let y = y0; y <= y1; y++) this.wall(x, y, W, type);
    return this;
  }

  /** Walls round the outline of a rectangle. */
  box(x0: number, y0: number, x1: number, y1: number, type: number): this {
    for (let x = x0; x <= x1; x++) this.wall(x, y0, N, type).wall(x, y1, S, type);
    for (let y = y0; y <= y1; y++) this.wall(x0, y, W, type).wall(x1, y, E, type);
    return this;
  }

  /** Mark a rectangle as being under a roof. */
  indoor(x0: number, y0: number, x1: number, y1: number): this {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) this.indoorCells[y * this.width + x] = 1;
    }
    return this;
  }

  /** A walled rectangle under a roof. */
  room(x0: number, y0: number, x1: number, y1: number, type: number): this {
    return this.box(x0, y0, x1, y1, type).indoor(x0, y0, x1, y1);
  }

  /** A door in an existing wall. */
  door(x: number, y: number, dir: Dir, kind: number = DOOR_CLOSED): this {
    this.both(x, y, dir, (i) => {
      if (this.walls[i] === 0) throw new Error(`${this.id}: no wall for the door at ${x},${y}`);
      this.doors[i] = kind;
    });
    return this;
  }

  /** Make an existing wall walkable while it keeps its look. */
  illusion(x: number, y: number, dir: Dir): this {
    this.both(x, y, dir, (i) => {
      if (this.walls[i] === 0) throw new Error(`${this.id}: no wall to see through at ${x},${y}`);
      this.block[i] = PASS_OPEN;
    });
    return this;
  }

  build(settings: AreaSettings): AreaData {
    return {
      id: this.id,
      name: this.name,
      width: this.width,
      height: this.height,
      walls: this.walls.slice(),
      doors: this.doors.slice(),
      block: this.block.slice(),
      indoor: this.indoorCells.slice(),
      ...settings,
    };
  }
}

/**
 * An area as a text drawing, for tests and for checking a map by eye. Walls
 * are shown as seen from the square to their south or east: `-` and `|` are
 * walls, `D` a door, `L` a barred door, `H` one that is hard to open and `~` an
 * illusionary wall; `.` marks squares under a roof.
 */
export function areaToText(data: AreaData): string {
  const side = (x: number, y: number, dir: Dir): string | undefined => {
    if (x < 0 || y < 0 || x >= data.width || y >= data.height) return undefined;
    const i = (y * data.width + x) * 4 + dir;
    if (data.walls[i] === 0) return undefined;
    if (data.block[i] === PASS_OPEN) return "~";
    if (data.doors[i] === DOOR_CLOSED) return "D";
    if (data.doors[i] === DOOR_NONE) return dir === N || dir === S ? "-" : "|";
    return data.doors[i] === DOOR_LOCKED ? "L" : "H";
  };
  const lines: string[] = [];
  for (let y = 0; y <= data.height; y++) {
    let edge = "";
    let row = "";
    for (let x = 0; x <= data.width; x++) {
      edge += "+";
      if (x < data.width) edge += (side(x, y, N) ?? side(x, y - 1, S) ?? " ").repeat(2);
      if (y < data.height) {
        row += side(x, y, W) ?? side(x - 1, y, E) ?? " ";
        if (x < data.width) row += data.indoor[y * data.width + x] === 1 ? ". " : "  ";
      }
    }
    lines.push(edge);
    if (y < data.height) lines.push(row);
  }
  return lines.join("\n");
}
