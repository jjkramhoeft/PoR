import { C } from "../gfx/palette";
import type { Rect, Screen, Sprite } from "../gfx/screen";

/**
 * Character portraits: an 88x88 picture put together from a head and a body
 * chosen separately, as in the portrait editor of the C64 game. The heads
 * and bodies here are drawn for this game, in code, from a few shapes and
 * the two-colour dither of the classic graphics mode.
 */

export const PORTRAIT_SIZE = 88;

/** A character's choices in the portrait editor. */
export interface PortraitLook {
  /** Index into PORTRAIT_HEADS. */
  head: number;
  /** Index into PORTRAIT_BODIES. */
  body: number;
}

/** A flat colour, or two colours in a checkerboard. */
type Paint = number | readonly [number, number];
type Clip = (x: number, y: number) => boolean;

class Pix {
  readonly px = new Uint8Array(PORTRAIT_SIZE * PORTRAIT_SIZE);

  set(x: number, y: number, paint: Paint): void {
    if (x < 0 || y < 0 || x >= PORTRAIT_SIZE || y >= PORTRAIT_SIZE) return;
    this.px[y * PORTRAIT_SIZE + x] = typeof paint === "number" ? paint : paint[(x + y) & 1]!;
  }

  rect(x: number, y: number, w: number, h: number, paint: Paint): void {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, paint);
  }

  /** A filled ellipse, optionally only where `clip` allows. */
  ellipse(cx: number, cy: number, rx: number, ry: number, paint: Paint, clip?: Clip): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (inEllipse(x, y, cx, cy, rx, ry) && (!clip || clip(x, y))) this.set(x, y, paint);
      }
    }
  }

  /** A filled polygon (even-odd rule), optionally clipped. */
  poly(points: readonly (readonly [number, number])[], paint: Paint, clip?: Clip): void {
    const ys = points.map((p) => p[1]);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i]!;
        const [x1, y1] = points[(i + 1) % points.length]!;
        if (y0 === y1 || y < Math.min(y0, y1) || y >= Math.max(y0, y1)) continue;
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]!); x <= Math.round(xs[i + 1]!); x++) {
          if (!clip || clip(x, y)) this.set(x, y, paint);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, paint: Paint, clip?: Clip): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      if (!clip || clip(x, y)) this.set(x, y, paint);
    }
  }
}

function inEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

// ---------------------------------------------------------------- bodies

/** The outline of shoulders and chest, from the neck down to the foot of the picture. */
const SHOULDERS: readonly (readonly [number, number])[] = [
  [33, 49], [55, 49], [79, 60], [87, 72], [87, 88], [0, 88], [0, 72], [9, 60],
];
const inShoulders: Clip = (() => {
  const mask = new Pix();
  mask.poly(SHOULDERS, 1);
  return (x: number, y: number) => x >= 0 && y >= 0 && x < PORTRAIT_SIZE && y < PORTRAIT_SIZE && mask.px[y * PORTRAIT_SIZE + x] === 1;
})();

const CHAIN: Paint = [C.LightGrey, C.Grey];

function robe(p: Pix, main: Paint, fold: number, trim: number): void {
  p.poly(SHOULDERS, main);
  for (const [x0, x1] of [[16, 10], [28, 24], [60, 64], [72, 78]] as const) p.line(x0, 62, x1, 87, fold, inShoulders);
  p.poly([[37, 49], [51, 49], [44, 62]], C.Black);
  p.line(36, 49, 44, 63, trim);
  p.line(52, 49, 44, 63, trim);
  p.line(35, 49, 43, 63, trim);
  p.line(53, 49, 45, 63, trim);
  p.rect(43, 63, 3, 25, trim);
}

function tunic(p: Pix, main: Paint, fold: number, strap: number): void {
  p.poly(SHOULDERS, main);
  p.line(14, 62, 10, 87, fold, inShoulders);
  p.line(74, 62, 78, 87, fold, inShoulders);
  p.ellipse(44, 49, 10, 6, C.LightRed, inShoulders);
  p.ellipse(44, 49, 10, 6, fold, (x, y) => inShoulders(x, y) && !inEllipse(x, y, 44, 49, 9, 5));
  for (let i = 0; i < 4; i++) p.line(12 + i, 56, 66 + i, 87, strap, inShoulders);
  p.rect(40, 70, 3, 3, C.Yellow);
}

