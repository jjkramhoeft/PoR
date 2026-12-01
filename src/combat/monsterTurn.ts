import { DIRS8, DX8, DY8, type Dir8, adjacent, distance2 } from "./battlefield";
import type { Combat } from "./combat";
import type { Combatant } from "./combatant";

/**
 * What a monster does on its turn, until the computer's real choices are
 * built with the rest of combat: it walks at the nearest enemy and attacks
 * it, and guards when it cannot get closer. One call is one step or one
 * attack, so the screen can show them one at a time. [Decision]
 */
export type MonsterMove = "moved" | "attacked" | "done";

export function monsterAct(combat: Combat, c: Combatant): MonsterMove {
  if (c.state !== "active" || c.initiative <= 0) return "done";
  const target = nearestEnemy(combat, c);
  if (!target) {
    combat.quit(c);
    return "done";
  }
  if (adjacent(c, target)) {
    if (c.attacksLeft > 0 && combat.attack(c, target)) return "attacked";
    combat.quit(c);
    return "done";
  }
  const dir = stepTowards(combat, c, target);
  if (dir === undefined) {
    combat.guard(c);
    return "done";
  }
  combat.step(c, dir);
  return "moved";
}

/** Play a monster's whole turn at once. */
export function monsterTurn(combat: Combat, c: Combatant): void {
  for (let i = 0; i < 100 && monsterAct(combat, c) !== "done"; i++);
}

function nearestEnemy(combat: Combat, c: Combatant): Combatant | undefined {
  let best: Combatant | undefined;
  for (const e of combat.enemiesOf(c)) {
    if (!best || distance2(c, e) < distance2(c, best)) best = e;
  }
  return best;
}

/** The free step that brings the monster closest to its target, if any brings it closer at all. */
function stepTowards(combat: Combat, c: Combatant, target: Combatant): Dir8 | undefined {
  let best: Dir8 | undefined;
  let bestDistance = distance2(c, target);
  for (const dir of DIRS8) {
    if (combat.probe(c, dir) !== "moved") continue;
    const d = distance2({ x: c.x + DX8[dir]!, y: c.y + DY8[dir]! }, target);
    if (d < bestDistance) {
      best = dir;
      bestDistance = d;
    }
  }
  return best;
}
