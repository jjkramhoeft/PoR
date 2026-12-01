import { DIRS8, DX8, DY8, type Dir8, type Point, adjacent, distance2 } from "./battlefield";
import { type Combat, stepCost } from "./combat";
import { type Combatant, has, isHelpless, movementOf } from "./combatant";
import { chooseTarget } from "./magic";

/**
 * What the computer does with a combatant on its turn: every monster, and
 * any party member put on `QUICK`. The order is the original's: morale,
 * turning undead, a spell, then attack, move or guard. (Its item use comes
 * with the item list.) [FAQ] code walk-through, "Combat AI". The
 * walk-through names the steps without saying whom the computer attacks or
 * how it walks, so those choices are ours: it goes for the nearest enemy
 * by the shortest way round, shoots when it has something to shoot with
 * and nobody alongside, and guards when it cannot get any closer.
 * [Decision]
 *
 * One call is one step, one attack or one spell, so the screen can show
 * them one at a time.
 */
export type AiMove = "moved" | "acted" | "done";

export interface AiOptions {
  /** Whether the combatant may cast: always for monsters, the `MAGIC` switch for the party on `QUICK`. */
  magic?: boolean;
}

export function computerAct(combat: Combat, c: Combatant, options: AiOptions = {}): AiMove {
  if (c.state !== "active" || c.initiative <= 0 || isHelpless(c)) return "done";

  // Morale: a monster whose side has broken gives up or runs. [FAQ 7.13]
  if (combat.broken && c.home === "monsters" && c.side === "monsters" && !c.fleeing) {
    if (surrenders(combat, c)) {
      combat.surrender(c);
      return "done";
    }
    c.fleeing = true;
    combat.note(c, ["FLEES IN PANIC"]);
  }
  if (c.fleeing) return runAway(combat, c);

  const fresh = c.moveLeft >= movementOf(c) * 2 && c.attacksLeft > 0;
  if (fresh && c.clericLevel > 0 && !c.hasTurned && !has(c, "animated")) {
    // It always turns if it can and there is something to turn. [FAQ] code walk-through
    if (combat.enemiesOf(c).some((e) => e.undead && !e.fleeing && combat.field.lineOfSight(c, e))) {
      combat.turnUndead(c);
      return "acted";
    }
  }
  if (fresh && (options.magic ?? true) && castSomething(combat, c)) return "acted";

  const enemies = combat.enemiesOf(c).filter((e) => !e.blinkedOut || adjacent(e, c));
  const beside = enemies.filter((e) => adjacent(e, c));
  if (beside.length > 0 && c.attacksLeft > 0) {
    // The helpless first: one blow fells them.
    const target = beside.find(isHelpless) ?? beside.sort((a, b) => a.hp - b.hp)[0]!;
    if (combat.attack(c, target)) return "acted";
  }
  if (c.missile && c.ammo > 0 && c.shotsLeft > 0) {
    const inSight = enemies.filter((e) => !combat.shotBlocked(c, e)).sort((a, b) => distance2(c, a) - distance2(c, b));
    if (inSight[0] && combat.shoot(c, inSight[0])) return "acted";
  }
  if (beside.length === 0) {
    const dir = stepTowards(combat, c, enemies);
    if (dir !== undefined && combat.step(c, dir) === "moved") return "moved";
  }
  finishRound(combat, c);
  return "done";
}

/** Play a combatant's whole turn at once. */
export function computerTurn(combat: Combat, c: Combatant, options: AiOptions = {}): void {
  for (let i = 0; i < 200 && computerAct(combat, c, options) !== "done"; i++);
}

/**
 * How a turn with nothing left to do ends: on guard, unless the combatant
 * carries something to shoot with. [FAQ] code walk-through, "Combat AI
 * finish round"
 */
function finishRound(combat: Combat, c: Combatant): void {
  if (c.initiative <= 0) return;
  if (c.missile && c.ammo > 0) combat.quit(c);
  else combat.guard(c);
}

/**
 * Only monsters with intelligence 6 or more give up. [FAQ 7.13] Which of
 * running and surrendering is chosen "depends on mobility": here a monster
 * runs if it is faster than everyone in the party still standing, and
 * gives up if it is not. [Decision]
 */
function surrenders(combat: Combat, c: Combatant): boolean {
  if (c.int < 6) return false;
  const pursuers = combat.enemiesOf(c).filter((e) => !isHelpless(e));
  return pursuers.some((e) => movementOf(e) >= movementOf(c));
}

/**
 * The computer's pick of a spell: it rolls 1d7 for the lowest "AI
 * priority" it will consider, looks at four spells from memory chosen at
 * random, and from priority 7 downwards casts the first it finds a target
 * for. [FAQ 8.1], code walk-through
 */
