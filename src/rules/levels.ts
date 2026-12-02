import type { Rng } from "../core/rng";
import { type Character, hitPointBonus } from "./character";
import { CLASSES, type ClassId } from "./classes";

/**
 * Experience levels: what each takes, how far a character can go, and
 * what training gives. [FAQ 7.4], [FAQ 7.7]
 */

/** Experience needed to reach each level, from level 1 up to the game's cap for the class. [FAQ 7.7] */
const THRESHOLDS: Readonly<Record<ClassId, readonly number[]>> = {
  cleric: [0, 1501, 3001, 6001, 13001, 27501],
  fighter: [0, 2001, 4001, 8001, 18001, 35001, 70001, 125001],
  "magic-user": [0, 2501, 5001, 10001, 22501, 40001],
  thief: [0, 1251, 2501, 5001, 10001, 20001, 42501, 70001, 110001],
};

/** What training a level costs, in gold. [FAQ 7.4] */
export const TRAINING_COST = 1000;

/**
 * THAC0 by class and level. [FAQ 7.8.1] Level 1 is as the C64 sheet shows
 * it, which is 21 for magic-users and thieves where the FAQ's table has
 * 20; whether the rest of their rows is a point higher too is not known.
 */
const THAC0: Readonly<Record<ClassId, readonly number[]>> = {
  cleric: [20, 20, 20, 18, 18, 18],
  fighter: [20, 19, 18, 17, 16, 15, 14, 13],
  "magic-user": [21, 20, 20, 20, 20, 19],
  thief: [21, 20, 20, 20, 19, 19, 19, 19, 16],
};

export function classThac0(cls: ClassId, level: number): number {
  const row = THAC0[cls];
  return row[Math.min(row.length, Math.max(1, level)) - 1] ?? CLASSES[cls].thac0;
}

/**
 * The highest level a character can reach in a class: the game's cap
 * (cleric 6, fighter 8, magic-user 6, thief 9), and for those who are not
 * human a lower one by race and score. [FAQ 7.7]
 */
export function levelCap(ch: Character, cls: ClassId): number {
  const cap = THRESHOLDS[cls].length;
  const { str, int } = ch.abilities;
  const by = (low: number, mid: number, high: number, score: number) => (score >= 18 ? high : score === 17 ? mid : low);
  if (cls === "fighter") {
    if (ch.race === "dwarf") return Math.min(cap, by(7, 8, 9, str));
    if (ch.race === "elf") return Math.min(cap, by(5, 6, 7, str));
    if (ch.race === "gnome") return Math.min(cap, str >= 18 ? 6 : 5);
    if (ch.race === "half-elf") return Math.min(cap, by(6, 7, 8, str));
    if (ch.race === "halfling") return Math.min(cap, by(4, 5, 6, str));
  }
  if (cls === "magic-user") {
    if (ch.race === "elf") return Math.min(cap, by(9, 10, 11, int));
    if (ch.race === "half-elf") return Math.min(cap, by(6, 7, 8, int));
  }
  if (cls === "cleric" && ch.race === "half-elf") return Math.min(cap, 5);
  return cap;
}

/** The experience that counts for one of a character's classes: its experience divided evenly, rounded down. [FAQ 7.4] */
export function classExperience(ch: Character): number {
  return Math.floor(ch.exp / ch.classes.length);
}

/** The experience a class needs for a level, or undefined beyond the game's cap. */
export function experienceFor(cls: ClassId, level: number): number | undefined {
  return THRESHOLDS[cls][level - 1];
}

/** True if a character has the experience for the next level of a class and may still rise in it. */
export function canTrain(ch: Character, cls: ClassId): boolean {
  const at = ch.classes.indexOf(cls);
  if (at < 0) return false;
  const level = ch.levels[at] ?? 1;
  if (level >= levelCap(ch, cls)) return false;
  const needed = experienceFor(cls, level + 1);
  return needed !== undefined && classExperience(ch) >= needed;
}

/** The classes a character could be trained in now. */
export function trainable(ch: Character): ClassId[] {
  return ch.classes.filter((cls) => canTrain(ch, cls));
}

/**
 * Train a character one level in a class. Hit points: the class's die and
 * its constitution bonus; for a character of several classes the die plus
 * the bonus of every class it has, divided by the number of classes,
 * rounded down. At least one either way. A character with experience for
 * two levels more is cut back to one point short of the second.
 * [FAQ 7.4] Returns the hit points gained.
 */
export function train(ch: Character, cls: ClassId, rng: Rng): number {
  const at = ch.classes.indexOf(cls);
  const level = (ch.levels[at] ?? 1) + 1;
  ch.levels[at] = level;
  const roll = rng.int(1, CLASSES[cls].hitDie);
  const con = ch.abilities.con;
  let gain: number;
  if (ch.classes.length === 1) gain = roll + hitPointBonus(con, cls);
  else gain = Math.floor((roll + ch.classes.reduce((sum, c) => sum + hitPointBonus(con, c), 0)) / ch.classes.length);
  gain = Math.max(1, gain);
  ch.hpMax += gain;
  if (ch.status === "okay") ch.hp += gain;
  const beyond = experienceFor(cls, level + 1);
  if (beyond !== undefined && classExperience(ch) >= beyond) ch.exp = (beyond - 1) * ch.classes.length;
  return gain;
}
