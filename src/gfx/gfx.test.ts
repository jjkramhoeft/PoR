import { describe, expect, it } from "vitest";
import { FONT_CHARS, glyphFor, hasGlyph } from "./font";
import { frameCells, hLine, rectLines, vLine } from "./frame";
import { C, PALETTE_HEX, PALETTE_NAMES, paletteAbgr } from "./palette";
import { COLS, Screen } from "./screen";

describe("palette", () => {
  it("has 16 colours with names", () => {
    expect(PALETTE_HEX).toHaveLength(16);
    expect(PALETTE_NAMES).toHaveLength(16);
  });

  it("packs colours as opaque ABGR words", () => {
    const lut = paletteAbgr(["#112233"]);
    expect(lut[0]).toBe(0xff332211);
  });
});

describe("font", () => {
  it("covers the characters the game text needs", () => {
    const needed = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ,.:'\"!?()<>/+-=";
    for (const ch of needed) expect(hasGlyph(ch), `glyph "${ch}"`).toBe(true);
  });

  it("folds lower case to upper case", () => {
    expect(glyphFor("a")).toBe(glyphFor("A"));
  });

  it("keeps the right column and bottom row of every glyph empty", () => {
    for (const ch of FONT_CHARS) {
      const glyph = glyphFor(ch)!;
      expect(glyph[7], `bottom row of "${ch}"`).toBe(0);
      for (let r = 0; r < 8; r++) expect(glyph[r]! & 1, `right column of "${ch}"`).toBe(0);
    }
  });

  it("gives every visible character a distinct shape", () => {
    const seen = new Map<string, string>();
    for (const ch of FONT_CHARS) {
      const shape = [...glyphFor(ch)!].join(",");
      expect(seen.get(shape), `"${ch}" duplicates another glyph`).toBeUndefined();
      seen.set(shape, ch);
    }
  });
});

describe("screen", () => {
  it("draws text on the cell grid in the given colour", () => {
    const s = new Screen();
    s.text(2, 3, "L", C.Green);
    // "L" starts with two set pixels in its top-left corner.
    expect(s.pget(16, 24)).toBe(C.Green);
    expect(s.pget(17, 24)).toBe(C.Green);
    expect(s.pget(18, 24)).toBe(C.Black);
    // Nothing outside the cell.
    expect(s.pget(15, 24)).toBe(C.Black);
    expect(s.pget(24, 24)).toBe(C.Black);
  });

  it("fills the cell background when one is given", () => {
    const s = new Screen();
    s.text(0, 0, " ", C.White, C.Blue);
    expect(s.pget(0, 0)).toBe(C.Blue);
    expect(s.pget(7, 7)).toBe(C.Blue);
    expect(s.pget(8, 0)).toBe(C.Black);
  });

  it("right-aligns text to its end column", () => {
    const a = new Screen();
    const b = new Screen();
    a.textRight(10, 0, "42", C.White);
    b.text(9, 0, "42", C.White);
    expect(a.pixels).toEqual(b.pixels);
  });

  it("clips drawing at the screen edges", () => {
    const s = new Screen();
    s.fillRect(-10, -10, 20, 20, C.Red);
    s.fillRect(310, 190, 50, 50, C.Red);
    s.text(39, 24, "WW", C.White);
    s.pset(-1, 0, C.White);
    expect(s.pget(9, 9)).toBe(C.Red);
    expect(s.pget(10, 10)).toBe(C.Black);
    expect(s.pget(319, 199)).not.toBe(C.Black);
  });

  it("blits sprites with transparency and colour remapping", () => {
    const s = new Screen();
    s.clear(C.Blue);
    s.blit({ w: 2, h: 1, pixels: Uint8Array.from([0, 1]), transparent: 0 }, 5, 5, [0, C.Yellow]);
    expect(s.pget(5, 5)).toBe(C.Blue);
    expect(s.pget(6, 5)).toBe(C.Yellow);
  });
});

describe("frame", () => {
  const at = (col: number, row: number) => row * COLS + col;

  it("puts studs on the corners of a box and lines on its sides", () => {
    const cells = frameCells(rectLines(0, 0, 4, 3));
    expect(cells.get(at(0, 0))).toBe("stud");
    expect(cells.get(at(4, 0))).toBe("stud");
    expect(cells.get(at(0, 3))).toBe("stud");
    expect(cells.get(at(4, 3))).toBe("stud");
    expect(cells.get(at(2, 0))).toBe("h");
    expect(cells.get(at(0, 1))).toBe("v");
    expect(cells.get(at(2, 2))).toBeUndefined();
    expect(cells.size).toBe(2 * 5 + 2 * 2);
  });

  it("puts a stud where a divider meets the frame or crosses another line", () => {
    const cells = frameCells([...rectLines(0, 0, 9, 9), vLine(5, 0, 10), hLine(0, 4, 10)]);
    expect(cells.get(at(5, 0))).toBe("stud");
    expect(cells.get(at(5, 9))).toBe("stud");
    expect(cells.get(at(5, 4))).toBe("stud");
    expect(cells.get(at(0, 4))).toBe("stud");
    expect(cells.get(at(5, 2))).toBe("v");
    expect(cells.get(at(3, 4))).toBe("h");
  });

  it("keeps a plain line where a box shares a side with the frame", () => {
    // A box in the top right corner, lying on the outer frame's top and right sides.
    const cells = frameCells([...rectLines(0, 0, 9, 9), ...rectLines(6, 0, 9, 4)]);
    expect(cells.get(at(7, 0))).toBe("h");
    expect(cells.get(at(9, 2))).toBe("v");
    expect(cells.get(at(6, 0))).toBe("stud");
    expect(cells.get(at(9, 4))).toBe("stud");
    expect(cells.get(at(6, 4))).toBe("stud");
  });
});
