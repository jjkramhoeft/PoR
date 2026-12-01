import { C } from "../gfx/palette";

/** Face and joint colours of a wall surface. */
export interface WallColours {
  face: number;
  joint: number;
}

/**
 * How one wall type is drawn. Walls are not stored pictures: the pattern is
 * laid out afresh at each size, so joints stay one pixel wide at any distance.
 * The three entries of `courses` and `blocks` are for walls one, two and
 * three squares away (56, 24 and 8 pixels across). Each count halves from
 * one distance to the next, so the joints of neighbouring walls line up.
 */
export interface WallStyle {
  name: string;
  /** Colours of a wall seen head-on. */
  front: WallColours;
  /** Colours of a wall running away from the viewer, a shade darker. */
  side: WallColours;
  /** Rows of blocks. 1 leaves the wall without horizontal joints. */
  courses: readonly [number, number, number];
  /** Blocks across one wall. */
  blocks: readonly [number, number, number];
  /** Shift every other row by half a block, as in brickwork. */
  stagger: boolean;
}

/** The wall types of a group of areas. Index 0 is "no wall" and stays empty. */
export type WallSet = readonly (WallStyle | undefined)[];

export const STONE = 1;
export const BRICK = 2;
export const TIMBER = 3;

/** Placeholder wall set of the test area: dressed stone, brick and upright planks. */
export const TEST_WALLS: WallSet = [
  undefined,
  {
    name: "stone",
    front: { face: C.LightGrey, joint: C.Grey },
    side: { face: C.Grey, joint: C.DarkGrey },
    courses: [4, 2, 1],
    blocks: [2, 1, 1],
    stagger: true,
  },
  {
    name: "brick",
    front: { face: C.LightRed, joint: C.Red },
    side: { face: C.Red, joint: C.Black },
    courses: [8, 4, 2],
    blocks: [4, 2, 1],
    stagger: true,
  },
  {
    name: "timber",
    front: { face: C.Orange, joint: C.Brown },
    side: { face: C.Brown, joint: C.Black },
    courses: [1, 1, 1],
    blocks: [8, 4, 2],
    stagger: false,
  },
];

export const WALL_SETS: Readonly<Record<string, WallSet>> = { test: TEST_WALLS };

export const DOOR_COLOURS = { leaf: C.Blue, frame: C.Black, knob: C.Yellow } as const;
/** Outline along the top of every wall and down the far end of a side wall. */
export const EDGE_COLOUR = C.Black;

/**
 * Colour of one pixel of a wall's block pattern. `u` and `v` count pixels
 * from the wall's top-left corner; `uSize` and `vSize` are the wall's width
 * and its height in this pixel column.
 */
export function patternColour(
  colours: WallColours,
  courses: number,
  blocks: number,
  stagger: boolean,
  u: number,
  uSize: number,
  v: number,
  vSize: number,
): number {
  const course = Math.floor((v * courses) / vSize);
  if (course > 0 && v === Math.ceil((course * vSize) / courses)) return colours.joint;
  const shift = stagger && course % 2 === 1 ? 0.5 : 0;
  const block = Math.floor((u * blocks) / uSize + shift) - shift;
  if (block > 0 && u === Math.ceil((block * uSize) / blocks)) return colours.joint;
  return colours.face;
}

/**
 * Colour of a door pixel, or undefined outside the door. The door fills the
 * middle half of the wall's width and the lower 70% of its height.
 */
export function doorColour(u: number, uSize: number, v: number, vSize: number, withKnob: boolean): number | undefined {
  const u0 = Math.round(uSize / 4);
  const u1 = uSize - u0;
  const v0 = Math.round(vSize * 0.3);
  if (u < u0 || u >= u1 || v < v0) return undefined;
  if (u === u0 || u === u1 - 1 || v === v0) return DOOR_COLOURS.frame;
  if (withKnob) {
    const size = uSize >= 48 ? 2 : 1;
    const ku = u1 - 2 - size - Math.round(uSize / 28);
    const kv = Math.round(vSize * 0.66);
    if (u >= ku && u < ku + size && v >= kv && v < kv + size) return DOOR_COLOURS.knob;
  }
  return DOOR_COLOURS.leaf;
}
