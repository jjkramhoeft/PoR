import { type Dice, dice } from "./dice";

/**
 * What a character fights with and wears. Only what combat needs so far: the
 * melee weapons and armour a starting party buys, from [FAQ 9.2.1] and
 * [FAQ 9.2.2]. Weights, prices, missiles and the item list come with the
 * shops and the treasure screen.
 */

export interface WeaponDef {
  name: string;
  hands: 1 | 2;
  /** Damage against small and medium opponents. */
  damage: Dice;
  /** Damage against large opponents. */
  damageLarge: Dice;
  /** True for the weapons a thief can backstab with: club, dagger, one-handed swords. [FAQ 7.7.4] */
  backstab?: boolean;
  /** True for bashing weapons; the others pierce or slash, which some monsters take half from. [FAQ 9.2.1] */
  blunt?: boolean;
}

/** Bare hands, as the sheet of an unarmed character shows them. [C64] */
export const FISTS: WeaponDef = { name: "", hands: 1, damage: dice(1, 2), damageLarge: dice(1, 2) };

const weapons = {
  "battle-axe": { name: "BATTLE AXE", hands: 1, damage: dice(1, 8), damageLarge: dice(1, 8) },
  club: { name: "CLUB", hands: 1, damage: dice(1, 6), damageLarge: dice(1, 3), backstab: true, blunt: true },
  dagger: { name: "DAGGER", hands: 1, damage: dice(1, 4), damageLarge: dice(1, 3), backstab: true },
  hammer: { name: "HAMMER", hands: 1, damage: dice(1, 4, 1), damageLarge: dice(1, 4), blunt: true },
  mace: { name: "MACE", hands: 1, damage: dice(1, 6, 1), damageLarge: dice(1, 6), blunt: true },
  "quarter-staff": { name: "QUARTER STAFF", hands: 2, damage: dice(1, 6), damageLarge: dice(1, 6), blunt: true },
  "broad-sword": { name: "BROAD SWORD", hands: 1, damage: dice(2, 4), damageLarge: dice(1, 6, 1), backstab: true },
  "long-sword": { name: "LONG SWORD", hands: 1, damage: dice(1, 8), damageLarge: dice(1, 12), backstab: true },
  "short-sword": { name: "SHORT SWORD", hands: 1, damage: dice(1, 6), damageLarge: dice(1, 8), backstab: true },
  "two-handed-sword": { name: "TWO-HANDED SWORD", hands: 2, damage: dice(1, 10), damageLarge: dice(3, 6) },
} as const satisfies Record<string, WeaponDef>;
export type WeaponId = keyof typeof weapons;
export const WEAPONS: Readonly<Record<WeaponId, WeaponDef>> = weapons;

export interface ArmourDef {
  name: string;
  /** Points of armour class the armour takes off 10. */
  ac: number;
  /** Highest movement while wearing it. */
  maxMove: number;
  /** True for armour a thief can backstab in. [FAQ 7.7.4] */
  light?: boolean;
}

const armours = {
  leather: { name: "LEATHER ARMOR", ac: 2, maxMove: 12, light: true },
  padded: { name: "PADDED ARMOR", ac: 2, maxMove: 12 },
  "studded-leather": { name: "STUDDED LEATHER", ac: 3, maxMove: 9 },
  "ring-mail": { name: "RING MAIL", ac: 3, maxMove: 9 },
  "scale-mail": { name: "SCALE MAIL", ac: 4, maxMove: 6 },
  "chain-mail": { name: "CHAIN MAIL", ac: 5, maxMove: 9 },
  "splint-mail": { name: "SPLINT MAIL", ac: 6, maxMove: 6 },
  "banded-mail": { name: "BANDED MAIL", ac: 6, maxMove: 9 },
  "plate-mail": { name: "PLATE MAIL", ac: 7, maxMove: 6 },
} as const satisfies Record<string, ArmourDef>;
export type ArmourId = keyof typeof armours;
export const ARMOURS: Readonly<Record<ArmourId, ArmourDef>> = armours;

/**
 * What a character shoots or throws. [FAQ 9.2.1] A bow, crossbow or sling
 * is a launcher: it cannot be used with an enemy alongside. [FAQ 7.8.1]
 */
export interface MissileDef {
  name: string;
  /** Damage of the arrow, quarrel, stone or thrown weapon itself. */
  damage: Dice;
  damageLarge: Dice;
  /** The farthest square of short, medium and long range. */
  ranges: readonly [number, number, number];
  /** Missiles in a round. */
  rate: number;
  launcher: boolean;
  /** True where dexterity adjusts the chance to hit: launchers and javelins, not darts. [FAQ 7.5.4] */
  aimed: boolean;
  blunt?: boolean;
}

const arrow = { damage: dice(1, 6), damageLarge: dice(1, 6) };
const missiles = {
  "composite-long-bow": { name: "COMPOSITE LONG BOW", ...arrow, ranges: [7, 14, 21], rate: 2, launcher: true, aimed: true },
  "composite-short-bow": { name: "COMPOSITE SHORT BOW", ...arrow, ranges: [6, 12, 18], rate: 2, launcher: true, aimed: true },
  "long-bow": { name: "LONG BOW", ...arrow, ranges: [7, 14, 21], rate: 2, launcher: true, aimed: true },
  "short-bow": { name: "SHORT BOW", ...arrow, ranges: [5, 10, 15], rate: 2, launcher: true, aimed: true },
  "light-crossbow": { name: "LIGHT CROSSBOW", damage: dice(1, 4), damageLarge: dice(1, 4), ranges: [6, 12, 18], rate: 1, launcher: true, aimed: true },
  sling: { name: "SLING", damage: dice(1, 4, 1), damageLarge: dice(1, 6, 1), ranges: [6, 12, 20], rate: 1, launcher: true, aimed: true, blunt: true },
  dart: { name: "DART", damage: dice(1, 3), damageLarge: dice(1, 2), ranges: [1, 2, 5], rate: 3, launcher: false, aimed: false },
  javelin: { name: "JAVELIN", damage: dice(1, 6), damageLarge: dice(1, 6), ranges: [2, 4, 6], rate: 1, launcher: false, aimed: true },
} as const satisfies Record<string, MissileDef>;
export type MissileId = keyof typeof missiles;
export const MISSILES: Readonly<Record<MissileId, MissileDef>> = missiles;

/**
 * Added to THAC0 for the distance of a shot: nothing at short range, 2 at
 * medium and 5 at long. Undefined if the target is out of range. [FAQ 7.8.1]
 */
export function rangePenalty(missile: MissileDef, squares: number): number | undefined {
  if (squares <= missile.ranges[0]) return 0;
  if (squares <= missile.ranges[1]) return 2;
  if (squares <= missile.ranges[2]) return 5;
  return undefined;
}

/**
 * What a character has readied. A stand-in for the item list that comes
 * with the shops: a hand weapon and something to shoot are both kept at
 * hand, since readying is free in a fight anyway. [Decision], [FAQ 7.11.3]
 */
export interface Gear {
  weapon?: WeaponId;
  armour?: ArmourId;
  shield?: boolean;
  missile?: MissileId;
  /** Arrows, quarrels, stones or darts left. */
  ammo?: number;
}

/** Movement of a character who carries no more than its strength allows. [FAQ 7.10] */
export const BASE_MOVEMENT = 12;
