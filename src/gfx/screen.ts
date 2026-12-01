import { GLYPH_SIZE, glyphFor } from "./font";
import { PALETTE_HEX, paletteAbgr } from "./palette";

export const SCREEN_W = 320;
export const SCREEN_H = 200;
export const CELL = 8;
export const COLS = SCREEN_W / CELL; // 40
export const ROWS = SCREEN_H / CELL; // 25

/** A rectangle in pixels. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** An indexed-colour image. `transparent` is a palette index that is skipped when blitting. */
export interface Sprite {
  w: number;
  h: number;
  pixels: Uint8Array;
  transparent?: number;
}

/**
 * The 320x200 frame buffer, one palette index per pixel. It has no DOM
 * dependency except `present`, so drawing code can be unit-tested in Node.
 */
export class Screen {
  readonly w = SCREEN_W;
  readonly h = SCREEN_H;
  readonly pixels = new Uint8Array(SCREEN_W * SCREEN_H);
  private lut = paletteAbgr();
  private image: ImageData | undefined;

  setPalette(hex: readonly string[] = PALETTE_HEX): void {
    this.lut = paletteAbgr(hex);
  }

  clear(colour: number): void {
    this.pixels.fill(colour);
  }

  pset(x: number, y: number, colour: number): void {
    if (x < 0 || y < 0 || x >= SCREEN_W || y >= SCREEN_H) return;
    this.pixels[y * SCREEN_W + x] = colour;
  }

  pget(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= SCREEN_W || y >= SCREEN_H) return 0;
    return this.pixels[y * SCREEN_W + x]!;
  }

  fillRect(x: number, y: number, w: number, h: number, colour: number): void {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(SCREEN_W, x + w);
    const y1 = Math.min(SCREEN_H, y + h);
    for (let yy = y0; yy < y1; yy++) {
      this.pixels.fill(colour, yy * SCREEN_W + x0, yy * SCREEN_W + Math.max(x0, x1));
    }
  }

  /** A one-pixel outline just inside the given rectangle. */
  strokeRect(x: number, y: number, w: number, h: number, colour: number): void {
    this.fillRect(x, y, w, 1, colour);
    this.fillRect(x, y + h - 1, w, 1, colour);
    this.fillRect(x, y, 1, h, colour);
    this.fillRect(x + w - 1, y, 1, h, colour);
  }

  line(x0: number, y0: number, x1: number, y1: number, colour: number): void {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const xe = Math.round(x1);
    const ye = Math.round(y1);
    const dx = Math.abs(xe - x);
    const dy = -Math.abs(ye - y);
    const sx = x < xe ? 1 : -1;
    const sy = y < ye ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.pset(x, y, colour);
      if (x === xe && y === ye) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  /**
   * Draw an indexed sprite. `remap` translates sprite colours to palette
   * indices, which is how one icon is drawn in different colour schemes.
   */
  blit(sprite: Sprite, x: number, y: number, remap?: ArrayLike<number>): void {
    for (let sy = 0; sy < sprite.h; sy++) {
      for (let sx = 0; sx < sprite.w; sx++) {
        const p = sprite.pixels[sy * sprite.w + sx]!;
        if (p === sprite.transparent) continue;
        this.pset(x + sx, y + sy, remap ? (remap[p] ?? p) : p);
      }
    }
  }

  /**
   * Draw text at a pixel position. Characters the font lacks are drawn as
   * blanks. With `bg` given, each cell's background is filled first.
   */
  textPx(x: number, y: number, text: string, fg: number, bg?: number): void {
    for (let i = 0; i < text.length; i++) {
      const gx = x + i * CELL;
      if (bg !== undefined) this.fillRect(gx, y, CELL, CELL, bg);
      const glyph = glyphFor(text[i]!);
      if (!glyph) continue;
      for (let r = 0; r < GLYPH_SIZE; r++) {
        const bits = glyph[r]!;
        if (bits === 0) continue;
        for (let c = 0; c < GLYPH_SIZE; c++) {
          if (bits & (0x80 >> c)) this.pset(gx + c, y + r, fg);
        }
      }
    }
  }

  /** Draw text on the 40x25 cell grid. */
  text(col: number, row: number, text: string, fg: number, bg?: number): void {
    this.textPx(col * CELL, row * CELL, text, fg, bg);
  }

  /** Draw text so that its last character sits in `endCol`. */
  textRight(endCol: number, row: number, text: string, fg: number, bg?: number): void {
    this.text(endCol - text.length + 1, row, text, fg, bg);
  }

  /** Draw text centred between two columns (inclusive). */
  textCentre(row: number, text: string, fg: number, col0 = 0, col1 = COLS - 1): void {
    const width = col1 - col0 + 1;
    this.text(col0 + Math.max(0, Math.floor((width - text.length) / 2)), row, text, fg);
  }

  /** Copy the frame buffer to a 320x200 canvas. */
  present(ctx: CanvasRenderingContext2D): void {
    this.image ??= ctx.createImageData(SCREEN_W, SCREEN_H);
    const out = new Uint32Array(this.image.data.buffer);
    const { pixels, lut } = this;
    for (let i = 0; i < pixels.length; i++) out[i] = lut[pixels[i]! & 15]!;
    ctx.putImageData(this.image, 0, 0);
  }
}
