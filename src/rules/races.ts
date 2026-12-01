import { ABILITY_IDS, ABILITY_MAX, ABILITY_MIN, type Abilities, type AbilityId } from "./abilities";
import type { ClassId } from "./classes";

/** The six races, in the order the race menu lists them. [C64] */
export const RACE_IDS = ["dwarf", "elf", "gnome", "half-elf", "halfling", "human"] as const;
export type RaceId = (typeof RACE_IDS)[number];

export type Gender = "male" | "female";
export const GENDERS: readonly Gender[] = ["male", "female"];

type Range = readonly [min: number, max: number];

export interface RaceDef {
  name: string;
  /**
   * Age of a new character. [C64]: every new character of a race had this
   * age whatever its class. It is the first year of the AD&D "mature" age
   * band, which is where `MATURE` below comes from.
   */
  age: number;
  /** Added to the rolled scores. [AD&D]; the C64 averages and caps fit. */
  adjust: Partial<Record<AbilityId, number>>;
  /** Lowest and highest score after adjustment, where it differs from 3-18. [AD&D]; the C64 caps seen fit. */
  limits: Partial<Record<AbilityId, Range>>;
  /** Highest strength of a female character. [AD&D]; seen on the C64 for dwarf, elf and gnome. */
  femaleStrength: number;
  /** Highest exceptional strength (1-100) of a fighter with 18, by gender. 0: none. [AD&D], not checked. */
  maxPercent: Readonly<Record<Gender, number>>;
  /** Class combinations on offer, in menu order. [C64] */
  classes: readonly (readonly ClassId[])[];
  /** True for the short races, whose combat icon starts small. */
  small: boolean;
}

const F: ClassId = "fighter";
const M: ClassId = "magic-user";
const T: ClassId = "thief";
const CL: ClassId = "cleric";
const SHORT_FOLK: readonly (readonly ClassId[])[] = [[F], [T], [F, T]];

export const RACES: Readonly<Record<RaceId, RaceDef>> = {
  dwarf: {
    name: "DWARF",
    age: 51,
    adjust: { con: 1, cha: -1 },
    limits: { str: [8, 18], dex: [3, 17], con: [12, 19], cha: [3, 16] },
    femaleStrength: 17,
    maxPercent: { male: 99, female: 0 },
    classes: SHORT_FOLK,
    small: true,
  },
  elf: {
    name: "ELF",
    age: 176,
    adjust: { dex: 1, con: -1 },
    limits: { int: [8, 18], dex: [7, 19], con: [6, 18], cha: [8, 18] },
    femaleStrength: 16,
    maxPercent: { male: 75, female: 0 },
    classes: [[F], [M], [T], [F, M], [F, T], [F, M, T], [M, T]],
    small: false,
  },
  gnome: {
    name: "GNOME",
    age: 91,
    adjust: {},
    limits: { str: [6, 18], int: [7, 18], con: [8, 18] },
    femaleStrength: 15,
    maxPercent: { male: 50, female: 0 },
    classes: SHORT_FOLK,
    small: true,
  },
  "half-elf": {
    name: "HALF-ELF",
    age: 41,
    adjust: {},
    limits: { int: [4, 18], dex: [6, 18], con: [6, 18] },
    femaleStrength: 17,
    maxPercent: { male: 90, female: 0 },
    classes: [[CL], [F], [M], [T], [CL, F], [CL, F, M], [CL, M], [F, M], [F, T], [F, M, T], [M, T]],
    small: false,
  },
  halfling: {
    name: "HALFLING",
    age: 34,
    adjust: { str: -1, dex: 1 },
    limits: { str: [6, 17], int: [6, 18], wis: [3, 17], dex: [8, 18], con: [10, 19] },
    femaleStrength: 14,
    maxPercent: { male: 0, female: 0 },
    classes: SHORT_FOLK,
    small: true,
  },
  human: {
    name: "HUMAN",
    age: 21,
    adjust: {},
    limits: {},
    femaleStrength: 18,
    maxPercent: { male: 100, female: 50 },
    classes: [[CL], [F], [M], [T]],
    small: false,
  },
};

/**
 * What a "mature" character's age adds to the rolled scores. [C64], inferred:
 * strength and constitution averaged one point above the other four scores
 * for every race, and showed 18 about four times as often.
 */
export const MATURE: Partial<Record<AbilityId, number>> = { str: 1, con: 1 };

/** The lowest and highest value a score may have for a race and gender. */
export function abilityRange(race: RaceId, gender: Gender, ability: AbilityId): Range {
  const def = RACES[race];
  const [min, max] = def.limits[ability] ?? [ABILITY_MIN, ABILITY_MAX];
  if (ability === "str" && gender === "female") return [min, Math.min(max, def.femaleStrength)];
  return [min, max];
}

/** Rolled scores with age and race adjustments, held inside the race's limits. */
export function adjustAbilities(rolled: Abilities, race: RaceId, gender: Gender): Abilities {
  const out = { ...rolled };
  for (const id of ABILITY_IDS) {
    const [min, max] = abilityRange(race, gender, id);
    const value = rolled[id] + (MATURE[id] ?? 0) + (RACES[race].adjust[id] ?? 0);
    out[id] = Math.min(max, Math.max(min, value));
  }
  return out;
}
