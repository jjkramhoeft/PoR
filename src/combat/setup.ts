import type { Rng } from "../core/rng";
import type { Character } from "../rules/character";
import type { MonsterDef } from "../rules/monsters";
import { type Area, DOOR_CLOSED, DX, DY, type Dir, E, N, type Position, S, W, turn } from "../world/area";
import { Battlefield, type Dir8, FIELD_H, FIELD_W, type Point, WALL } from "./battlefield";
import { Combat, type CombatOptions } from "./combat";
import { type Combatant, fromCharacter, fromMonster } from "./combatant";

/**
 * Laying out a fight: the battlefield is made from the map around the
 * party, the party stands in its marching order facing the way it was
 * walking, and the monsters are put in front of it. [FAQ 7.11.1]
 *
 * The original draws its battlefields from wall pieces that also run
 * diagonally. Here every map square becomes a block of tiles with straight
 * walls along its edges. [Decision]
 */

/** Tiles along one side of a map square, the wall line on its north and west edge included. */
export const SQUARE = 5;
/** Map squares the battlefield covers. */
export const SQUARES_X = FIELD_W / SQUARE;
export const SQUARES_Y = FIELD_H / SQUARE;
/** The party's square within the battlefield, so that most of the field lies around it. */
const HOME_X = 4;
const HOME_Y = 2;

/** Characters abreast in a rank of the party. */
const PARTY_RANK = 3;
/** Monsters abreast in a rank. */
const MONSTER_RANK = 7;
/** Ranks searched for a free tile before a combatant is left out. */
const RANKS = 8;

export interface FieldPlan {
  field: Battlefield;
  /** The tile at the middle of the party's square. */
  home: Point;
  facing: Dir;
}

/** An open field for tests and practice fights. */
export function openField(facing: Dir = N): FieldPlan {
  return { field: new Battlefield(), home: { x: HOME_X * SQUARE + 2, y: HOME_Y * SQUARE + 2 }, facing };
}

/**
 * A battlefield in the wilderness: open ground with trees and rocks
 * scattered over it, none of them near where the two sides start. [DOS]
 * `140`, `143` for the look; where they stand is the dice's. [Decision]
 */
export function wildField(rng: Rng, facing: Dir = N): FieldPlan {
  const plan = openField(facing);
  plan.field.outdoor = true;
  const { home, field } = plan;
  for (let i = 0; i < 40; i++) {
    const x = rng.int(0, field.w - 1);
    const y = rng.int(0, field.h - 1);
    if (Math.abs(x - home.x) <= 6 && Math.abs(y - home.y) <= 8) continue;
    field.set(x, y, WALL);
  }
  return plan;
}

/**
 * The battlefield for a fight at a place on the map. Walls of the map turn
 * into lines of wall tiles; a door that is not barred leaves a gap two tiles
 * wide; everything off the map is solid.
 */
export function fieldFromArea(area: Area, pos: Position): FieldPlan {
  const field = new Battlefield();
  const mapX = (sx: number) => pos.x - HOME_X + sx;
  const mapY = (sy: number) => pos.y - HOME_Y + sy;

  /** What lies on the line between a square and its neighbour on one side. */
  const edge = (mx: number, my: number, dir: Dir): "open" | "door" | "wall" => {
    const nx = mx + DX[dir]!;
    const ny = my + DY[dir]!;
    if (!area.inBounds(mx, my) || !area.inBounds(nx, ny)) return "wall";
    const back = turn(dir, 2);
    if (area.wall(mx, my, dir) === 0 && area.wall(nx, ny, back) === 0) return "open";
    const door = area.door(mx, my, dir) === DOOR_CLOSED || area.door(nx, ny, back) === DOOR_CLOSED;
    return door ? "door" : "wall";
  };

  for (let sy = 0; sy < SQUARES_Y; sy++) {
    for (let sx = 0; sx < SQUARES_X; sx++) {
      const mx = mapX(sx);
      const my = mapY(sy);
      const x0 = sx * SQUARE;
      const y0 = sy * SQUARE;
      if (!area.inBounds(mx, my)) {
        for (let y = 0; y < SQUARE; y++) for (let x = 0; x < SQUARE; x++) field.set(x0 + x, y0 + y, WALL);
        continue;
      }
      const north = edge(mx, my, N);
      const west = edge(mx, my, W);
      for (let i = 1; i < SQUARE; i++) {
        const gap = i === 2 || i === 3;
        if (north === "wall" || (north === "door" && !gap)) field.set(x0 + i, y0, WALL);
        if (west === "wall" || (west === "door" && !gap)) field.set(x0, y0 + i, WALL);
      }
      // The corner post stands if any of the four lines meeting there is walled.
      const corner =
        north !== "open" || west !== "open" || edge(mx - 1, my, N) !== "open" || edge(mx, my - 1, W) !== "open";
      if (corner) field.set(x0, y0, WALL);
    }
  }
  return { field, home: { x: HOME_X * SQUARE + 2, y: HOME_Y * SQUARE + 2 }, facing: pos.facing };
}

