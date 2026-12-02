import type { IconLook } from "../art/icons";
import type { PortraitLook } from "../art/portraits";
import { type Abilities, constitutionHitPoints, dexterityArmour, strengthBonus, strengthText } from "./abilities";
import { type AlignmentId, CLASSES, type ClassId, classLabel } from "./classes";
import { diceText } from "./dice";
import { ARMOURS, BASE_MOVEMENT, FISTS, type Gear, WEAPONS, type WeaponDef } from "./items";
import { type Gender, RACES, type RaceId } from "./races";
import { classThac0 } from "./levels";
import { type Coins, type OwnedItem, loadMovement } from "./money";
import type { SpellId } from "./spells";

export type Status = "okay" | "unconscious" | "dying" | "dead" | "gone";

/**
 * Magic at work on a character outside a fight: what it is, how many game
 * minutes are left of it and the level it was cast at. In a fight these
 * become the combatant's effects and are written back afterwards.
 */
export interface LastingEffect {
  kind: string;
  minutes: number;
  level: number;
  /** A number the effect carries, such as the strength Enlarge gives. */
  n?: number;
}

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
  /** Readied weapon, armour and shield. A new character has none. */
  gear?: Gear;
  /** A magic-user's spell book. Left out, it holds the four spells every magic-user starts with. */
  book?: SpellId[];
  /** The spells in memory, ready to cast; one entry per casting. */
  memorised?: SpellId[];
  /** Magic that is still at work. */
  effects?: LastingEffect[];
  /** Money other than gold: copper, silver, electrum, platinum, gems and jewelry. */
  purse?: Partial<Coins>;
  /** The pack: things carried but not readied, sixteen at most. */
  items?: OwnedItem[];
  /** True for a hireling: the computer plays it, and it keeps what it is given. [FAQ 4.2] */
  npc?: boolean;
  /** Spells chosen to be memorised at the next rest, in the order they will come. */
  learning?: SpellId[];
  /** Minutes of rest already spent on the spells being memorised. */
  studied?: number;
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

/**
 * The strength a character has for now: its own, or what Enlarge or the
 * Strength spell has raised it to. The spells carry the score as score
 * times 1000 plus the percentage. [FAQ 8.3.1], [FAQ 8.3.2]
 */
export function effectiveStrength(ch: Character): { str: number; percent: number } {
  let best = ch.abilities.str * 1000 + (ch.abilities.str === 18 ? ch.strPercent : 0);
  for (const e of ch.effects ?? []) {
    if ((e.kind === "enlarge" || e.kind === "strength") && e.n !== undefined) best = Math.max(best, e.n);
  }
  return { str: Math.floor(best / 1000), percent: best % 1000 };
}

export function strengthOf(ch: Character): string {
  const { str, percent } = effectiveStrength(ch);
  return strengthText(str, percent);
}

function strength(ch: Character): { hit: number; damage: number } {
  const { str, percent } = effectiveStrength(ch);
  return strengthBonus(str, percent);
}

/** The readied weapon, or bare hands. */
export function weaponOf(ch: Character): WeaponDef {
  return ch.gear?.weapon ? WEAPONS[ch.gear.weapon] : FISTS;
}

function armourPoints(ch: Character): number {
  return ch.gear?.armour ? ARMOURS[ch.gear.armour].ac : 0;
}

/** True if a shield is carried and the weapon leaves a hand free for it. */
export function usesShield(ch: Character): boolean {
  return ch.gear?.shield === true && weaponOf(ch).hands === 1;
}

/**
 * Armour class as the sheet shows it: 10 less the armour, one better with a
 * shield, adjusted for dexterity. [FAQ 7.8.2]
 */
export function armourClass(ch: Character): number {
  return 10 - armourPoints(ch) - (usesShield(ch) ? 1 : 0) + dexterityArmour(ch.abilities.dex);
}

/** Armour class against an attack from behind: no shield, no dexterity, and two worse. [FAQ 7.8.2] */
export function armourClassRear(ch: Character): number {
  return 10 - armourPoints(ch) + 2;
}

/**
 * THAC0 as the sheet shows it: the best of the character's classes at
 * their levels, less the strength bonus. [C64], [FAQ 7.8.1]
 */
export function thac0(ch: Character): number {
  return Math.min(...ch.classes.map((c, i) => classThac0(c, ch.levels[i] ?? 1))) - strength(ch).hit;
}

/** Points of damage strength adds to a blow. */
export function damageBonus(ch: Character): number {
  return strength(ch).damage;
}

/** Damage with the readied weapon, e.g. "1D8+1"; "1D2" with bare hands. */
export function damageText(ch: Character): string {
  return diceText(weaponOf(ch).damage, damageBonus(ch));
}

/**
 * Squares moved in a combat round: 12, or less in heavy armour or under a
 * heavy load, whichever holds the character back more. [FAQ 7.10],
 * [FAQ 9.2.2]
 */
export function movement(ch: Character): number {
  const armour = ch.gear?.armour ? ARMOURS[ch.gear.armour].maxMove : BASE_MOVEMENT;
  return Math.min(BASE_MOVEMENT, armour, loadMovement(ch));
}

/** Level in one class, 0 if the character does not have it. */
export function levelIn(ch: Character, id: ClassId): number {
  const at = ch.classes.indexOf(id);
  return at < 0 ? 0 : (ch.levels[at] ?? 0);
}

/** Hit points each hit die gains from constitution, for one of the character's classes. */
export function hitPointBonus(con: number, classId: ClassId): number {
  return constitutionHitPoints(con, classId === "fighter");
}

/** The word on the sheet's last line. */
export function statusText(ch: Character): string {
  return ch.status === "okay" ? "OK" : ch.status.toUpperCase();
}

/** A kind of magic at work on the character, if it is. */
export function effectOf(ch: Character, kind: string): LastingEffect | undefined {
  return ch.effects?.find((e) => e.kind === kind);
}
