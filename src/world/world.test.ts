import { describe, expect, it } from "vitest";
import { buildTestArea } from "../demo/testArea";
import { C } from "../gfx/palette";
import {
  Area,
  DOOR_CLOSED,
  DOOR_LOCKED,
  DOOR_LOCKED_HARD,
  DX,
  DY,
  type Dir,
  E,
  N,
  PASS_CLOSED,
  type Position,
  S,
  W,
  opposite,
  turn,
} from "./area";
import { AreaBuilder, type AreaSettings, areaToText } from "./builder";
import { GameClock, SEARCH_MINUTES, STEP_MINUTES } from "./clock";
import { cellAhead, stepForward, turnAround, turnLeft, turnRight } from "./movement";
import { BRICK, STONE } from "./walls";

const SETTINGS: AreaSettings = {
  wallSet: "test",
  sky: C.Cyan,
  ground: C.Green,
  ceiling: C.Black,
  floor: C.DarkGrey,
  areaMapAllowed: true,
  start: { x: 0, y: 0, facing: N },
};

const at = (x: number, y: number, facing: Dir): Position => ({ x, y, facing });

describe("directions", () => {
  it("turns in quarter turns either way", () => {
    expect(turn(N, 1)).toBe(E);
    expect(turn(N, -1)).toBe(W);
    expect(turn(W, 1)).toBe(N);
    expect(turn(E, 6)).toBe(W);
    expect(opposite(S)).toBe(N);
  });

  it("finds squares ahead and to the side of a position", () => {
    expect(cellAhead(at(5, 5, N), 2, 1)).toEqual({ x: 6, y: 3 });
    expect(cellAhead(at(5, 5, E), 2, 1)).toEqual({ x: 7, y: 6 });
    expect(cellAhead(at(5, 5, S), 1, -1)).toEqual({ x: 6, y: 6 });
    expect(cellAhead(at(5, 5, W), 3, -2)).toEqual({ x: 2, y: 7 });
  });

  it("turns a position without moving it", () => {
    expect(turnLeft(at(2, 3, N))).toEqual(at(2, 3, W));
    expect(turnRight(at(2, 3, W))).toEqual(at(2, 3, N));
    expect(turnAround(at(2, 3, E))).toEqual(at(2, 3, W));
  });
});

describe("AreaBuilder", () => {
  it("puts a wall on both sides of an edge", () => {
    const data = new AreaBuilder("t", "T", 3, 3).wall(1, 1, E, BRICK).build(SETTINGS);
    const area = new Area(data);
    expect(area.wall(1, 1, E)).toBe(BRICK);
    expect(area.wall(2, 1, W)).toBe(BRICK);
    expect(area.wall(1, 1, W)).toBe(0);
  });

  it("walls a room on its outline only and puts it under a roof", () => {
    const area = new Area(new AreaBuilder("t", "T", 4, 4).room(1, 1, 2, 2, STONE).build(SETTINGS));
    expect(area.wall(1, 1, N)).toBe(STONE);
    expect(area.wall(1, 1, W)).toBe(STONE);
    expect(area.wall(1, 1, E)).toBe(0);
    expect(area.wall(2, 2, S)).toBe(STONE);
    expect(area.wall(3, 2, W)).toBe(STONE);
    expect(area.indoor(1, 1)).toBe(true);
    expect(area.indoor(0, 0)).toBe(false);
  });

  it("refuses a door or an illusion where there is no wall", () => {
    const b = new AreaBuilder("t", "T", 3, 3);
    expect(() => b.door(1, 1, N)).toThrow();
    expect(() => b.illusion(1, 1, N)).toThrow();
    expect(() => b.wall(5, 5, N, STONE)).toThrow();
  });

  it("draws an area as text", () => {
    const b = new AreaBuilder("t", "T", 2, 2).box(0, 0, 1, 1, STONE).room(0, 0, 0, 0, STONE);
    b.door(0, 0, E).door(0, 0, S, DOOR_LOCKED);
    expect(areaToText(b.build(SETTINGS))).toBe(
      ["+--+--+", "|. D  |", "+LL+  +", "|     |", "+--+--+"].join("\n"),
    );
  });
});

