import { C } from "../gfx/palette";
import type { Sprite } from "../gfx/screen";

/**
 * Combat icons: 24x24 figures drawn at double pixel width from 12x24
 * patterns, as the C64's multicolour graphics do. A figure is put together
 * from a pose, a head, a weapon and a size, and each part of it has its own
 * colour, so a party of six can be told apart on the combat map.
 *
 * All of this art is drawn for this game.
 */

/** The parts of an icon that take a colour, in the order of the COLOR menu. [C64] */
export const ICON_COLOUR_PARTS = ["weapon", "body", "cap", "hair", "shield", "arm", "leg"] as const;
export type IconColourPart = (typeof ICON_COLOUR_PARTS)[number];

export type IconPose = "ready" | "action";
export type IconSize = "large" | "small";

/** A character's choices in the icon editor. */
export interface IconLook {
  /** Index into ICON_WEAPONS. */
  weapon: number;
  /** Index into ICON_HEADS. */
  head: number;
  size: IconSize;
  colours: Record<IconColourPart, number>;
}

const W = 12;
const H = 24;

/** Sprite colour numbers. 0 is see-through; `blit` maps the rest to palette colours. */
const ROLE = { skin: 1, body: 2, arm: 3, leg: 4, hair: 5, cap: 6, weapon: 7, shield: 8, dark: 9 } as const;
type Role = (typeof ROLE)[keyof typeof ROLE];

const LETTER: Readonly<Record<string, Role>> = {
  S: ROLE.skin,
  B: ROLE.body,
  A: ROLE.arm,
  L: ROLE.leg,
  H: ROLE.hair,
  C: ROLE.cap,
  W: ROLE.weapon,
  D: ROLE.shield,
  K: ROLE.dark,
};

/** The figure without head covering or weapon. The weapon hand is at (7,11) when ready and (8,8) in action. */
const BODY: Readonly<Record<IconPose, readonly string[]>> = {
  ready: [
    "............",
    "...SS.......",
    "..SSSS......",
    "..SSSS......",
    "..SSSS......",
    "...SS.......",
    "..BBBB......",
    ".ABBBBA.....",
    ".ABBBBA.....",
    ".ABBBBAA....",
    ".ABBBB.A....",
    ".S.BB..S....",
    "..BBBB......",
    "..BBBB......",
    "..BBBB......",
    "..LLLL......",
    "..LLLL......",
    "..L..L......",
    "..L..L......",
    "..L..L......",
    "..L..L......",
    "..L..L......",
    ".KK..KK.....",
    "............",
  ],
  action: [
    "............",
    "....SS......",
    "...SSSS.....",
    "...SSSS.....",
    "...SSSS.....",
    "....SS......",
    "...BBBB.....",
    "..ABBBBA....",
    "..ABBBBAS...",
    "..ABBBB.....",
    "..ABBBB.....",
    "..S.BB......",
    "...BBBB.....",
    "...BBBB.....",
    "..BBBBB.....",
    "..LLLLL.....",
    ".LLL.LLL....",
    ".LL...LL....",
    ".LL....L....",
    "LL.....LL...",
    "LL......L...",
    "L.......L...",
    "KK......KK..",
    "............",
  ],
};

/** Head top-left corner per pose: the action pose leans one step forward. */
const HEAD_AT: Readonly<Record<IconPose, number>> = { ready: 2, action: 3 };

export interface IconHead {
  name: string;
  /** Rows 0-6 of the head, four wide, laid over the bare head. '.' keeps what is below. */
  rows: readonly string[];
}

/** Head coverings, in the order of the HEAD chooser. */
export const ICON_HEADS: readonly IconHead[] = [
  { name: "SHORT HAIR", rows: ["....", ".HH.", "HHHH", "H...", "....", "....", "...."] },
  { name: "LONG HAIR", rows: ["....", ".HH.", "HHHH", "H...", "H...", "H...", "H..."] },
  { name: "BALD", rows: ["....", "....", "....", "....", "....", "....", "...."] },
  { name: "CAP", rows: ["....", ".CC.", "CCCC", "H...", "....", "....", "...."] },
  { name: "HELMET", rows: [".CC.", "CCCC", "CCCC", "C..C", "C...", "....", "...."] },
  { name: "HOOD", rows: [".CC.", "CCCC", "CC..", "C...", "C...", "CC..", "...."] },
  { name: "BEARD", rows: ["....", ".HH.", "HHHH", "H...", ".HHH", ".HH.", "...."] },
  { name: "HAT", rows: [".CC.", ".CC.", "CCCCC", "H...", "....", "....", "...."] },
];

type Dot = readonly [x: number, y: number, role: Role];

function vline(x: number, y0: number, y1: number, role: Role): Dot[] {
  const out: Dot[] = [];
  for (let y = y0; y <= y1; y++) out.push([x, y, role]);
  return out;
}

