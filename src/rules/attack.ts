import type { Rng } from "../core/rng";
import type { Character } from "./character";
import { CLASSES } from "./classes";

/**
 * The dice of a fight as pure functions: who goes first, whether a blow
 * lands and from which side it counts as coming. Sources as in
 * `docs/spec/combat.md`.
 */

/** How a blow reaches its target. */
export type AttackKind = "normal" | "behind" | "backstab" | "helpless";

/**
 * Whether an attack roll hits: 1 always misses, 20 always hits, otherwise
 * the roll has to reach THAC0 minus armour class. [FAQ 7.8.3]
 */
export function hits(roll: number, thac0: number, ac: number): boolean {
  if (roll <= 1) return false;
  if (roll >= 20) return true;
  return roll >= thac0 - ac;
}

/**
 * Initiative for a round: 1d6 plus the dexterity adjustment, at least 1;
 * a surprised combatant loses 6 in the first round and cannot act at 0.
 * [FAQ 7.11.3]
 */
export function rollInitiative(rng: Rng, reaction: number, surprised: boolean): number {
  const base = Math.max(1, rng.int(1, 6) + reaction);
  return surprised ? Math.max(0, base - 6) : base;
}

/**
 * Surprise: each side rolls 1d6 and surprises the other on 1 or 2. Both
 * sides surprised is the same as neither. Returns the side that is
 * surprised. [FAQ 7.11.2]
 */
export function rollSurprise(rng: Rng): "party" | "monsters" | undefined {
  const partySurprises = rng.int(1, 6) <= 2;
  const monstersSurprise = rng.int(1, 6) <= 2;
  if (partySurprises === monstersSurprise) return undefined;
  return partySurprises ? "monsters" : "party";
}

/**
 * Attacks in a round from the stored "attacks times two": 2 gives one every
 * round, 3 gives two every other round. [FAQ 7.7.2] The second round is
 * taken as the first with the extra attack; the code walk-through only says
 * "adds 1 every other round, then divides by 2".
 */
export function attacksInRound(halfAttacks: number, round: number): number {
  return Math.floor((halfAttacks + (round % 2 === 0 ? 1 : 0)) / 2);
}

/** What a thief's backstab multiplies damage by. [FAQ 7.8.4] */
export function backstabMultiplier(thiefLevel: number): number {
  if (thiefLevel >= 13) return 5;
  if (thiefLevel >= 9) return 4;
  if (thiefLevel >= 5) return 3;
  return 2;
}

/**
 * Whether a blow lands on the defender's back. `attackers` are the tiles of
 * the different enemies that have attacked the defender this round, the one
 * striking now last. The first two strike the front; the third strikes the
 * rear unless all three stand next to each other; the fourth and later
 * always strike the rear. [Manual]
 */
export function strikesRear(attackers: readonly { x: number; y: number }[]): boolean {
  if (attackers.length <= 2) return false;
  if (attackers.length >= 4) return true;
  for (let i = 0; i < attackers.length; i++) {
    for (let j = i + 1; j < attackers.length; j++) {
      const a = attackers[i]!;
      const b = attackers[j]!;
      if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) return true;
    }
  }
  return false;
}

/**
 * Experience a character gains from a share: a single-class character with
 * 16 or more in its prime score earns a tenth more. [FAQ 7.4]
 */
export function experienceGain(ch: Character, share: number): number {
  if (ch.classes.length !== 1) return share;
  const prime = Object.keys(CLASSES[ch.classes[0]!].minimums) as (keyof Character["abilities"])[];
  const bonus = prime.length > 0 && prime.every((id) => ch.abilities[id] >= 16);
  return bonus ? share + Math.floor(share / 10) : share;
}