/** Sideways offsets of a rank, middle first: 0, -1, 1, -2, 2... */
function abreast(count: number): number[] {
  const out = [0];
  for (let i = 1; out.length < count; i++) out.push(-i, i);
  return out.slice(0, count);
}

/** Facing on the combat map for a compass direction. */
function dir8(dir: Dir): Dir8 {
  return (dir * 2) as Dir8;
}

/**
 * Put combatants down in ranks. Rank 0 starts at `from` and later ranks lie
 * further along `step`; within a rank the tiles are taken from the middle
 * outwards. A tile is used only if it is free floor that can be walked to
 * from `from`. Returns those that found no place.
 */
function placeRanks(
  field: Battlefield,
  taken: Set<string>,
  who: readonly Combatant[],
  from: Point,
  step: Dir,
  width: number,
  facing: Dir,
): Combatant[] {
  const side = turn(step, 1);
  const reach = reachable(field, from);
  const tiles: Point[] = [];
  for (let rank = 0; rank < RANKS; rank++) {
    for (const off of abreast(width)) {
      const x = from.x + DX[step]! * rank + DX[side]! * off;
      const y = from.y + DY[step]! * rank + DY[side]! * off;
      const key = `${x},${y}`;
      if (reach.has(key) && !taken.has(key)) tiles.push({ x, y });
    }
  }
  const left: Combatant[] = [];
  who.forEach((c, i) => {
    const tile = tiles[i];
    if (!tile) {
      left.push(c);
      return;
    }
    c.x = tile.x;
    c.y = tile.y;
    c.facing = dir8(facing);
    taken.add(`${tile.x},${tile.y}`);
  });
  return left;
}

/** Every floor tile that can be walked to from a starting tile. */
function reachable(field: Battlefield, from: Point): Set<string> {
  const seen = new Set<string>();
  if (field.isWall(from.x, from.y)) return seen;
  const queue: Point[] = [from];
  seen.add(`${from.x},${from.y}`);
  for (let p = queue.shift(); p; p = queue.shift()) {
    for (const d of [N, E, S, W]) {
      const x = p.x + DX[d]!;
      const y = p.y + DY[d]!;
      const key = `${x},${y}`;
      if (seen.has(key) || field.isWall(x, y)) continue;
      seen.add(key);
      queue.push({ x, y });
    }
  }
  return seen;
}

export interface FightOptions extends CombatOptions {
  /**
   * How far off the monsters start, in squares of the first-person view:
   * 0 puts them right in front of the party. [FAQ 6.1]
   */
  distance?: number;
}

/**
 * Set a fight up. The party's front rank stands on the middle of its
 * square with the others behind; the monsters face it from two tiles off,
 * or a square further for each point of distance. A monster with no room
 * does not appear. [FAQ 7.11.1]
 */
export function setUpFight(
  plan: FieldPlan,
  party: readonly Character[],
  monsters: readonly MonsterDef[],
  rng: Rng,
  options: FightOptions = {},
): Combat {
  const { field, home, facing } = plan;
  const back = turn(facing, 2);
  const taken = new Set<string>();
  const fit = party.filter((ch) => ch.status === "okay");
  const heroes = fit.map((ch, i) => fromCharacter(i + 1, ch));
  placeRanks(field, taken, heroes, home, back, PARTY_RANK, facing);

  const gap = 2 + SQUARE * (options.distance ?? 0);
  let front = { x: home.x + DX[facing]! * gap, y: home.y + DY[facing]! * gap };
  // With a wall close ahead the monsters stand as far off as the room allows.
  for (let g = gap; g > 1 && (field.isWall(front.x, front.y) || !field.lineOfSight(home, front)); g--) {
    front = { x: home.x + DX[facing]! * (g - 1), y: home.y + DY[facing]! * (g - 1) };
  }
  const foes = monsters.map((def, i) => fromMonster(heroes.length + i + 1, def));
  const left = placeRanks(field, taken, foes, front, facing, MONSTER_RANK, back);
  return new Combat(field, [...heroes, ...foes.filter((c) => !left.includes(c))], rng, options);
}
