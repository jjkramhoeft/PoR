import type { Rng } from "../core/rng";
import { type AreaEvents, type Attitude, type EncounterStep, type MonsterGroup, type Step } from "../events/script";
import { C } from "../gfx/palette";
import type { Rect, Screen } from "../gfx/screen";
import type { MonsterId } from "../rules/monsters";
import type { RestRules } from "../rules/rest";

/**
 * The wilderness: one overhead map the party crosses a square at a time,
 * twelve hours to the step, in eight directions. [FAQ 6.13.2], [FAQ 7.3]
 *
 * Only water matters to movement; the other kinds of ground are looks
 * alone. The map is cut into parts by column, each with its own table of
 * wandering monsters. Places on it are squares with events, like the
 * squares of an area.
 */

/** The kinds of ground, with the letter that stands for each in a map's rows (the FAQ's own). */
export const TERRAIN = {
  ".": "plains",
  '"': "swamp",
  "+": "forest",
  "&": "hills",
  "^": "mountains",
  "~": "river",
  "=": "water",
} as const;
export type TerrainChar = keyof typeof TERRAIN;
export type Terrain = (typeof TERRAIN)[TerrainChar];

/** Game minutes a step on the overland map takes. [FAQ 7.3] */
export const OVERLAND_STEP_MINUTES = 12 * 60;
/** Squares across and down in the view. [FAQ 6.13.2] */
export const OVERLAND_VIEW = 5;

/** A row of a part's table of wandering monsters. [FAQ 6.13.2] */
export interface WildRow {
  /** How often it comes up, against the sum of the table's. */
  chances: number;
  monster: MonsterId;
  /** What a group of them is called in the text: `KOBOLDS`. */
  name: string;
  /** Party Strength is divided by this for their number. */
  divisor: number;
  morale: number;
  /** How ready they are to talk: 0 never, 50 always. */
  receptive: number;
  /** The party gets away if its slowest member moves at least this. */
  movement: number;
  /** A group this large or larger loses that many, as often as it can, for one `extra` each time. */
  reduce?: number;
  extra?: MonsterId;
  /** Added to each side's chance of surprising the other. */
  surprise?: { party?: number; monsters?: number };
}

/** A lair that may be come upon instead of monsters: a small area of its own. [FAQ 6.14] */
export interface Lair {
  text: string;
  area: string;
  x: number;
  y: number;
}

/** A part of the map, by its columns. */
export interface WildRegion {
  name: string;
  fromX: number;
  toX: number;
  rows: WildRow[];
  /** What each way of speaking is worth to the monsters of this part. */
  attitudes: Record<Attitude, number>;
  lairs?: Lair[];
}

/** A stretch of the map that cannot be crossed until a flag is set, such as the lower Stojanow. */
export interface Barrier {
  x: number;
  y: number;
  x2: number;
  y2: number;
  until: string;
}

/** A place to draw on the map. */
export interface MapMark {
  x: number;
  y: number;
  kind: "town" | "cave" | "keep" | "camp";
}

/** An overland map as stored (plain JSON, apart from nothing). */
export interface OverlandData {
  id: string;
  name: string;
  /** One string per row, a letter of `TERRAIN` per square. */
  rows: string[];
  start: { x: number; y: number };
  regions: WildRegion[];
  /** The chance, in a hundred, of a random encounter at each step: 5 in the original. */
  encounterChance: number;
  /** One encounter in this many is the entrance to a lair instead of monsters: 21 in the original. */
  lairOneIn: number;
  barriers?: Barrier[];
  marks?: MapMark[];
  /** Places and what happens at them, as in an area. */
  events?: AreaEvents;
  rest?: RestRules;
}

/** A loaded overland map. */
export class Overland {
  readonly width: number;
  readonly height: number;

