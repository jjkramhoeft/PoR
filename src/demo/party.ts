import { type Looks, defaultLooks } from "../art/looks";
import type { Character } from "../rules/character";
import type { AlignmentId, ClassId } from "../rules/classes";
import { type Gender, RACES, type RaceId } from "../rules/races";

/**
 * A ready-made party of six for trying out screens without rolling anyone
 * up. Placeholder characters, not game content; nothing here is saved.
 */
type Spec = [
  name: string,
  race: RaceId,
  gender: Gender,
  classes: ClassId[],
  alignment: AlignmentId,
  scores: [str: number, int: number, wis: number, dex: number, con: number, cha: number],
  hp: number,
  hpMax: number,
  gold: number,
];

const SPECS: Spec[] = [
  ["ALDRIC", "human", "male", ["fighter"], "lawful good", [17, 10, 11, 15, 16, 12], 11, 11, 130],
  ["BRENNA", "human", "female", ["cleric"], "neutral good", [14, 11, 17, 12, 15, 14], 8, 8, 110],
  ["CORWIN", "elf", "male", ["fighter", "magic-user"], "chaotic good", [16, 17, 9, 17, 13, 11], 6, 6, 90],
  ["DESSA", "dwarf", "female", ["fighter", "thief"], "true neutral", [17, 10, 10, 16, 18, 8], 9, 9, 70],
  ["EMRYS", "human", "male", ["magic-user"], "lawful neutral", [9, 18, 13, 14, 12, 10], 4, 4, 40],
  ["FAYE", "half-elf", "female", ["cleric", "fighter"], "neutral good", [16, 12, 16, 13, 15, 15], 7, 9, 120],
];

export function demoParty(): Character[] {
  const taken: Looks[] = [];
  return SPECS.map(([name, race, gender, classes, alignment, [str, int, wis, dex, con, cha], hp, hpMax, gold]) => {
    const looks = defaultLooks(race, gender, classes, taken);
    taken.push(looks);
    return {
      name,
      race,
      gender,
      age: RACES[race].age,
      alignment,
      classes,
      levels: classes.map(() => 1),
      exp: 0,
      abilities: { str, int, wis, dex, con, cha },
      strPercent: 0,
      hp,
      hpMax,
      gold,
      status: "okay",
      ...looks,
    };
  });
}