function hline(x0: number, x1: number, y: number, role: Role): Dot[] {
  const out: Dot[] = [];
  for (let x = x0; x <= x1; x++) out.push([x, y, role]);
  return out;
}

/** A line rising to the right from (x, y), `len` steps long. */
function slash(x: number, y: number, len: number, role: Role): Dot[] {
  const out: Dot[] = [];
  for (let i = 0; i < len; i++) out.push([x + i, y - i, role]);
  return out;
}

const WPN = ROLE.weapon;

/** What a hand holds, as dots for each pose. */
interface Held {
  ready: Dot[];
  action: Dot[];
}

const HELD: Readonly<Record<string, Held>> = {
  none: { ready: [], action: [] },
  sword: {
    ready: [...vline(8, 3, 10, WPN), ...hline(7, 9, 10, WPN), [8, 11, ROLE.dark]],
    action: [...slash(9, 7, 3, WPN), [9, 8, WPN]],
  },
  greatsword: {
    ready: [...vline(8, 0, 10, WPN), ...hline(7, 9, 9, WPN), [8, 11, ROLE.dark]],
    action: [...slash(9, 7, 3, WPN), ...slash(9, 6, 3, WPN), [9, 8, WPN]],
  },
  axe: {
    ready: [...vline(8, 3, 11, ROLE.dark), ...hline(9, 10, 3, WPN), ...hline(9, 10, 4, WPN), [9, 5, WPN]],
    action: [...slash(9, 7, 2, ROLE.dark), ...hline(10, 11, 4, WPN), [11, 5, WPN], [11, 6, WPN]],
  },
  mace: {
    ready: [...vline(8, 5, 11, ROLE.dark), ...hline(7, 9, 3, WPN), ...hline(7, 9, 4, WPN), [8, 2, WPN]],
    action: [...slash(9, 7, 2, ROLE.dark), ...hline(10, 11, 4, WPN), ...hline(10, 11, 5, WPN)],
  },
  hammer: {
    ready: [...vline(8, 5, 11, ROLE.dark), ...hline(7, 10, 3, WPN), ...hline(7, 10, 4, WPN)],
    action: [...slash(9, 7, 2, ROLE.dark), ...hline(9, 11, 4, WPN), ...hline(9, 11, 5, WPN)],
  },
  dagger: {
    ready: [...vline(8, 8, 10, WPN), [8, 11, ROLE.dark]],
    action: hline(9, 10, 8, WPN),
  },
  spear: {
    ready: [...vline(8, 2, 21, ROLE.dark), ...vline(8, 0, 2, WPN), [9, 1, WPN]],
    action: [...hline(5, 7, 9, ROLE.dark), ...hline(9, 9, 8, ROLE.dark), ...hline(10, 11, 8, WPN)],
  },
  staff: {
    ready: vline(8, 1, 21, WPN),
    action: slash(6, 10, 6, WPN),
  },
  bow: {
    ready: [...vline(9, 6, 13, WPN), [8, 5, WPN], [8, 14, WPN], [7, 4, WPN], [7, 15, WPN]],
    action: [...vline(10, 5, 11, WPN), [9, 4, WPN], [9, 12, WPN], ...hline(9, 11, 8, ROLE.dark)],
  },
  wand: {
    ready: [...vline(8, 8, 10, ROLE.dark), [8, 7, WPN]],
    action: [...hline(9, 10, 8, ROLE.dark), [11, 7, WPN], [11, 8, WPN], [11, 9, WPN]],
  },
};

/** A shield on the off arm. */
const SHIELD: Held = {
  ready: [...hline(0, 1, 7, ROLE.shield), ...[8, 9, 10, 11].flatMap((y) => hline(0, 2, y, ROLE.shield)), ...hline(0, 1, 12, ROLE.shield)],
  action: [...hline(1, 2, 7, ROLE.shield), ...[8, 9, 10, 11].flatMap((y) => hline(0, 2, y, ROLE.shield)), ...hline(1, 2, 12, ROLE.shield)],
};

export interface IconWeapon {
  name: string;
  held: string;
  shield: boolean;
}

/** Weapon parts, in the order of the WEAPON chooser. Part 0 is empty-handed. */
export const ICON_WEAPONS: readonly IconWeapon[] = [
  { name: "EMPTY HANDS", held: "none", shield: false },
  { name: "SWORD", held: "sword", shield: false },
  { name: "SWORD AND SHIELD", held: "sword", shield: true },
  { name: "TWO-HANDED SWORD", held: "greatsword", shield: false },
  { name: "AXE", held: "axe", shield: false },
  { name: "AXE AND SHIELD", held: "axe", shield: true },
  { name: "MACE", held: "mace", shield: false },
  { name: "MACE AND SHIELD", held: "mace", shield: true },
  { name: "HAMMER", held: "hammer", shield: false },
  { name: "HAMMER AND SHIELD", held: "hammer", shield: true },
  { name: "DAGGER", held: "dagger", shield: false },
  { name: "DAGGER AND SHIELD", held: "dagger", shield: true },
  { name: "SPEAR", held: "spear", shield: false },
  { name: "SPEAR AND SHIELD", held: "spear", shield: true },
  { name: "STAFF", held: "staff", shield: false },
  { name: "BOW", held: "bow", shield: false },
  { name: "WAND", held: "wand", shield: false },
  { name: "SHIELD", held: "none", shield: true },
];