  constructor(readonly data: OverlandData) {
    this.height = data.rows.length;
    this.width = Math.max(...data.rows.map((r) => r.length));
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  /** The ground at a square; open water off the map. */
  terrain(x: number, y: number): Terrain {
    const ch = this.inBounds(x, y) ? this.data.rows[y]![x] : "=";
    return TERRAIN[ch as TerrainChar] ?? "water";
  }

  /** Whether the party can stand on a square: not on open water, nor behind a barrier whose flag is not set. */
  passable(x: number, y: number, flags: Readonly<Record<string, number>>): boolean {
    if (!this.inBounds(x, y) || this.terrain(x, y) === "water") return false;
    for (const b of this.data.barriers ?? []) {
      if (x >= b.x && x <= b.x2 && y >= b.y && y <= b.y2 && !flags[b.until]) return false;
    }
    return true;
  }

  /** The part of the map a column lies in. */
  region(x: number): WildRegion | undefined {
    return this.data.regions.find((r) => x >= r.fromX && x <= r.toX);
  }
}

// -------------------------------------------------------------- encounters

/**
 * How many of a row's monsters turn up: Party Strength divided by the
 * row's divisor, then by 1, 2 or 3 (1, 3 and 2 chances in 6), at least
 * one. A group that reaches the row's size limit trades that many for one
 * of its leaders, as often as it can. [FAQ 6.13.2]
 */
export function wildNumbers(row: WildRow, partyStrength: number, rng: Rng): { base: number; extra: number } {
  const roll = rng.int(1, 6);
  const cut = roll === 1 ? 1 : roll <= 4 ? 2 : 3;
  let base = Math.max(1, Math.floor(Math.floor(partyStrength / row.divisor) / cut));
  let extra = 0;
  if (row.reduce && row.extra) {
    while (base >= row.reduce) {
      base -= row.reduce;
      extra++;
    }
  }
  return { base, extra };
}

/** Pick a row of a part's table by its chances. */
export function wildRow(region: WildRegion, rng: Rng): WildRow {
  const total = region.rows.reduce((sum, r) => sum + r.chances, 0);
  let roll = rng.int(1, total);
  for (const row of region.rows) {
    roll -= row.chances;
    if (roll <= 0) return row;
  }
  return region.rows[region.rows.length - 1]!;
}

/**
 * A random encounter in a part of the wilderness, as steps for the event
 * runner: the monsters by the table, the encounter menu, and a parley
 * scored by the part's own taste in manners. [FAQ 6.13.2]
 */
export function wildEncounter(region: WildRegion, partyStrength: number, rng: Rng): EncounterStep {
  const row = wildRow(region, rng);
  const { base, extra } = wildNumbers(row, partyStrength, rng);
  const monsters: MonsterGroup[] = [{ monster: row.monster, count: base }];
  if (extra > 0 && row.extra) monsters.push({ monster: row.extra, count: extra });
  return {
    do: "encounter",
    name: row.name,
    monsters,
    distance: 2,
    // The FAQ's words for an encounter in which neither side is surprised.
    text: `YOU SPOT A GROUP OF ${row.name}.`,
    surprise: row.surprise ?? {},
    fleeMovement: row.movement,
    morale: row.morale,
    talk: { receptive: row.receptive, modifiers: region.attitudes },
  };
}

/** The steps of coming upon a lair: a line of text and `ENTER LEAVE`. */
export function lairSteps(lair: Lair): Step[] {
  return [
    { do: "text", text: lair.text, clear: true },
    {
      do: "menu",
      options: [
        { label: "ENTER", then: [{ do: "move", area: lair.area, x: lair.x, y: lair.y }, { do: "text", text: "", clear: true }] },
        { label: "LEAVE", then: [{ do: "text", text: "", clear: true }] },
      ],
    },
  ];
}

/**
 * What a step in the wilderness brings, if anything: at the map's chance
 * an encounter, which one time in `lairOneIn` is a lair of that part
 * instead of monsters. [FAQ 6.13.2]
 */
export function wildStep(map: Overland, x: number, partyStrength: number, rng: Rng): Step[] | undefined {
  const region = map.region(x);
  if (!region || rng.int(1, 100) > map.data.encounterChance) return undefined;
  const lairs = region.lairs ?? [];
  if (lairs.length > 0 && rng.int(1, map.data.lairOneIn) === 1) return lairSteps(lairs[rng.int(0, lairs.length - 1)]!);
  return [wildEncounter(region, partyStrength, rng)];
}

/** An encounter that disturbs a rest: never a lair. [FAQ 6.13.2] */
export function wildDisturbance(map: Overland, x: number, partyStrength: number, rng: Rng): Step[] | undefined {
  const region = map.region(x);
  return region ? [wildEncounter(region, partyStrength, rng)] : undefined;
}

// ----------------------------------------------------------------- drawing

/** Pixels across a square of the view. Five of them leave a border of four in the 88-pixel window. */
const TILE = 16;

function tile(screen: Screen, x: number, y: number, terrain: Terrain, seed: number): void {
  const dot = (dx: number, dy: number, w: number, h: number, colour: number) => screen.fillRect(x + dx, y + dy, w, h, colour);
  switch (terrain) {
    case "plains":
      dot(0, 0, TILE, TILE, C.Green);
      for (let i = 0; i < 4; i++) dot((seed * 7 + i * 5) % 14, (seed * 3 + i * 9) % 14, 2, 1, C.LightGreen);
      break;
    case "swamp":
      dot(0, 0, TILE, TILE, C.Green);
      for (let i = 0; i < 3; i++) dot(1 + ((seed + i * 5) % 9), 3 + i * 4, 6, 1, C.Blue);
      dot(4 + (seed % 6), 1, 1, 4, C.LightGreen);
      break;
    case "forest":
      dot(0, 0, TILE, TILE, C.Green);
      for (const [dx, dy] of [[1, 2], [9, 0], [5, 8]] as const) {
        dot(dx + 1, dy, 4, 2, C.Black);
        dot(dx, dy + 2, 6, 3, C.Black);
        dot(dx + 2, dy + 5, 2, 2, C.Brown);
      }
      break;
    case "hills":
      dot(0, 0, TILE, TILE, C.Green);
      for (const [dx, dy] of [[1, 5], [8, 9]] as const) {
        dot(dx + 2, dy, 3, 1, C.Brown);
        dot(dx + 1, dy + 1, 5, 1, C.Brown);
        dot(dx, dy + 2, 7, 2, C.Brown);
      }
      break;
    case "mountains":
      dot(0, 0, TILE, TILE, C.Grey);
      for (let i = 0; i < 7; i++) dot(7 - i, 2 + i * 2, 2 + i * 2, 2, i < 2 ? C.White : C.LightGrey);
      break;
    case "river":
      dot(0, 0, TILE, TILE, C.Green);
      for (let i = 0; i < 8; i++) dot(5 + ((i + seed) % 3), i * 2, 5, 2, C.LightBlue);
      break;
    case "water":
      dot(0, 0, TILE, TILE, C.Blue);
      for (let i = 0; i < 3; i++) dot((seed * 5 + i * 6) % 11, 3 + i * 5, 5, 1, C.LightBlue);
      break;
  }
}

function mark(screen: Screen, x: number, y: number, kind: MapMark["kind"]): void {
  const dot = (dx: number, dy: number, w: number, h: number, colour: number) => screen.fillRect(x + dx, y + dy, w, h, colour);
  if (kind === "town") {
    dot(2, 7, 12, 7, C.LightGrey);
    dot(2, 4, 3, 3, C.LightGrey);
    dot(11, 4, 3, 3, C.LightGrey);
    dot(7, 10, 2, 4, C.Black);
  } else if (kind === "cave") {
    dot(3, 5, 10, 9, C.DarkGrey);
    dot(5, 8, 6, 6, C.Black);
  } else if (kind === "keep") {
    dot(4, 3, 8, 11, C.LightGrey);
    dot(4, 2, 2, 1, C.LightGrey);
    dot(7, 2, 2, 1, C.LightGrey);
    dot(10, 2, 2, 1, C.LightGrey);
    dot(7, 9, 2, 5, C.Black);
  } else {
    dot(4, 6, 8, 2, C.Yellow);
    dot(3, 8, 10, 5, C.Orange);
    dot(7, 10, 2, 3, C.Black);
  }
}

/**
 * The overland view: the 5x5 squares around the party, the party itself a
 * blinking marker in the middle. [FAQ 6.13.2] The tiles are drawn for
 * this game; the C64's wilderness has not been seen.
 */
export function drawOverland(screen: Screen, rect: Rect, map: Overland, at: { x: number; y: number }, marker: boolean): void {
  screen.fillRect(rect.x, rect.y, rect.w, rect.h, C.Black);
  const half = (OVERLAND_VIEW - 1) / 2;
  const x0 = rect.x + Math.floor((rect.w - TILE * OVERLAND_VIEW) / 2);
  const y0 = rect.y + Math.floor((rect.h - TILE * OVERLAND_VIEW) / 2);
  for (let vy = 0; vy < OVERLAND_VIEW; vy++) {
    for (let vx = 0; vx < OVERLAND_VIEW; vx++) {
      const mx = at.x - half + vx;
      const my = at.y - half + vy;
      const px = x0 + vx * TILE;
      const py = y0 + vy * TILE;
      tile(screen, px, py, map.terrain(mx, my), (mx * 31 + my * 17) & 0xff);
      const m = map.data.marks?.find((k) => k.x === mx && k.y === my);
      if (m) mark(screen, px, py, m.kind);
    }
  }
  if (marker) {
    const px = x0 + half * TILE;
    const py = y0 + half * TILE;
    screen.fillRect(px + 6, py + 3, 4, 4, C.White);
    screen.fillRect(px + 5, py + 7, 6, 5, C.White);
    screen.fillRect(px + 5, py + 12, 2, 2, C.White);
    screen.fillRect(px + 9, py + 12, 2, 2, C.White);
  }
}

/** The map square under a point of the view, or undefined outside it. */
export function overlandSquareAt(rect: Rect, at: { x: number; y: number }, px: number, py: number): { x: number; y: number } | undefined {
  const half = (OVERLAND_VIEW - 1) / 2;
  const x0 = rect.x + Math.floor((rect.w - TILE * OVERLAND_VIEW) / 2);
  const y0 = rect.y + Math.floor((rect.h - TILE * OVERLAND_VIEW) / 2);
  const vx = Math.floor((px - x0) / TILE);
  const vy = Math.floor((py - y0) / TILE);
  if (vx < 0 || vy < 0 || vx >= OVERLAND_VIEW || vy >= OVERLAND_VIEW) return undefined;
  return { x: at.x - half + vx, y: at.y - half + vy };
}
