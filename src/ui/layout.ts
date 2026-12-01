import { type FrameLine, hLine, rectLines, vLine } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Rect } from "../gfx/screen";

/**
 * The three screen layouts. Frame positions are in cells of the 40x25 grid;
 * picture and map areas are in pixels. The roster and status line sit half a
 * cell off the grid, as measured from the C64 reference captures.
 */

/** The command line under the frame, shared by every layout. */
export const MENU_ROW = 24;

export const EXPLORE = {
  background: C.Black,
  lines: [
    ...rectLines(0, 0, 39, 23),
    ...rectLines(2, 2, 14, 14),
    vLine(16, 0, 17),
    hLine(0, 16, 40),
  ] as FrameLine[],
  /** The 88x88 window shared by the 3-D view, pictures and the overland view. */
  picture: { x: 24, y: 24, w: 88, h: 88 } as Rect,
  roster: {
    col: 17,
    /** Last column of the AC and HP figures (right-aligned). */
    acEndCol: 34,
    hpEndCol: 37,
    headerY: 12,
    firstY: 28,
    maxRows: 8,
  },
  status: { col: 17, y: 108 },
  text: { col: 1, row: 17, cols: 38, rows: 6 },
} as const;

export const COMBAT = {
  background: C.DarkGrey,
  lines: [...rectLines(0, 0, 39, 22), vLine(22, 0, 23)] as FrameLine[],
  /** 7x7 tiles of 24x24 pixels. */
  map: { x: 8, y: 8, w: 168, h: 168 } as Rect,
  tile: 24,
  tilesAcross: 7,
  info: { col: 23, row: 1, cols: 16, rows: 21 },
  statusRow: 23,
} as const;

export const FULLSCREEN = {
  background: C.Black,
  lines: rectLines(0, 0, 39, 23),
  text: { col: 1, row: 1, cols: 38, rows: 22 },
} as const;
