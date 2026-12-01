import { describe, expect, it } from "vitest";
import { C } from "../gfx/palette";
import { Screen } from "../gfx/screen";
import { Area, type Dir, E, N, type Position, S, W } from "./area";
import { MAP_CELL, drawAreaMap, mapScroll } from "./areaMap";
import { AreaBuilder, type AreaSettings } from "./builder";
import { VIEW_SIZE, drawView3d } from "./view3d";
import { BRICK, DOOR_COLOURS, STONE, TEST_WALLS, TIMBER, doorColour, patternColour } from "./walls";

const SETTINGS: AreaSettings = {
  wallSet: "test",
  sky: C.Cyan,
  ground: C.Green,
  ceiling: C.Purple,
  floor: C.DarkGrey,
  areaMapAllowed: true,
  start: { x: 0, y: 0, facing: N },
};

const ORIGIN = { x: 24, y: 24 };
const at = (x: number, y: number, facing: Dir): Position => ({ x, y, facing });

/** Draw the view and return a reader of view pixels (0..87 each way). */
function view(b: AreaBuilder, pos: Position): (x: number, y: number) => number {
  const screen = new Screen();
  drawView3d(screen, ORIGIN, new Area(b.build(SETTINGS)), pos, TEST_WALLS);
  return (x, y) => screen.pget(ORIGIN.x + x, ORIGIN.y + y);
}

const stone = TEST_WALLS[STONE]!;
const brick = TEST_WALLS[BRICK]!;
const timber = TEST_WALLS[TIMBER]!;
const isStoneFront = (c: number) => c === stone.front.face || c === stone.front.joint;
const isStoneSide = (c: number) => c === stone.side.face || c === stone.side.joint;

describe("wall patterns", () => {
  it("draws staggered one-pixel joints", () => {
    const row = (v: number) =>
      Array.from({ length: 56 }, (_, u) => (patternColour(brick.front, 8, 4, true, u, 56, v, 56) === brick.front.joint ? "|" : "."))
        .join("");
    expect(row(3).split("|").map((s) => s.length)).toEqual([14, 13, 13, 13]);
    expect(row(10).split("|").map((s) => s.length)).toEqual([7, 13, 13, 13, 6]);
    expect(row(7)).toBe("|".repeat(56)); // the joint between the first two courses
    expect(row(0)).not.toContain("||");
  });

  it("leaves planks without horizontal joints", () => {
    for (let v = 0; v < 24; v++) expect(patternColour(timber.front, 1, 4, false, 3, 24, v, 24)).toBe(timber.front.face);
    expect(patternColour(timber.front, 1, 4, false, 6, 24, 5, 24)).toBe(timber.front.joint);
  });

  it("puts a door in the middle of the wall, standing on the floor", () => {
    expect(doorColour(13, 56, 40, 56, true)).toBeUndefined();
    expect(doorColour(14, 56, 40, 56, true)).toBe(DOOR_COLOURS.frame);
    expect(doorColour(20, 56, 40, 56, true)).toBe(DOOR_COLOURS.leaf);
    expect(doorColour(41, 56, 55, 56, true)).toBe(DOOR_COLOURS.frame);
    expect(doorColour(42, 56, 55, 56, true)).toBeUndefined();
    expect(doorColour(28, 56, 10, 56, true)).toBeUndefined();
    // Even the smallest wall keeps a visible leaf.
    expect(doorColour(3, 8, 5, 8, false)).toBe(DOOR_COLOURS.leaf);
  });
});