function leather(p: Pix, studs: boolean): void {
  p.poly(SHOULDERS, C.Brown);
  p.poly([[33, 49], [55, 49], [62, 56], [26, 56]], C.Orange);
  p.rect(43, 56, 3, 32, C.Black);
  for (let y = 60; y < 88; y += 6) {
    p.rect(40, y, 2, 1, C.Orange);
    p.rect(47, y, 2, 1, C.Orange);
  }
  p.line(18, 60, 14, 87, C.Orange, inShoulders);
  p.line(70, 60, 74, 87, C.Orange, inShoulders);
  if (!studs) return;
  for (let y = 62; y < 88; y += 6) {
    for (let x = 6 + ((y / 6) & 1) * 4; x < 88; x += 8) {
      if (inShoulders(x, y) && Math.abs(x - 44) > 6) p.rect(x, y, 2, 2, C.LightGrey);
    }
  }
}

function chain(p: Pix): void {
  p.poly(SHOULDERS, CHAIN);
  p.ellipse(44, 50, 12, 6, C.Grey, inShoulders);
  p.ellipse(44, 49, 9, 4, C.LightRed, inShoulders);
  for (let x = 4; x < 88; x += 8) p.line(x, 64, x, 87, C.Grey, inShoulders);
}

function plate(p: Pix): void {
  p.poly(SHOULDERS, C.LightGrey);
  p.rect(43, 58, 2, 30, C.Grey);
  p.line(24, 70, 40, 84, C.Grey);
  p.line(64, 70, 48, 84, C.Grey);
  for (const cx of [14, 74]) {
    p.ellipse(cx, 67, 15, 10, C.Grey);
    p.ellipse(cx, 66, 14, 9, C.LightGrey);
    p.ellipse(cx - 3, 63, 7, 3, C.White);
  }
  p.ellipse(44, 52, 13, 6, C.Grey, inShoulders);
  p.ellipse(44, 51, 11, 4, C.White, inShoulders);
  p.ellipse(44, 49, 8, 3, C.LightRed, inShoulders);
}

/** A cloak hanging from both shoulders, held by a clasp at the throat. */
function cloak(p: Pix, main: Paint, fold: number): void {
  const left: [number, number][] = [[33, 49], [9, 60], [0, 72], [0, 88], [24, 88], [30, 66], [38, 54]];
  p.poly(left, main);
  p.poly(left.map(([x, y]) => [88 - x, y] as const), main);
  p.line(12, 64, 8, 87, fold);
  p.line(76, 64, 80, 87, fold);
  p.line(38, 54, 50, 54, C.Yellow);
  p.ellipse(44, 55, 3, 3, C.Yellow);
  p.set(44, 55, C.Red);
}

function vestments(p: Pix): void {
  p.poly(SHOULDERS, C.White);
  for (const [x0, x1] of [[18, 12], [70, 76]] as const) p.line(x0, 62, x1, 87, C.LightGrey, inShoulders);
  p.poly([[37, 49], [51, 49], [44, 58]], C.LightRed);
  p.rect(31, 50, 6, 38, C.Yellow);
  p.rect(51, 50, 6, 38, C.Yellow);
  p.rect(33, 56, 2, 32, C.Orange);
  p.rect(53, 56, 2, 32, C.Orange);
  p.ellipse(44, 72, 5, 5, C.Yellow);
  p.ellipse(44, 72, 3, 3, C.White);
}

export interface PortraitBody {
  name: string;
  draw: (p: Pix) => void;
}

