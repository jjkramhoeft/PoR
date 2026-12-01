import { C } from "./palette";
import { CELL, COLS, type Screen } from "./screen";

/** A run of frame cells on the 40x25 grid. */
export interface FrameLine {
  col: number;
  row: number;
  len: number;
  dir: "h" | "v";
}

export type FrameCell = "h" | "v" | "stud";

export function hLine(col: number, row: number, len: number): FrameLine {
  return { col, row, len, dir: "h" };
}

export function vLine(col: number, row: number, len: number): FrameLine {
  return { col, row, len, dir: "v" };
}

/** The four sides of a box whose corners are the given cells (inclusive). */
export function rectLines(col0: number, row0: number, col1: number, row1: number): FrameLine[] {
  return [
    hLine(col0, row0, col1 - col0 + 1),
    hLine(col0, row1, col1 - col0 + 1),
    vLine(col0, row0, row1 - row0 + 1),
    vLine(col1, row0, row1 - row0 + 1),
  ];
}

/**
 * Resolve lines to cells. A cell where a horizontal and a vertical line meet
 * is a corner or a junction and becomes a stud; the rest keep their line's
 * direction, also where two lines of the same direction overlap.
 * Keys are `row * COLS + col`.
 */
export function frameCells(lines: readonly FrameLine[]): Map<number, FrameCell> {
  const cells = new Map<number, FrameCell>();
  for (const line of lines) {
    for (let i = 0; i < line.len; i++) {
      const col = line.col + (line.dir === "h" ? i : 0);
      const row = line.row + (line.dir === "v" ? i : 0);
      const key = row * COLS + col;
      const seen = cells.get(key);
      cells.set(key, seen === undefined || seen === line.dir ? line.dir : "stud");
    }
  }
  return cells;
}

/** 8x8 tile art for a frame, as rows of palette letters. '.' is left untouched. */
export interface FrameTheme {
  h: readonly string[];
  v: readonly string[];
  stud: readonly string[];
  colours: Readonly<Record<string, number>>;
}

/** A chain of rings, lit from the top left, with square studs at the joints. */
export const CHAIN_THEME: FrameTheme = {
  h: [
    "..bbbb..",
    ".bb..bb.",
    "bb....bb",
    "b......a",
    "b......a",
    "bb....aa",
    ".ba..aa.",
    "..aaaa..",
  ],
  v: [
    "..bbbb..",
    ".bb..bb.",
    "bb....bb",
    "b......a",
    "b......a",
    "bb....aa",
    ".ba..aa.",
    "..aaaa..",
  ],
  stud: [
    ".ssssss.",
    "shhhhhsd",
    "shsssssd",
    "shsssssd",
    "shsssssd",
    "shsssssd",
    "ssssssdd",
    ".dddddd.",
  ],
  colours: { a: C.Red, b: C.LightRed, s: C.Yellow, h: C.White, d: C.Orange },
};

function drawTile(screen: Screen, x: number, y: number, tile: readonly string[], theme: FrameTheme): void {
  for (let r = 0; r < CELL; r++) {
    const row = tile[r]!;
    for (let c = 0; c < CELL; c++) {
      const colour = theme.colours[row[c]!];
      if (colour !== undefined) screen.pset(x + c, y + r, colour);
    }
  }
}

export function drawFrame(screen: Screen, lines: readonly FrameLine[], theme: FrameTheme = CHAIN_THEME): void {
  for (const [key, kind] of frameCells(lines)) {
    const col = key % COLS;
    const row = Math.floor(key / COLS);
    drawTile(screen, col * CELL, row * CELL, theme[kind], theme);
  }
}