describe("drawView3d", () => {
  it("shows sky over ground in the open and ceiling over floor under a roof", () => {
    const open = view(new AreaBuilder("t", "T", 9, 9), at(4, 4, N));
    expect(open(44, 0)).toBe(C.Cyan);
    expect(open(44, 43)).toBe(C.Cyan);
    expect(open(44, 44)).toBe(C.Green);
    expect(open(0, 87)).toBe(C.Green);

    const roofed = view(new AreaBuilder("t", "T", 9, 9).indoor(0, 0, 8, 8), at(4, 4, N));
    expect(roofed(44, 0)).toBe(C.Purple);
    expect(roofed(44, 87)).toBe(C.DarkGrey);
    expect(roofed(44, 44)).toBe(C.Black); // the dark distance
  });

  it("draws a facing wall 56, 24 or 8 pixels across, by its distance", () => {
    for (const [steps, half] of [[0, 28], [1, 12], [2, 4]] as const) {
      const px = view(new AreaBuilder("t", "T", 9, 9).wall(4, 6 - steps, N, STONE), at(4, 6, N));
      const lo = 44 - half;
      const hi = 43 + half;
      expect(px(lo, lo)).toBe(C.Black); // outline along the top
      expect(isStoneFront(px(lo, lo + 1))).toBe(true);
      expect(isStoneFront(px(hi, hi))).toBe(true);
      expect(px(lo - 1, 44)).toBe(C.Green);
      expect(px(hi + 1, 43)).toBe(C.Cyan);
      expect(px(44, lo - 1)).toBe(C.Cyan);
      expect(px(44, hi + 1)).toBe(C.Green);
    }
  });

  it("draws nothing four squares away", () => {
    const px = view(new AreaBuilder("t", "T", 9, 9).wall(4, 3, N, STONE), at(4, 6, N));
    for (let x = 0; x < VIEW_SIZE; x++) {
      expect(px(x, 43)).toBe(C.Cyan);
      expect(px(x, 44)).toBe(C.Green);
    }
  });

  it("slants the walls beside the party towards the middle", () => {
    const b = new AreaBuilder("t", "T", 9, 9).vwall(4, 0, 8, STONE).vwall(5, 0, 8, STONE);
    const px = view(b, at(4, 6, N));
    for (const x of [0, 10, 20, 30, 39]) {
      for (const col of [x, 87 - x]) {
        expect(px(col, x)).toBe(C.Black); // top outline, one pixel down per pixel in
        expect(px(col, x - 1)).toBe(x === 0 ? 0 : C.Cyan);
        expect(isStoneSide(px(col, 87 - x)) || px(col, 87 - x) === C.Black).toBe(true);
      }
    }
    // The corridor runs on past the last plane: open in the middle.
    expect(px(44, 43)).toBe(C.Cyan);
    expect(px(44, 44)).toBe(C.Green);
  });

  it("puts a wall beside the party on the left or the right, by the facing", () => {
    const isBrickSide = (c: number) => c === brick.side.face || c === brick.side.joint;
    const px = view(new AreaBuilder("t", "T", 9, 9).wall(4, 6, W, BRICK), at(4, 6, N));
    expect(isBrickSide(px(2, 46))).toBe(true);
    expect(px(85, 46)).toBe(C.Green);
    const turned = view(new AreaBuilder("t", "T", 9, 9).wall(4, 6, W, BRICK), at(4, 6, S));
    expect(isBrickSide(turned(85, 46))).toBe(true);
    expect(turned(2, 46)).toBe(C.Green);
  });

  it("covers far walls with near ones", () => {
    const b = new AreaBuilder("t", "T", 9, 9).wall(4, 6, N, BRICK).wall(4, 5, N, STONE).wall(4, 4, N, STONE);
    const px = view(b, at(4, 6, N));
    for (let y = 17; y < 72; y++) {
      const c = px(44, y);
      expect(c === brick.front.face || c === brick.front.joint).toBe(true);
    }
  });

  it("sees walls of the squares beside the path ahead", () => {
    // A wall across the view two squares to the left, one step ahead: it fills the left edge.
    const px = view(new AreaBuilder("t", "T", 9, 9).wall(2, 5, N, STONE), at(4, 6, N));
    expect(isStoneFront(px(2, 44))).toBe(true);
    expect(px(8, 44)).toBe(C.Green);
  });

  it("draws doors on facing and on side walls", () => {
    const b = new AreaBuilder("t", "T", 9, 9).wall(4, 6, N, STONE).door(4, 6, N).wall(4, 6, E, STONE).door(4, 6, E);
    const px = view(b, at(4, 6, N));
    expect(px(40, 60)).toBe(DOOR_COLOURS.leaf);
    expect(px(30, 71)).toBe(DOOR_COLOURS.frame);
    expect(px(80, 60)).toBe(DOOR_COLOURS.leaf);
    const count = (colour: number) => {
      let n = 0;
      for (let y = 0; y < VIEW_SIZE; y++) for (let x = 0; x < VIEW_SIZE; x++) if (px(x, y) === colour) n++;
      return n;
    };
    expect(count(DOOR_COLOURS.knob)).toBe(4); // one 2x2 knob, on the facing door only
  });

  it("stays inside its 88x88 window", () => {
    const b = new AreaBuilder("t", "T", 9, 9);
    for (let i = 0; i < 9; i++) b.hwall(0, 8, i, i % 2 ? STONE : BRICK).vwall(i, 0, 8, TIMBER);
    const screen = new Screen();
    screen.clear(C.Purple);
    const area = new Area(b.build({ ...SETTINGS, ceiling: C.Black }));
    for (const facing of [N, E, S, W]) drawView3d(screen, ORIGIN, area, at(4, 4, facing), TEST_WALLS);
    for (let y = 0; y < screen.h; y++) {
      for (let x = 0; x < screen.w; x++) {
        const inside = x >= ORIGIN.x && y >= ORIGIN.y && x < ORIGIN.x + VIEW_SIZE && y < ORIGIN.y + VIEW_SIZE;
        expect(screen.pget(x, y) === C.Purple).toBe(!inside);
      }
    }
  });
});