/** Bodies, in the order the BODY command steps through them. */
export const PORTRAIT_BODIES: readonly PortraitBody[] = [
  { name: "PURPLE ROBE", draw: (p) => robe(p, C.Purple, C.Blue, C.Yellow) },
  { name: "BLUE ROBE", draw: (p) => robe(p, C.Blue, C.Black, C.LightBlue) },
  { name: "RED ROBE", draw: (p) => robe(p, C.Red, C.Brown, C.Orange) },
  { name: "VESTMENTS", draw: vestments },
  { name: "GREEN TUNIC", draw: (p) => tunic(p, C.Green, C.Brown, C.Brown) },
  { name: "GREY TUNIC", draw: (p) => tunic(p, C.Grey, C.DarkGrey, C.Red) },
  { name: "LEATHER JERKIN", draw: (p) => leather(p, false) },
  { name: "STUDDED LEATHER", draw: (p) => leather(p, true) },
  { name: "CHAIN MAIL", draw: chain },
  { name: "CHAIN MAIL AND CLOAK", draw: (p) => { chain(p); cloak(p, C.Red, C.Brown); } },
  { name: "PLATE ARMOUR", draw: plate },
  { name: "PLATE ARMOUR AND CAPE", draw: (p) => { plate(p); cloak(p, C.Blue, C.Black); } },
];

// ---------------------------------------------------------------- heads

type Skin = "fair" | "pale" | "tan" | "dark";
type Hair = "bald" | "short" | "cropped" | "long" | "bob" | "wild" | "topknot";
type Beard = "none" | "moustache" | "goatee" | "full" | "long";
type Gear = "none" | "circlet" | "headband" | "helmet" | "hood" | "coif";

export interface PortraitHead {
  name: string;
  skin: Skin;
  hair: Hair;
  hairColour: Paint;
  beard: Beard;
  gear: Gear;
  /** Colour of a hood or headband. */
  cloth?: Paint;
  feminine?: boolean;
  eyes?: number;
}

const SKINS: Readonly<Record<Skin, { base: Paint; shade: Paint; line: number }>> = {
  fair: { base: C.LightRed, shade: [C.LightRed, C.Orange], line: C.Orange },
  pale: { base: [C.LightRed, C.White], shade: C.LightRed, line: C.Orange },
  tan: { base: [C.LightRed, C.Orange], shade: C.Orange, line: C.Brown },
  dark: { base: C.Orange, shade: [C.Orange, C.Brown], line: C.Brown },
};

const BLOND: Paint = C.Yellow;
const BROWN: Paint = C.Brown;
const BLACK: Paint = [C.Black, C.Blue];
const RED: Paint = [C.Orange, C.Red];
const WHITE: Paint = [C.White, C.LightGrey];
const GREY: Paint = [C.LightGrey, C.Grey];

/** Heads, in the order the HEAD command steps through them. */
export const PORTRAIT_HEADS: readonly PortraitHead[] = [
  { name: "FAIR YOUNG MAN", skin: "fair", hair: "short", hairColour: BLOND, beard: "none", gear: "none", eyes: C.Blue },
  { name: "DARK-BEARDED MAN", skin: "tan", hair: "short", hairColour: BLACK, beard: "full", gear: "none" },
  { name: "WOMAN WITH A HEADBAND", skin: "fair", hair: "long", hairColour: BROWN, beard: "none", gear: "headband", cloth: C.Red, feminine: true },
  { name: "OLD MAN WITH A LONG BEARD", skin: "pale", hair: "bald", hairColour: WHITE, beard: "long", gear: "none" },
  { name: "RED-HAIRED WOMAN", skin: "fair", hair: "bob", hairColour: RED, beard: "none", gear: "none", feminine: true, eyes: C.Green },
  { name: "MAN WITH A MOUSTACHE", skin: "dark", hair: "cropped", hairColour: BLACK, beard: "moustache", gear: "none" },
  { name: "WOMAN WITH A CIRCLET", skin: "fair", hair: "long", hairColour: BLOND, beard: "none", gear: "circlet", feminine: true, eyes: C.Blue },
  { name: "HELMETED WARRIOR", skin: "tan", hair: "short", hairColour: BROWN, beard: "moustache", gear: "helmet" },
  { name: "WHITE-HAIRED WOMAN", skin: "pale", hair: "long", hairColour: WHITE, beard: "none", gear: "none", feminine: true },
  { name: "HOODED FACE", skin: "fair", hair: "short", hairColour: BROWN, beard: "none", gear: "hood", cloth: C.Green },
  { name: "DARK-HAIRED WOMAN", skin: "dark", hair: "long", hairColour: BLACK, beard: "none", gear: "none", feminine: true },
  { name: "RED-BEARDED MAN", skin: "fair", hair: "wild", hairColour: RED, beard: "long", gear: "none" },
  { name: "GREY-HAIRED MAN", skin: "tan", hair: "cropped", hairColour: GREY, beard: "goatee", gear: "none" },
  { name: "WOMAN IN A MAIL COIF", skin: "fair", hair: "cropped", hairColour: BROWN, beard: "none", gear: "coif", feminine: true },
];

