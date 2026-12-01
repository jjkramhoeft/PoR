import type { Rng } from "../core/rng";

/** A dice expression such as 1d6+1: `count` dice of `sides`, plus a fixed number. */
export interface Dice {
  count: number;
  sides: number;
  plus: number;
}

export function dice(count: number, sides: number, plus = 0): Dice {
  return { count, sides, plus };
}

export function rollDice(rng: Rng, d: Dice): number {
  return rng.roll(d.count, d.sides) + d.plus;
}

/** "1D6+1", as the character sheet prints damage. `extra` is added to the fixed part. */
export function diceText(d: Dice, extra = 0): string {
  const plus = d.plus + extra;
  return `${d.count}D${d.sides}${plus > 0 ? `+${plus}` : plus < 0 ? String(plus) : ""}`;
}
