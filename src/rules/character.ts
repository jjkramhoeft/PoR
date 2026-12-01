import type { IconLook } from "../art/icons";
import type { PortraitLook } from "../art/portraits";
import { type Abilities, constitutionHitPoints, dexterityArmour, strengthBonus, strengthText } from "./abilities";
import { type AlignmentId, CLASSES, type ClassId, classLabel } from "./classes";
import { type Gender, RACES, type RaceId } from "./races";

export type Status = "okay" | "unconscious" | "dying" | "dead";

/** Longest name the game accepts. [C64] */
export const NAME_MAX = 15;

/**
 * A player character. Plain data, so it can be written to a save as it is.
 * Everything that follows from these fields (armour class, THAC0, damage)
 * is worked out by the functions below and never stored.
 */
export interface Character {
  name: string;
  race: RaceId;
  gender: Gender;
  age: number;
  alignment: AlignmentId;
  /** One class, or two or three for a multi-class character. */
  classes: ClassId[];
  /** Level in each class, in the order of `classes`. */
  levels: number[];
  exp: number;
  abilities: Abilities;
  /** Exceptional strength of a fighter with strength 18: 1-100, or 0 for none. */
  strPercent: number;
  hp: number;
  hpMax: number;
  gold: number;
  status: Status;
  portrait: PortraitLook;
  icon: IconLook;
}

export function hasClass(ch: Character, id: ClassId): boolean {
  return ch.classes.includes(id);
}

/** True if any of the character's classes casts spells. */
export function isCaster(ch: Character): boolean {
  return ch.classes.some((c) => CLASSES[c].caster);
}

/** "MALE HUMAN AGE 21", the first line under the name on the sheet. */
export function describe(ch: Character): string {
  return `${ch.gender.toUpperCase()} ${RACES[ch.race].name} AGE ${ch.age}`;
}

export function classText(ch: Character): string {
  return classLabel(ch.classes);
}

/** "1" for one class, "1/1" for two. */
export function levelText(ch: Character): string {
  return ch.levels.join("/");
}

export function strengthOf(ch: Character): string {
  return strengthText(ch.abilities.str, ch.strPercent);
}

function strength(ch: Character): { hit: number; damage: number } {
  return strengthBonus(ch.abilities.str, ch.strPercent);
}

/** Armour class with nothing worn: 10, better with high dexterity. */
export function armourClass(ch: Character): number {
  return 10 + dexterityArmour(ch.abilities.dex);
}

/**
 * THAC0 as the sheet shows it: the best of the character's classes, less
 * the strength bonus. Level 1 only until training exists. [C64]
 */
export function thac0(ch: Character): number {
  return Math.min(...ch.classes.map((c) => CLASSES[c].thac0)) - strength(ch).hit;
}

/** Damage with bare hands, e.g. "1D2+1". */
export function damageText(ch: Character): string {
  const bonus = strength(ch).damage;
  return `1D2${bonus > 0 ? `+${bonus}` : bonus < 0 ? String(bonus) : ""}`;
}

/** Hit points each hit die gains from constitution, for one of the character's classes. */
export function hitPointBonus(con: number, classId: ClassId): number {
  return constitutionHitPoints(con, classId === "fighter");
}

/** The word on the sheet's last line. */
export function statusText(ch: Character): string {
  return ch.status === "okay" ? "OK" : ch.status.toUpperCase();
}
