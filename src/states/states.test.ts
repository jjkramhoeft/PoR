import { describe, expect, it } from "vitest";
import { Game } from "../core/game";
import { C } from "../gfx/palette";
import { Rng } from "../core/rng";
import { DOOR_LOCKED, E, N, S, W } from "../world/area";
import { AreaBuilder, type AreaSettings } from "../world/builder";
import { STONE } from "../world/walls";
import { Explore } from "./explore";
import { TitleState } from "./title";

function start(): Game {
  const game = new Game();
  game.push(new TitleState(game));
  return game;
}

/** Number of pixels on the command line (row 24) that are not black. */
function menuInk(game: Game): number {
  game.draw();
  let n = 0;
  for (let i = 24 * 8 * 320; i < 200 * 320; i++) if (game.screen.pixels[i] !== C.Black) n++;
  return n;
}

/** Page through waiting text. Space does nothing once the command line is back. */
function skipText(game: Game): void {
  for (let i = 0; i < 10; i++) game.key("space");
}

describe("screens of the engine shell", () => {
  it("opens each screen from the title menu and returns with Escape", () => {
    const expected = ["explore", "combat-demo", "sheet-demo", "font-demo"];
    const game = start();
    for (const name of expected) {
      game.key("enter");
      expect(game.top?.name).toBe(name);
      game.draw();
      // Exploration first shows a page of text; Escape still leaves.
      game.key("escape");
      expect(game.top?.name).toBe("title");
      game.key("down");
    }
  });

  it("pages the exploration text before giving the command line", () => {
    const game = start();
    game.key("E");
    const prompt = menuInk(game);
    game.key("V"); // ignored while a page is waiting
    expect(game.top?.name).toBe("explore");
    skipText(game);
    expect(menuInk(game)).not.toBe(prompt);
    game.key("V");
    expect(game.top?.name).toBe("sheet-demo");
    game.key("E"); // EXIT
    expect(game.top?.name).toBe("explore");
  });

  it("offers CAST only to spellcasters", () => {
    const game = start();
    game.key("E");
    skipText(game);
    const fighter = menuInk(game);
    game.key("down"); // second party member is a cleric
    expect(menuInk(game)).toBeGreaterThan(fighter);
  });

  it("moves the active combat figure in move mode", () => {
    const game = start();
    game.key("C");
    game.draw();
    const before = game.screen.pixels.slice();
    game.key("M");
    game.key("down");
    game.key("enter");
    game.draw();
    expect(game.screen.pixels).not.toEqual(before);
    game.key("escape");
    expect(game.top?.name).toBe("title");
  });

  it("answers clicks on the title menu and the command line", () => {
    const game = start();
    game.pointer({ x: 13 * 8, y: 14 * 8, col: 13, row: 14 });
    expect(game.top?.name).toBe("font-demo");
    game.pointer({ x: 8, y: 24 * 8, col: 1, row: 24 });
    expect(game.top?.name).toBe("title");
  });
});

