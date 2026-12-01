import { type Mock, describe, expect, it, vi } from "vitest";
import { ListMenu, MenuBar, type MenuItem } from "./menu";
import { TextPager, paginate, wrapText } from "./text";

describe("wrapText", () => {
  it("breaks between words and never exceeds the width", () => {
    const lines = wrapText("THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG", 10);
    expect(lines).toEqual(["THE QUICK", "BROWN FOX", "JUMPS OVER", "THE LAZY", "DOG"]);
  });

  it("fills a line exactly to the width", () => {
    expect(wrapText("ABCDE FGHI", 10)).toEqual(["ABCDE FGHI"]);
    expect(wrapText("ABCDE FGHIJ", 10)).toEqual(["ABCDE", "FGHIJ"]);
  });

  it("splits a word longer than a line", () => {
    expect(wrapText("AB ABCDEFGHIJKL", 5)).toEqual(["AB", "ABCDE", "FGHIJ", "KL"]);
  });

  it("starts a new line at a newline and keeps empty lines", () => {
    expect(wrapText("ONE\n\nTWO", 10)).toEqual(["ONE", "", "TWO"]);
  });

  it("collapses runs of spaces", () => {
    expect(wrapText("A   B", 10)).toEqual(["A B"]);
  });
});

describe("paginate and TextPager", () => {
  it("splits lines into pages", () => {
    expect(paginate(["1", "2", "3", "4", "5"], 2)).toEqual([["1", "2"], ["3", "4"], ["5"]]);
    expect(paginate([], 2)).toEqual([[]]);
  });

  it("steps through pages and stops at the last", () => {
    const pager = new TextPager(5, 2);
    pager.set("AAAAA BBBBB CCCCC");
    expect(pager.lines).toEqual(["AAAAA", "BBBBB"]);
    expect(pager.hasMore).toBe(true);
    expect(pager.next()).toBe(true);
    expect(pager.lines).toEqual(["CCCCC"]);
    expect(pager.hasMore).toBe(false);
    expect(pager.next()).toBe(false);
    expect(pager.lines).toEqual(["CCCCC"]);
  });
});

function items(...labels: string[]): (MenuItem & { action: Mock<() => void> })[] {
  return labels.map((label) => ({ label, action: vi.fn<() => void>() }));
}

describe("MenuBar", () => {
  it("starts on the first item and wraps with Left and Right", () => {
    const [move, view, done] = items("MOVE", "VIEW", "DONE");
    const menu = new MenuBar([move!, view!, done!]);
    expect(menu.selected).toBe(move);
    menu.handleKey("left");
    expect(menu.selected).toBe(done);
    menu.handleKey("right");
    menu.handleKey("right");
    expect(menu.selected).toBe(view);
  });

  it("runs the highlighted item on Return", () => {
    const [move, view] = items("MOVE", "VIEW");
    const menu = new MenuBar([move!, view!]);
    menu.handleKey("right");
    expect(menu.handleKey("enter")).toBe(true);
    expect(view!.action).toHaveBeenCalledOnce();
    expect(move!.action).not.toHaveBeenCalled();
  });

  it("picks an item by its first letter and moves the highlight there", () => {
    const [move, view] = items("MOVE", "VIEW");
    const menu = new MenuBar([move!, view!]);
    expect(menu.handleKey("V")).toBe(true);
    expect(view!.action).toHaveBeenCalledOnce();
    expect(menu.selected).toBe(view);
    expect(menu.handleKey("X")).toBe(false);
  });

  it("honours an explicit hotkey", () => {
    const sheet = { label: "CHARACTER SHEET", hotkey: "S", action: vi.fn<() => void>() };
    const combat = { label: "COMBAT SCREEN", action: vi.fn<() => void>() };
    const menu = new MenuBar([combat, sheet]);
    menu.handleKey("S");
    expect(sheet.action).toHaveBeenCalledOnce();
    menu.handleKey("C");
    expect(combat.action).toHaveBeenCalledOnce();
  });

  it("hides items that cannot be used: no highlight, no hotkey, no space on the row", () => {
    let caster = false;
    const [move, cast, done] = items("MOVE", "CAST", "DONE");
    cast!.visible = () => caster;
    const menu = new MenuBar([move!, cast!, done!]);
    expect(menu.visible).toEqual([move, done]);
    expect(menu.handleKey("C")).toBe(false);
    expect(cast!.action).not.toHaveBeenCalled();
    expect(menu.layout().map((p) => p.col)).toEqual([0, 5]);

    caster = true;
    expect(menu.layout().map((p) => p.col)).toEqual([0, 5, 10]);
    menu.handleKey("C");
    expect(menu.selected).toBe(cast);

    // The highlighted item disappears: the highlight falls back to the first item.
    caster = false;
    expect(menu.selected).toBe(move);
  });

  it("lays items out after the prompt and finds them by column", () => {
    const [buy, exit] = items("BUY", "EXIT");
    const menu = new MenuBar([buy!, exit!], "ITEMS:");
    expect(menu.layout().map((p) => p.col)).toEqual([7, 11]);
    expect(menu.itemAt(6)).toBeUndefined();
    expect(menu.itemAt(7)).toBe(buy);
    expect(menu.itemAt(10)).toBeUndefined();
    expect(menu.itemAt(14)).toBe(exit);
    expect(menu.click(12)).toBe(true);
    expect(exit!.action).toHaveBeenCalledOnce();
    expect(menu.click(30)).toBe(false);
  });
});

describe("ListMenu", () => {
  it("moves with Up and Down and picks by click", () => {
    const [a, b] = items("FIRST", "SECOND");
    const menu = new ListMenu([a!, b!]);
    menu.handleKey("down");
    expect(menu.selected).toBe(b);
    menu.handleKey("down");
    expect(menu.selected).toBe(a);
    expect(menu.handleKey("left")).toBe(false);
    expect(menu.click(12, 6, 10, 5)).toBe(true);
    expect(b!.action).toHaveBeenCalledOnce();
    expect(menu.click(9, 5, 10, 5)).toBe(false);
  });
});