function castSomething(combat: Combat, c: Combatant): boolean {
  if (c.spells.length === 0 || !combat.canCastNow(c)) return false;
  const lowest = combat.rng.int(1, 7);
  const pool = [...c.spells];
  const picked: typeof pool = [];
  while (picked.length < 4 && pool.length > 0) picked.push(pool.splice(combat.rng.int(0, pool.length - 1), 1)[0]!);
  const spells = combat.castable(c).filter((s) => picked.includes(s.id as (typeof pool)[number]));
  for (let priority = 7; priority >= lowest; priority--) {
    for (const spell of spells) {
      if (spell.ai !== priority) continue;
      const target = chooseTarget(combat, c, spell);
      if (target && combat.cast(c, spell.id as (typeof pool)[number], target)) return true;
    }
  }
  return false;
}

interface Node {
  x: number;
  y: number;
  cost: number;
  first: Dir8 | undefined;
}

/**
 * The first step of the cheapest way to a square that satisfies `goal`,
 * over free floor, with diagonals at one and a half. Squares in a
 * stinking cloud are shunned by those it can hurt. [FAQ 8.3.2]
 */
function firstStep(combat: Combat, c: Combatant, goal: (p: Point) => boolean): Dir8 | undefined {
  const { field } = combat;
  const key = (x: number, y: number) => y * field.w + x;
  const best = new Map<number, number>();
  const open: Node[] = [{ x: c.x, y: c.y, cost: 0, first: undefined }];
  best.set(key(c.x, c.y), 0);
  const shunsClouds = !c.undead && !has(c, "animated");
  while (open.length > 0) {
    let at = 0;
    for (let i = 1; i < open.length; i++) if (open[i]!.cost < open[at]!.cost) at = i;
    const node = open.splice(at, 1)[0]!;
    if (node.first !== undefined && goal(node)) return node.first;
    if (node.cost > 400) continue;
    for (const dir of DIRS8) {
      const x = node.x + DX8[dir]!;
      const y = node.y + DY8[dir]!;
      if (!field.inBounds(x, y) || field.isWall(x, y) || combat.at(x, y)) continue;
      const cost = node.cost + stepCost(dir) + (shunsClouds && combat.inCloud({ x, y }) ? 40 : 0);
      const k = key(x, y);
      if ((best.get(k) ?? Infinity) <= cost) continue;
      best.set(k, cost);
      open.push({ x, y, cost, first: node.first ?? dir });
    }
  }
  return undefined;
}

/** The step that leads towards the nearest enemy that can be reached, or towards the nearest at all. */
function stepTowards(combat: Combat, c: Combatant, enemies: readonly Combatant[]): Dir8 | undefined {
  if (enemies.length === 0) return undefined;
  const dir = firstStep(combat, c, (p) => enemies.some((e) => adjacent(e, p)));
  if (dir !== undefined) return combat.probe(c, dir) === "moved" ? dir : undefined;
  // No way through: close in as far as the ground allows.
  const target = [...enemies].sort((a, b) => distance2(c, a) - distance2(c, b))[0]!;
  let best: Dir8 | undefined;
  let bestDistance = distance2(c, target);
  for (const d of DIRS8) {
    if (combat.probe(c, d) !== "moved") continue;
    const dist = distance2({ x: c.x + DX8[d]!, y: c.y + DY8[d]! }, target);
    if (dist < bestDistance) {
      best = d;
      bestDistance = dist;
    }
  }
  return best;
}

/** True for a square on the rim of the battlefield, from which a step leads off it. */
function onRim(combat: Combat, p: Point): boolean {
  return p.x === 0 || p.y === 0 || p.x === combat.field.w - 1 || p.y === combat.field.h - 1;
}

/**
 * Running away: make for the nearest edge of the battlefield at full
 * speed and try to leave by it. [FAQ 7.13] With no way out, back off from
 * the enemy as far as possible.
 */
function runAway(combat: Combat, c: Combatant): AiMove {
  if (onRim(combat, c)) {
    for (const dir of DIRS8) {
      if (combat.probe(c, dir) === "edge") {
        combat.flee(c);
        return "done";
      }
    }
  }
  let dir = firstStep(combat, c, (p) => onRim(combat, p));
  if (dir === undefined) {
    const enemies = combat.enemiesOf(c);
    const near = (p: Point) => Math.min(...enemies.map((e) => distance2(e, p)));
    let best = enemies.length > 0 ? near(c) : Infinity;
    for (const d of DIRS8) {
      if (combat.probe(c, d) !== "moved") continue;
      const dist = near({ x: c.x + DX8[d]!, y: c.y + DY8[d]! });
      if (dist > best) {
        best = dist;
        dir = d;
      }
    }
  }
  if (dir !== undefined && combat.step(c, dir) === "moved") return "moved";
  combat.quit(c);
  return "done";
}
