import { type Dice, dice } from "./dice";

/**
 * What a character fights with and wears: the weapons, missile weapons and
 * armour of the arms shop, with their figures from [FAQ 9.2.1] and
 * [FAQ 9.2.2]. The names and prices are the C64 shop's. [C64]
 * `shop-buy.png` Weights are in coins, prices in gold.
 */

export interface WeaponDef {
  name: string;
  hands: 1 | 2;
  /** Damage against small and medium opponents. */
  damage: Dice;
  /** Damage against large opponents. */
  damageLarge: Dice;
  weight: number;
  value: number;
  /** True for the weapons a thief can backstab with: club, dagger, one-handed swords. [FAQ 7.7.4] */
  backstab?: boolean;
  /** True for bashing weapons; the others pierce or slash, which some monsters take half from. [FAQ 9.2.1] */
  blunt?: boolean;
}

/** Bare hands, as the sheet of an unarmed character shows them. [C64] */
export const FISTS: WeaponDef = { name: "", hands: 1, damage: dice(1, 2), damageLarge: dice(1, 2), weight: 0, value: 0 };

/** A weapon row: name, hands, damage, damage against the large, weight, price, and whether it bashes or backstabs. */
function w(
  name: string,
  hands: 1 | 2,
  damage: Dice,
  damageLarge: Dice,
  weight: number,
  value: number,
  kind: "" | "blunt" | "backstab" | "blunt backstab" = "",
): WeaponDef {
  const def: WeaponDef = { name, hands, damage, damageLarge, weight, value };
  if (kind.includes("blunt")) def.blunt = true;
  if (kind.includes("backstab")) def.backstab = true;
  return def;
}

const weapons = {
  "battle-axe": w("BATTLE AXE", 1, dice(1, 8), dice(1, 8), 75, 5),
  "hand-axe": w("HAND AXE", 1, dice(1, 6), dice(1, 4), 50, 1),
  bardiche: w("BARDICHE", 2, dice(2, 4), dice(3, 4), 125, 7),
  "bec-de-corbin": w("BEC DE CORBIN", 2, dice(1, 8), dice(1, 6), 100, 6),
  "bill-guisarme": w("BILL-GUISARME", 2, dice(2, 4), dice(1, 10), 150, 6),
  "bo-stick": w("BO STICK", 1, dice(1, 6), dice(1, 3), 15, 1, "blunt"),
  club: w("CLUB", 1, dice(1, 6), dice(1, 3), 30, 1, "blunt backstab"),
  dagger: w("DAGGER", 1, dice(1, 4), dice(1, 3), 10, 2, "backstab"),
  fauchard: w("FAUCHARD", 2, dice(1, 6), dice(1, 8), 60, 3),
  "fauchard-fork": w("FAUCHARD-FORK", 2, dice(1, 8), dice(1, 10), 80, 8),
  flail: w("FLAIL", 1, dice(1, 6, 1), dice(2, 4), 150, 3, "blunt"),
  "military-fork": w("MILITARY FORK", 2, dice(1, 8), dice(2, 4), 75, 4),
  glaive: w("GLAIVE", 2, dice(1, 6), dice(1, 10), 75, 6),
  "glaive-guisarme": w("GLAIVE-GUISARME", 2, dice(2, 4), dice(2, 6), 100, 10),
  guisarme: w("GUISARME", 2, dice(2, 4), dice(1, 8), 80, 5),
  "guisarme-voulge": w("GUISARME-VOULGE", 2, dice(2, 4), dice(2, 4), 150, 7),
  halberd: w("HALBERD", 2, dice(1, 10), dice(2, 6), 175, 9),
  "lucern-hammer": w("LUCERN HAMMER", 2, dice(2, 4), dice(1, 6), 150, 7),
  hammer: w("HAMMER", 1, dice(1, 4, 1), dice(1, 4), 50, 1, "blunt"),
  "jo-stick": w("JO STICK", 1, dice(1, 6), dice(1, 4), 40, 1, "blunt"),
  mace: w("MACE", 1, dice(1, 6, 1), dice(1, 6), 100, 8, "blunt"),
  "morning-star": w("MORNING STAR", 1, dice(2, 4), dice(1, 6, 1), 125, 5, "blunt"),
  partisan: w("PARTISAN", 2, dice(1, 6), dice(1, 6, 1), 80, 10),
  "military-pick": w("MILITARY PICK", 1, dice(1, 6, 1), dice(2, 4), 60, 8),
  "awl-pike": w("AWL PIKE", 2, dice(1, 6), dice(1, 12), 80, 3),
  ranseur: w("RANSEUR", 2, dice(2, 4), dice(2, 4), 50, 4),
  scimitar: w("SCIMITAR", 1, dice(1, 8), dice(1, 8), 40, 15),
  spear: w("SPEAR", 2, dice(1, 6), dice(1, 8), 50, 1),
  spetum: w("SPETUM", 2, dice(1, 6, 1), dice(2, 6), 50, 3),
  "quarter-staff": w("QUARTER STAFF", 2, dice(1, 6), dice(1, 6), 50, 1, "blunt"),
  "bastard-sword": w("BASTARD SWORD", 2, dice(2, 4), dice(2, 8), 100, 25),
  "broad-sword": w("BROAD SWORD", 1, dice(2, 4), dice(1, 6, 1), 75, 10, "backstab"),
  "long-sword": w("LONG SWORD", 1, dice(1, 8), dice(1, 12), 60, 15, "backstab"),
  "short-sword": w("SHORT SWORD", 1, dice(1, 6), dice(1, 8), 35, 8, "backstab"),
  "two-handed-sword": w("TWO-HANDED SWORD", 2, dice(1, 10), dice(3, 6), 250, 30),
  trident: w("TRIDENT", 1, dice(1, 6, 1), dice(3, 4), 50, 4),
  voulge: w("VOULGE", 2, dice(2, 4), dice(2, 4), 125, 2),
} as const satisfies Record<string, WeaponDef>;
export type WeaponId = keyof typeof weapons;
export const WEAPONS: Readonly<Record<WeaponId, WeaponDef>> = weapons;

