/**
 * The six ability scores and what they do to a character's numbers.
 *
 * [C64] was read off character sheets in the C64 game
 * (`docs/spec/characters.md`), [AD&D] is the first-edition table the game is
 * built on, used where nothing was observed.
 */
export const ABILITY_IDS = ["str", "int", "wis", "dex", "con", "cha"] as const;
export type AbilityId = (typeof ABILITY_IDS)[number];
export type Abilities = Record<AbilityId, number>;

/** Labels of the character sheet. */
export const ABILITY_SHORT: Readonly<Record<AbilityId, string>> = {
  str: "STR",
  int: "INT",
  wis: "WIS",
  dex: "DEX",
  con: "CON",
  cha: "CHR",
};

/** Labels of the roll screen. */
export const ABILITY_NAMES: Readonly<Record<AbilityId, string>> = {
  str: "STRENGTH",
  int: "INTELLIGENCE",
  wis: "WISDOM",
  dex: "DEXTERITY",
  con: "CONSTITUTION",
  cha: "CHARISMA",
};

export const ABILITY_MIN = 3;
export const ABILITY_MAX = 18;

export interface StrengthBonus {
  hit: number;
  damage: number;
}

/**
 * To-hit and damage adjustment for strength. `percent` is the exceptional
 * strength of a fighter with 18 (1-100, where 100 prints as "00"); 0 means
 * none. [C64] for 16, 17 and 18, [AD&D] for the rest.
 */
export function strengthBonus(str: number, percent = 0): StrengthBonus {
  if (str <= 3) return { hit: -3, damage: -1 };
  if (str <= 5) return { hit: -2, damage: -1 };
  if (str <= 7) return { hit: -1, damage: 0 };
  if (str <= 15) return { hit: 0, damage: 0 };
  if (str === 16) return { hit: 0, damage: 1 };
  if (str === 17) return { hit: 1, damage: 1 };
  if (percent <= 0) return { hit: 1, damage: 2 };
  if (percent <= 50) return { hit: 1, damage: 3 };
  if (percent <= 75) return { hit: 2, damage: 3 };
  if (percent <= 90) return { hit: 2, damage: 4 };
  if (percent <= 99) return { hit: 2, damage: 5 };
  return { hit: 3, damage: 6 };
}

/**
 * Strength as the sheet prints it: "17", "18", "18(42)" or "18(5)", with no
 * leading zero. [C64] 100 is shown as "18(00)", which has not been seen.
 */
export function strengthText(str: number, percent = 0): string {
  if (str !== 18 || percent <= 0) return String(str);
  return `18(${percent >= 100 ? "00" : percent})`;
}

/**
 * Armour class adjustment for dexterity (negative is better).
 * [C64]: 11-13 gave AC 10, 14 and 15 gave 9, 16 gave 8, 17 gave 7, 18 gave 6.
 * The step at 14 is one point earlier than the AD&D table. An elf's 19 gave
 * 6 as well. Below 7: [AD&D].
 */
export function dexterityArmour(dex: number): number {
  if (dex <= 3) return 4;
  if (dex <= 6) return 7 - dex;
  if (dex <= 13) return 0;
  if (dex <= 15) return -1;
  return Math.max(-4, 14 - dex);
}

/**
 * The "React/Miss" adjustment for dexterity, added to the initiative roll.
 * [FAQ 7.5.4]
 */
export function dexterityReaction(dex: number): number {
  if (dex <= 3) return -3;
  if (dex <= 5) return dex - 6;
  if (dex <= 15) return 0;
  if (dex <= 17) return dex - 15;
  return 3;
}

/**
 * The reaction adjustment for charisma, added to a parley's score for the
 * character who speaks. Scores over 18 help no further. [FAQ 7.5.6]
 */
export function charismaReaction(cha: number): number {
  if (cha <= 3) return 0;
  if (cha <= 7) return (cha - 3) * 5;
  if (cha <= 12) return 25;
  if (cha <= 15) return 30 + (cha - 13) * 5;
  if (cha === 16) return 50;
  if (cha === 17) return 55;
  return 60;
}

/**
 * Hit points added to every hit die for constitution. Only fighters gain
 * more than +2. [C64] for 15-18, [AD&D] below.
 */
export function constitutionHitPoints(con: number, fighter: boolean): number {
  if (con <= 3) return -2;
  if (con <= 6) return -1;
  if (con <= 14) return 0;
  if (con === 15) return 1;
  if (con === 16 || !fighter) return 2;
  return con - 14;
}
