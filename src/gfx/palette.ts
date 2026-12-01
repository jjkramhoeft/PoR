/**
 * The 16 colours of the classic graphics mode: the Commodore 64 palette
 * ("Colodore" measurements). Everything is drawn as palette indices, so a
 * later graphics mode can swap this table without touching drawing code.
 */
export const C = {
  Black: 0,
  White: 1,
  Red: 2,
  Cyan: 3,
  Purple: 4,
  Green: 5,
  Blue: 6,
  Yellow: 7,
  Orange: 8,
  Brown: 9,
  LightRed: 10,
  DarkGrey: 11,
  Grey: 12,
  LightGreen: 13,
  LightBlue: 14,
  LightGrey: 15,
} as const;

export const PALETTE_HEX: readonly string[] = [
  "#000000",
  "#ffffff",
  "#813338",
  "#75cec8",
  "#8e3c97",
  "#56ac4d",
  "#2e2c9b",
  "#edf171",
  "#8e5029",
  "#553800",
  "#c46c71",
  "#4a4a4a",
  "#7b7b7b",
  "#a9ff9f",
  "#706deb",
  "#b2b2b2",
];

export const PALETTE_NAMES: readonly string[] = [
  "BLACK",
  "WHITE",
  "RED",
  "CYAN",
  "PURPLE",
  "GREEN",
  "BLUE",
  "YELLOW",
  "ORANGE",
  "BROWN",
  "LIGHT RED",
  "DARK GREY",
  "GREY",
  "LIGHT GREEN",
  "LIGHT BLUE",
  "LIGHT GREY",
];

/** Palette as 0xAABBGGRR words, the byte order of canvas ImageData on little-endian machines. */
export function paletteAbgr(hex: readonly string[] = PALETTE_HEX): Uint32Array {
  const out = new Uint32Array(hex.length);
  hex.forEach((h, i) => {
    const r = parseInt(h.slice(1, 3), 16);
    const g = parseInt(h.slice(3, 5), 16);
    const b = parseInt(h.slice(5, 7), 16);
    out[i] = (0xff << 24) | (b << 16) | (g << 8) | r;
  });
  return out;
}