export interface ArmourDef {
  name: string;
  /** Points of armour class the armour takes off 10. */
  ac: number;
  /** Highest movement while wearing it. */
  maxMove: number;
  weight: number;
  value: number;
  /** True for armour a thief can backstab in. [FAQ 7.7.4] */
  light?: boolean;
}

const armours = {
  leather: { name: "LEATHER ARMOR", ac: 2, maxMove: 12, weight: 150, value: 5, light: true },
  padded: { name: "PADDED ARMOR", ac: 2, maxMove: 12, weight: 100, value: 4 },
  "studded-leather": { name: "STUDDED LEATHER ARMOR", ac: 3, maxMove: 9, weight: 200, value: 15 },
  "ring-mail": { name: "RING MAIL", ac: 3, maxMove: 9, weight: 250, value: 30 },
  "scale-mail": { name: "SCALE MAIL", ac: 4, maxMove: 6, weight: 400, value: 45 },
  "chain-mail": { name: "CHAIN MAIL", ac: 5, maxMove: 9, weight: 300, value: 75 },
  "splint-mail": { name: "SPLINT MAIL", ac: 6, maxMove: 6, weight: 400, value: 80 },
  "banded-mail": { name: "BANDED MAIL", ac: 6, maxMove: 9, weight: 350, value: 90 },
  "plate-mail": { name: "PLATE MAIL", ac: 7, maxMove: 6, weight: 450, value: 400 },
} as const satisfies Record<string, ArmourDef>;
export type ArmourId = keyof typeof armours;
export const ARMOURS: Readonly<Record<ArmourId, ArmourDef>> = armours;

/** What a missile weapon is loaded with. Slings find their own stones; darts and javelins are thrown themselves. */
export type Ammunition = "arrow" | "quarrel" | "none" | "self";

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
  ammunition: Ammunition;
  weight: number;
  value: number;
  blunt?: boolean;
}

const arrow = { damage: dice(1, 6), damageLarge: dice(1, 6), ammunition: "arrow" } as const;
const missiles = {
  "composite-long-bow": { name: "COMPOSITE LONG BOW", ...arrow, ranges: [7, 14, 21], rate: 2, launcher: true, aimed: true, weight: 80, value: 100 },
  "composite-short-bow": { name: "COMPOSITE SHORT BOW", ...arrow, ranges: [6, 12, 18], rate: 2, launcher: true, aimed: true, weight: 50, value: 75 },
  "long-bow": { name: "LONG BOW", ...arrow, ranges: [7, 14, 21], rate: 2, launcher: true, aimed: true, weight: 100, value: 60 },
  "short-bow": { name: "SHORT BOW", ...arrow, ranges: [5, 10, 15], rate: 2, launcher: true, aimed: true, weight: 50, value: 15 },
  "light-crossbow": { name: "LIGHT CROSSBOW", damage: dice(1, 4), damageLarge: dice(1, 4), ammunition: "quarrel", ranges: [6, 12, 18], rate: 1, launcher: true, aimed: true, weight: 50, value: 12 },
  sling: { name: "SLING", damage: dice(1, 4, 1), damageLarge: dice(1, 6, 1), ammunition: "none", ranges: [6, 12, 20], rate: 1, launcher: true, aimed: true, weight: 2, value: 1, blunt: true },
  dart: { name: "DART", damage: dice(1, 3), damageLarge: dice(1, 2), ammunition: "self", ranges: [1, 2, 5], rate: 3, launcher: false, aimed: false, weight: 1, value: 1 },
  javelin: { name: "JAVELIN", damage: dice(1, 6), damageLarge: dice(1, 6), ammunition: "self", ranges: [2, 4, 6], rate: 1, launcher: false, aimed: true, weight: 10, value: 1 },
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
 * What a character has readied: a hand weapon and something to shoot are
 * both kept at hand, since readying is free in a fight anyway. [Decision],
 * [FAQ 7.11.3] For a character with a pack this is worked out from the
 * things marked as readied in it (`rules/money.ts`); practice fights and
 * tests may set it directly.
 */
export interface Gear {
  weapon?: WeaponId;
  armour?: ArmourId;
  shield?: boolean;
  missile?: MissileId;
  /** Arrows, quarrels, stones or darts left. */
  ammo?: number;
  /** True if this was worked out from the pack, whose things already count towards the load. */
  packed?: boolean;
}

/** Movement of a character who carries no more than its strength allows. [FAQ 7.10] */
export const BASE_MOVEMENT = 12;
