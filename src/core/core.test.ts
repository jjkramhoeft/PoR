import { describe, expect, it } from "vitest";
import type { Screen } from "../gfx/screen";
import { Game, type GameState } from "./game";
import { translateKey } from "./input";
import { Rng } from "./rng";

function recorder(name: string, log: string[]): GameState {
  return {
    name,
    onEnter: () => log.push(`${name}:enter`),
    onExit: () => log.push(`${name}:exit`),
    onKey: (key) => log.push(`${name}:key:${key}`),
    draw: (_screen: Screen) => log.push(`${name}:draw`),
  };
}

describe("Game state stack", () => {
  it("sends input and drawing to the top state only", () => {
    const log: string[] = [];
    const game = new Game();
    game.push(recorder("a", log));
    game.push(recorder("b", log));
    log.length = 0;
    game.key("enter");
    game.draw();
    expect(log).toEqual(["b:key:enter", "b:draw"]);
  });

  it("calls exit and enter as states are pushed and popped", () => {
    const log: string[] = [];
    const game = new Game();
    game.push(recorder("a", log));
    game.push(recorder("b", log));
    game.pop();
    expect(log).toEqual(["a:enter", "a:exit", "b:enter", "b:exit", "a:enter"]);
    expect(game.top?.name).toBe("a");
  });

  it("never pops the bottom state", () => {
    const game = new Game();
    game.push(recorder("a", []));
    game.pop();
    expect(game.depth).toBe(1);
  });

  it("replaces the top state", () => {
    const log: string[] = [];
    const game = new Game();
    game.push(recorder("a", log));
    game.replace(recorder("b", log));
    expect(game.depth).toBe(1);
    expect(log).toEqual(["a:enter", "a:exit", "b:enter"]);
  });
});

describe("translateKey", () => {
  it("names the control keys", () => {
    expect(translateKey({ key: "ArrowUp" })).toBe("up");
    expect(translateKey({ key: "Enter" })).toBe("enter");
    expect(translateKey({ key: " " })).toBe("space");
    expect(translateKey({ key: "Escape" })).toBe("escape");
  });

  it("upper-cases characters and ignores the rest", () => {
    expect(translateKey({ key: "m" })).toBe("M");
    expect(translateKey({ key: "7" })).toBe("7");
    expect(translateKey({ key: "Shift" })).toBeUndefined();
    expect(translateKey({ key: "F5" })).toBeUndefined();
    expect(translateKey({ key: "r", ctrlKey: true })).toBeUndefined();
  });
});

describe("Rng", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = new Rng(1234);
    const b = new Rng(1234);
    const c = new Rng(1235);
    const seqA = Array.from({ length: 20 }, () => a.next());
    expect(Array.from({ length: 20 }, () => b.next())).toEqual(seqA);
    expect(Array.from({ length: 20 }, () => c.next())).not.toEqual(seqA);
  });

  it("can be resumed from its saved state", () => {
    const a = new Rng(99);
    a.next();
    const b = new Rng(a.seed);
    expect(b.next()).toBe(a.next());
  });

  it("keeps dice inside their range and reaches both ends", () => {
    const rng = new Rng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = rng.int(1, 20);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(20);
      seen.add(v);
    }
    expect(seen.size).toBe(20);
    for (let i = 0; i < 200; i++) {
      const v = rng.roll(3, 6);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(18);
    }
  });
});