describe("exploring", () => {
  /** A 4x3 yard: a wall east of the start, a locked door further east, a roofless map otherwise. */
  function yard(): AreaBuilder {
    const b = new AreaBuilder("yard", "YARD", 4, 3).box(0, 0, 3, 2, STONE);
    b.wall(1, 1, E, STONE).wall(2, 0, E, STONE).door(2, 0, E, DOOR_LOCKED);
    return b;
  }

  const SETTINGS: AreaSettings = {
    wallSet: "test",
    sky: C.Cyan,
    ground: C.Green,
    ceiling: C.Black,
    floor: C.DarkGrey,
    areaMapAllowed: true,
    start: { x: 1, y: 1, facing: N },
  };

  function explore(seed = 1, settings: Partial<AreaSettings> = {}): { game: Game; state: Explore } {
    const game = new Game();
    const state = new Explore(game, { area: yard().build({ ...SETTINGS, ...settings }), rng: new Rng(seed) });
    game.push(new TitleState(game));
    game.push(state);
    skipText(game);
    return { game, state };
  }

  it("walks and turns in move mode and gives the menu back on Return", () => {
    const { game, state } = explore();
    game.key("up"); // still on the menu: picks a party member, does not walk
    expect(state.position).toEqual({ x: 1, y: 1, facing: N });
    game.key("M");
    game.key("up");
    expect(state.status).toBe("N 0:01 1,0");
    game.key("K");
    expect(state.status).toBe("E 0:01 1,0");
    game.key("I");
    game.key("down");
    expect(state.status).toBe("W 0:02 2,0");
    game.key("J");
    expect(state.position.facing).toBe(S);
    game.key("enter");
    game.key("V");
    expect(game.top?.name).toBe("sheet-demo");
  });

  it("stops at walls and at the edge of the map without spending time", () => {
    const { game, state } = explore();
    game.key("M");
    game.key("right");
    game.key("up"); // wall east of the start
    game.key("left");
    game.key("up");
    game.key("up"); // edge of the map
    expect(state.status).toBe("N 0:01 1,0");
  });

  it("takes ten minutes a step while searching, and for a look", () => {
    const { game, state } = explore();
    game.key("S");
    expect(state.status).toBe("N 0:00 1,1 SEARCH");
    game.key("M");
    game.key("I");
    expect(state.status).toBe("N 0:10 1,0 SEARCH");
    game.key("enter");
    game.key("S");
    game.key("L");
    expect(state.status).toBe("N 0:20 1,0");
    expect(state.message.join(" ")).toContain("NOTHING");
  });

  it("switches between the first-person and the overhead view, and walks in both", () => {
    const { game, state } = explore();
    game.draw();
    const firstPerson = game.screen.pixels.slice();
    game.key("A");
    expect(state.overheadView).toBe(true);
    game.draw();
    expect(game.screen.pixels).not.toEqual(firstPerson);
    game.key("M");
    game.key("I");
    expect(state.position).toEqual({ x: 1, y: 0, facing: N });
    game.key("enter");
    game.key("A");
    expect(state.overheadView).toBe(false);
  });

  it("blinks the party marker in the overhead view", () => {
    const { game } = explore();
    game.key("A");
    game.draw();
    const lit = game.screen.pixels.slice();
    game.update(300);
    game.draw();
    expect(game.screen.pixels).not.toEqual(lit);
    game.update(300);
    game.draw();
    expect(game.screen.pixels).toEqual(lit);
  });

  it("refuses the overhead view where the area does not allow it", () => {
    const { game, state } = explore(1, { areaMapAllowed: false });
    game.key("A");
    expect(state.overheadView).toBe(false);
    expect(state.message.join(" ")).toContain("NO AREA VIEW");
  });

  it("asks what to do at a locked door and opens it for good once it gives", () => {
    const { game, state } = explore();
    game.key("M");
    for (const key of ["I", "K", "I", "I"]) game.key(key);
    expect(state.position).toEqual({ x: 2, y: 0, facing: E });
    expect(state.message).toEqual(["THE DOOR IS LOCKED."]);
    game.key("I"); // move keys wait for the answer
    expect(state.position.x).toBe(2);
    let tries = 0;
    while (state.position.x === 2 && tries++ < 50) game.key("B");
    expect(state.position).toEqual({ x: 3, y: 0, facing: E });
    expect(state.message).toEqual(["THE DOOR BURSTS OPEN."]);
    // Back through the same door: no question this time.
    game.key("M");
    game.key("I");
    expect(state.position).toEqual({ x: 2, y: 0, facing: W });
  });

  it("leaves a locked door alone on QUIT", () => {
    const { game, state } = explore();
    game.key("M");
    for (const key of ["I", "K", "I", "I"]) game.key(key);
    game.key("Q");
    expect(state.message).toEqual([""]);
    game.key("J"); // back in move mode
    expect(state.position).toEqual({ x: 2, y: 0, facing: N });
    expect(state.area.passage(2, 0, E)).toBe("locked");
  });

  it("walks by clicks on the picture", () => {
    const { game, state } = explore();
    const click = (x: number, y: number) => game.pointer({ x, y, col: Math.floor(x / 8), row: Math.floor(y / 8) });
    click(24 + 44, 24 + 20); // middle: forward
    expect(state.position).toEqual({ x: 1, y: 0, facing: N });
    click(24 + 5, 24 + 44); // left edge: turn left
    expect(state.position.facing).toBe(W);
    click(24 + 80, 24 + 44); // right edge: turn right
    click(24 + 44, 24 + 80); // foot of the picture: about face
    expect(state.position).toEqual({ x: 1, y: 0, facing: S });
  });
});