describe("Area", () => {
  const build = () => {
    const b = new AreaBuilder("t", "T", 3, 3).box(0, 0, 2, 2, STONE);
    b.wall(1, 1, N, STONE).wall(1, 1, E, STONE).door(1, 1, E).wall(1, 1, S, STONE).door(1, 1, S, DOOR_LOCKED);
    b.wall(0, 0, E, STONE).illusion(0, 0, E);
    return b;
  };

  it("tells what each kind of side lets through", () => {
    const area = new Area(build().build(SETTINGS));
    expect(area.passage(1, 1, W)).toBe("open");
    expect(area.passage(1, 1, N)).toBe("wall");
    expect(area.passage(1, 1, E)).toBe("open"); // plain door
    expect(area.passage(1, 1, S)).toBe("locked");
    expect(area.passage(0, 0, E)).toBe("open"); // illusionary wall
    expect(area.passage(0, 0, N)).toBe("edge");
    expect(area.passage(2, 2, E)).toBe("edge");
  });

  it("can close a side that has no wall", () => {
    const data = build().build(SETTINGS);
    data.block[(1 * 3 + 1) * 4 + W] = PASS_CLOSED;
    expect(new Area(data).passage(1, 1, W)).toBe("wall");
  });

  it("unlocks a door from both sides without touching the stored area", () => {
    const data = build().build(SETTINGS);
    const area = new Area(data);
    area.unlock(1, 1, S);
    expect(area.door(1, 1, S)).toBe(DOOR_CLOSED);
    expect(area.door(1, 2, N)).toBe(DOOR_CLOSED);
    expect(area.passage(1, 2, N)).toBe("open");
    expect(new Area(data).passage(1, 1, S)).toBe("locked");
  });

  it("bars the way at a hard-to-open door until it is unlocked", () => {
    const b = new AreaBuilder("t", "T", 2, 1).box(0, 0, 1, 0, STONE);
    b.wall(0, 0, E, STONE).door(0, 0, E, DOOR_LOCKED_HARD);
    const data = b.build(SETTINGS);
    expect(areaToText(data)).toBe(["+--+--+", "|  H  |", "+--+--+"].join("\n"));
    const area = new Area(data);
    expect(area.passage(0, 0, E)).toBe("locked");
    expect(area.passage(1, 0, W)).toBe("locked");
    area.unlock(0, 0, E);
    expect(area.passage(0, 0, E)).toBe("open");
    expect(area.door(1, 0, W)).toBe(DOOR_CLOSED);
  });

  it("has no walls off the map", () => {
    const area = new Area(build().build(SETTINGS));
    expect(area.wall(-1, 0, E)).toBe(0);
    expect(area.wall(3, 3, N)).toBe(0);
    expect(area.indoor(9, 9)).toBe(false);
  });

  it("rejects tables of the wrong size", () => {
    const data = build().build(SETTINGS);
    data.walls.pop();
    expect(() => new Area(data)).toThrow();
  });
});

describe("stepForward", () => {
  const area = new Area(
    new AreaBuilder("t", "T", 3, 1).box(0, 0, 2, 0, STONE).wall(1, 0, E, STONE).door(1, 0, E, DOOR_LOCKED).build(SETTINGS),
  );

  it("moves one square through an open side and keeps the facing", () => {
    expect(stepForward(area, at(0, 0, E))).toEqual({ pos: at(1, 0, E) });
  });

  it("stays put and says why when the way is shut", () => {
    expect(stepForward(area, at(0, 0, N))).toEqual({ pos: at(0, 0, N), blockedBy: "edge" });
    expect(stepForward(area, at(1, 0, E))).toEqual({ pos: at(1, 0, E), blockedBy: "locked" });
    const walled = new Area(new AreaBuilder("t", "T", 2, 2).wall(0, 0, S, STONE).build(SETTINGS));
    expect(stepForward(walled, at(0, 0, S)).blockedBy).toBe("wall");
  });
});

describe("GameClock", () => {
  it("shows hours and minutes", () => {
    const clock = new GameClock();
    expect(String(clock)).toBe("0:00");
    clock.advance(STEP_MINUTES);
    clock.advance(SEARCH_MINUTES);
    expect(String(clock)).toBe("0:11");
    clock.advance(13 * 60);
    expect(String(clock)).toBe("13:11");
  });

  it("starts a new day after 24 hours", () => {
    const clock = new GameClock(23 * 60 + 59);
    expect(clock.day).toBe(1);
    clock.advance(2);
    expect(String(clock)).toBe("0:01");
    expect(clock.day).toBe(2);
    expect(clock.minutes).toBe(24 * 60 + 1);
  });

  it("does not run backwards", () => {
    expect(() => new GameClock().advance(-1)).toThrow();
  });
});

describe("the test area", () => {
  const data = buildTestArea();
  const area = new Area(data);

  it("is a 16x16 block with matching walls on both sides of every edge", () => {
    expect([area.width, area.height]).toEqual([16, 16]);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 15; x++) expect(area.wall(x, y, E)).toBe(area.wall(x + 1, y, W));
    }
    for (let x = 0; x < 16; x++) {
      expect(area.wall(x, 0, N)).toBe(STONE);
      expect(area.wall(x, 15, S)).toBe(STONE);
    }
  });

  it("lets every square be reached once the locked doors are open", () => {
    const reach = (throughLocks: boolean): number => {
      const seen = new Set<number>([data.start.y * 16 + data.start.x]);
      const queue = [{ x: data.start.x, y: data.start.y }];
      for (let cell = queue.shift(); cell; cell = queue.shift()) {
        for (const dir of [N, E, S, W]) {
          const passage = area.passage(cell.x, cell.y, dir);
          if (passage !== "open" && !(throughLocks && passage === "locked")) continue;
          const next = { x: cell.x + DX[dir]!, y: cell.y + DY[dir]! };
          if (seen.has(next.y * 16 + next.x)) continue;
          seen.add(next.y * 16 + next.x);
          queue.push(next);
        }
      }
      return seen.size;
    };
    expect(reach(true)).toBe(256);
    // Only the locked shed (3x3) stays shut; the locked keep room has its illusionary wall.
    expect(reach(false)).toBe(256 - 9);
  });
});
