import { describe, expect, it } from "vitest";
import { Game } from "../core/game";
import { C } from "../gfx/palette";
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

describe("milestone-1 screens", () => {
  it("opens each screen from the title menu and returns with Escape", () => {
    const expected = ["explore-demo", "combat-demo", "sheet-demo", "font-demo"];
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
    expect(game.top?.name).toBe("explore-demo");
    skipText(game);
    expect(menuInk(game)).not.toBe(prompt);
    game.key("V");
    expect(game.top?.name).toBe("sheet-demo");
    game.key("E"); // EXIT
    expect(game.top?.name).toBe("explore-demo");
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