/** Rows left out of a small figure: two of the body and two of the legs. */
const SMALL_SKIPS = [12, 13, 18, 19];

function compose(look: IconLook, pose: IconPose): Uint8Array {
  const grid = new Uint8Array(W * H);
  const put = (x: number, y: number, role: number): void => {
    if (x >= 0 && y >= 0 && x < W && y < H) grid[y * W + x] = role;
  };
  BODY[pose].forEach((row, y) => {
    for (let x = 0; x < W; x++) {
      const role = LETTER[row[x]!];
      if (role) put(x, y, role);
    }
  });
  const head = ICON_HEADS[look.head] ?? ICON_HEADS[0]!;
  head.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const role = LETTER[row[x]!];
      if (role) put(HEAD_AT[pose] + x, y, role);
    }
  });
  const weapon = ICON_WEAPONS[look.weapon] ?? ICON_WEAPONS[0]!;
  for (const [x, y, role] of HELD[weapon.held]![pose]) put(x, y, role);
  if (weapon.shield) for (const [x, y, role] of SHIELD[pose]) put(x, y, role);

  if (look.size !== "small") return grid;
  // Drop rows and let the figure stand on the same ground line.
  const small = new Uint8Array(W * H);
  let to = H - 1;
  for (let y = H - 1; y >= 0; y--) {
    if (SMALL_SKIPS.includes(y)) continue;
    small.set(grid.subarray(y * W, y * W + W), to * W);
    to--;
  }
  return small;
}

const cache = new Map<string, Sprite>();

/** The 24x24 sprite of a look in a pose. Its colours are roles; draw it with `iconColours`. */
export function iconSprite(look: IconLook, pose: IconPose): Sprite {
  const key = `${look.weapon}:${look.head}:${look.size}:${pose}`;
  let sprite = cache.get(key);
  if (!sprite) {
    const grid = compose(look, pose);
    const pixels = new Uint8Array(W * 2 * H);
    for (let i = 0; i < grid.length; i++) {
      pixels[i * 2] = grid[i]!;
      pixels[i * 2 + 1] = grid[i]!;
    }
    sprite = { w: W * 2, h: H, pixels, transparent: 0 };
    cache.set(key, sprite);
  }
  return sprite;
}

const mirrors = new WeakMap<Sprite, Sprite>();

/** The same sprite facing the other way. Figures are drawn facing right. */
export function mirrored(sprite: Sprite): Sprite {
  let flipped = mirrors.get(sprite);
  if (!flipped) {
    const pixels = new Uint8Array(sprite.pixels.length);
    for (let y = 0; y < sprite.h; y++) {
      for (let x = 0; x < sprite.w; x++) pixels[y * sprite.w + x] = sprite.pixels[y * sprite.w + sprite.w - 1 - x]!;
    }
    flipped = { ...sprite, pixels };
    mirrors.set(sprite, flipped);
  }
  return flipped;
}

/**
 * Colour table for `Screen.blit`: sprite roles to the look's palette colours.
 * `skin` is for monsters; the party's figures all have the same.
 */
export function iconColours(look: IconLook, skin: number = C.LightRed): number[] {
  const c = look.colours;
  const table = new Array<number>(10).fill(0);
  table[ROLE.skin] = skin;
  table[ROLE.body] = c.body;
  table[ROLE.arm] = c.arm;
  table[ROLE.leg] = c.leg;
  table[ROLE.hair] = c.hair;
  table[ROLE.cap] = c.cap;
  table[ROLE.weapon] = c.weapon;
  table[ROLE.shield] = c.shield;
  table[ROLE.dark] = C.Black;
  return table;
}

/** The colours a part can take: every palette colour but the dark grey of the combat floor. */
export const ICON_PALETTE: readonly number[] = [
  C.Blue, C.Black, C.White, C.Red, C.Cyan, C.Purple, C.Green, C.Yellow,
  C.Orange, C.Brown, C.LightRed, C.Grey, C.LightGreen, C.LightBlue, C.LightGrey,
];

/** The colour `steps` places after `colour` in the chooser, wrapping round. */
export function stepIconColour(colour: number, steps: number): number {
  const n = ICON_PALETTE.length;
  const at = Math.max(0, ICON_PALETTE.indexOf(colour));
  return ICON_PALETTE[(((at + steps) % n) + n) % n]!;
}

export function cloneIcon(look: IconLook): IconLook {
  return { ...look, colours: { ...look.colours } };
}