describe("drawAreaMap", () => {
  const area = new Area(new AreaBuilder("t", "T", 16, 16).box(0, 0, 15, 15, STONE).wall(3, 2, E, BRICK).build(SETTINGS));
  const draw = (pos: Position, marker = true) => {
    const screen = new Screen();
    screen.clear(C.Purple);
    drawAreaMap(screen, ORIGIN, area, pos, marker);
    return (x: number, y: number) => screen.pget(ORIGIN.x + x, ORIGIN.y + y);
  };

  it("keeps the party in the middle until the map's edge stops the window", () => {
    expect(mapScroll(0, 16)).toBe(0);
    expect(mapScroll(5, 16)).toBe(0);
    expect(mapScroll(7, 16)).toBe(2);
    expect(mapScroll(11, 16)).toBe(5);
    expect(mapScroll(15, 16)).toBe(5);
    expect(mapScroll(3, 8)).toBe(0);
  });

  it("draws walls as white lines on black", () => {
    const px = draw(at(0, 0, N));
    expect(px(0, 0)).toBe(C.White); // outer wall, north-west corner
    expect(px(40, 0)).toBe(C.White);
    expect(px(40, 1)).toBe(C.Black);
    // The wall east of square 3,2 straddles the edge between columns 3 and 4.
    expect(px(4 * MAP_CELL - 1, 2 * MAP_CELL + 4)).toBe(C.White);
    expect(px(4 * MAP_CELL, 2 * MAP_CELL + 4)).toBe(C.White);
    expect(px(4 * MAP_CELL + 1, 2 * MAP_CELL + 4)).toBe(C.Black);
    expect(px(4 * MAP_CELL, 4 * MAP_CELL)).toBe(C.Black);
  });

  it("marks the party with an arrow that points the way it faces and blinks", () => {
    const tip = (facing: Dir) => {
      const px = draw(at(2, 2, facing));
      const yellow: [number, number][] = [];
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (px(16 + x, 16 + y) === C.Yellow) yellow.push([x, y]);
      return {
        count: yellow.length,
        minX: Math.min(...yellow.map((p) => p[0])),
        minY: Math.min(...yellow.map((p) => p[1])),
        // The arrow head is the full-width row or column next to the tip.
        top: yellow.filter((p) => p[1] === 3).length,
        left: yellow.filter((p) => p[0] === 3).length,
      };
    };
    expect(tip(N)).toMatchObject({ count: 18, minX: 1, minY: 1, top: 6 });
    expect(tip(S)).toMatchObject({ count: 18, minX: 1, minY: 1 });
    expect(tip(W)).toMatchObject({ count: 18, left: 6 });
    expect(tip(N).top).not.toBe(tip(S).top);
    const dark = draw(at(2, 2, N), false);
    for (let y = 0; y < 88; y++) for (let x = 0; x < 88; x++) expect(dark(x, y)).not.toBe(C.Yellow);
  });

  it("scrolls with the party and stays inside its window", () => {
    const px = draw(at(15, 15, E));
    expect(px(87, 87)).toBe(C.White); // south-east corner of the map
    expect(px(10 * MAP_CELL + 3, 10 * MAP_CELL + 3)).toBe(C.Yellow);
    const screen = new Screen();
    screen.clear(C.Purple);
    drawAreaMap(screen, ORIGIN, area, at(0, 0, N), true);
    expect(screen.pget(ORIGIN.x - 1, ORIGIN.y)).toBe(C.Purple);
    expect(screen.pget(ORIGIN.x, ORIGIN.y - 1)).toBe(C.Purple);
    expect(screen.pget(ORIGIN.x + 88, ORIGIN.y + 87)).toBe(C.Purple);
    expect(screen.pget(ORIGIN.x + 87, ORIGIN.y + 88)).toBe(C.Purple);
  });
});