const FX = 44; // centre line of the face
const FY = 27;

function drawHead(p: Pix, h: PortraitHead): void {
  const skin = SKINS[h.skin];
  const rx = h.feminine ? 12 : 13;
  const ry = 16;
  const face: Clip = (x, y) => inEllipse(x, y, FX, FY, rx, ry);
  const hair = h.hairColour;
  const cloth = h.cloth ?? C.Grey;

  // Behind the face.
  if (h.gear === "hood") p.ellipse(FX, 25, 21, 23, cloth, (_x, y) => y <= 52);
  else if (h.gear === "coif") p.ellipse(FX, 25, 19, 22, CHAIN, (_x, y) => y <= 54);
  else if (h.hair === "long") p.ellipse(FX, 30, 19, 26, hair, (_x, y) => y <= 60);
  else if (h.hair === "bob") p.ellipse(FX, 26, 18, 18, hair, (_x, y) => y <= 40);
  else if (h.hair === "wild") p.ellipse(FX, 23, 20, 17, hair, (_x, y) => y <= 38);

  // Neck, ears, face.
  p.rect(38, 38, 13, 13, skin.base);
  p.rect(38, 43, 13, 4, skin.shade);
  if (h.gear !== "hood" && h.gear !== "coif") {
    p.ellipse(FX - rx, 28, 2, 4, skin.shade);
    p.ellipse(FX + rx, 28, 2, 4, skin.shade);
  }
  p.ellipse(FX, FY, rx, ry, skin.base);
  // Shadow down the right side and under the cheek.
  p.ellipse(FX, FY, rx, ry, skin.shade, (x, y) => !inEllipse(x, y, FX - 3, FY - 2, rx, ry));

  // Eyes and brows.
  const brow = typeof hair === "number" && hair !== C.Yellow ? hair : C.Brown;
  for (const ex of [FX - 7, FX + 4]) {
    p.rect(ex, 25, 4, 2, C.White);
    p.rect(ex + 1, 25, 2, 2, h.eyes ?? C.Black);
    p.rect(ex, 24, 4, 1, C.Black);
    p.rect(ex - 1, h.feminine ? 21 : 22, 6, h.feminine ? 1 : 2, h.hair === "bald" || hair === WHITE || hair === GREY ? C.LightGrey : brow);
  }
  if (h.feminine) {
    p.set(FX - 8, 24, C.Black);
    p.set(FX + 8, 24, C.Black);
  }

  // Nose and mouth.
  p.rect(FX + 1, 27, 1, 6, skin.line);
  p.rect(FX - 1, 33, 4, 1, skin.line);
  p.rect(FX - 3, 37, 7, h.feminine ? 2 : 1, h.feminine ? C.Red : C.Brown);
  p.rect(FX - 2, 39, 5, 1, skin.line);

  // Beard.
  if (h.beard === "full" || h.beard === "long") {
    p.ellipse(FX, FY, rx, ry, hair, (x, y) => y >= 34 && !(y >= 36 && y <= 38 && Math.abs(x - FX) <= 3));
    p.rect(FX - rx, 24, 3, 12, hair);
    p.rect(FX + rx - 2, 24, 3, 12, hair);
    p.rect(FX - 4, 34, 9, 2, hair);
  }
  if (h.beard === "long") p.ellipse(FX, 46, 11, 14, hair, (_x, y) => y >= 39);
  if (h.beard === "moustache" || h.beard === "goatee") {
    p.rect(FX - 5, 35, 11, 2, hair);
    p.rect(FX - 6, 36, 2, 3, hair);
    p.rect(FX + 5, 36, 2, 3, hair);
  }
  if (h.beard === "goatee") p.ellipse(FX, 42, 4, 4, hair, (_x, y) => y >= 39);

  // Hair in front of the face.
  const top: Clip = (_x, y) => y <= 19;
  if (h.hair === "short" || h.hair === "long" || h.hair === "wild" || h.hair === "topknot") {
    p.ellipse(FX, 17, rx + 2, 9, hair, top);
    p.rect(FX - rx - 1, 17, 3, 9, hair);
    p.rect(FX + rx - 1, 17, 3, 9, hair);
  }
  if (h.hair === "cropped") p.ellipse(FX, 15, rx + 1, 6, hair, (_x, y) => y <= 16);
  if (h.hair === "bob") {
    p.ellipse(FX, 17, rx + 3, 9, hair, top);
    p.rect(FX - 10, 17, 21, 4, hair);
    p.rect(FX - rx - 3, 17, 4, 22, hair);
    p.rect(FX + rx, 17, 4, 22, hair);
  }
  if (h.hair === "long") {
    p.rect(FX - rx - 4, 18, 5, 36, hair);
    p.rect(FX + rx, 18, 5, 36, hair);
  }
  if (h.hair === "wild") {
    p.ellipse(FX - 14, 20, 6, 8, hair);
    p.ellipse(FX + 14, 20, 6, 8, hair);
    p.ellipse(FX, 10, 12, 5, hair);
  }
  if (h.hair === "topknot") p.ellipse(FX, 6, 4, 4, hair);
  if (h.hair === "bald") {
    p.ellipse(FX - rx, 23, 3, 6, hair);
    p.ellipse(FX + rx, 23, 3, 6, hair);
    p.rect(FX - 4, 14, 5, 1, C.White);
  }

  // Headgear.
  if (h.gear === "circlet" || h.gear === "headband") {
    const band = h.gear === "circlet" ? C.Yellow : cloth;
    p.rect(FX - rx - 2, 16, rx * 2 + 5, 2, band);
    if (h.gear === "circlet") p.rect(FX - 1, 15, 3, 3, C.Red);
  }
  if (h.gear === "helmet") {
    p.ellipse(FX, 18, rx + 3, 13, C.LightGrey, top);
    p.ellipse(FX - 4, 12, 6, 3, C.White);
    p.rect(FX - rx - 3, 19, rx * 2 + 7, 2, C.Grey);
    p.rect(FX - 1, 21, 3, 9, C.Grey);
    p.rect(FX - rx - 2, 21, 4, 12, C.LightGrey);
    p.rect(FX + rx - 1, 21, 4, 12, C.LightGrey);
  }
  if (h.gear === "hood" || h.gear === "coif") {
    const paint = h.gear === "hood" ? cloth : CHAIN;
    const edge = h.gear === "hood" ? C.Black : C.Grey;
    const opening: Clip = (x, y) => inEllipse(x, y, FX, 29, rx - 1, 15);
    p.ellipse(FX, 25, 20, 22, paint, (x, y) => y <= 46 && face(x, y) && !opening(x, y));
    p.ellipse(FX, 29, rx, 16, edge, (x, y) => y <= 44 && !opening(x, y) && face(x, y));
  }
}

const cache = new Map<string, Sprite>();

function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/** The picture for a look. Indices outside the lists wrap round. */
export function portraitSprite(look: PortraitLook): Sprite {
  const head = wrap(look.head, PORTRAIT_HEADS.length);
  const body = wrap(look.body, PORTRAIT_BODIES.length);
  const key = `${head}:${body}`;
  let sprite = cache.get(key);
  if (!sprite) {
    const p = new Pix();
    PORTRAIT_BODIES[body]!.draw(p);
    drawHead(p, PORTRAIT_HEADS[head]!);
    sprite = { w: PORTRAIT_SIZE, h: PORTRAIT_SIZE, pixels: p.px };
    cache.set(key, sprite);
  }
  return sprite;
}

export function drawPortrait(screen: Screen, at: Rect, look: PortraitLook): void {
  screen.blit(portraitSprite(look), at.x, at.y);
}
