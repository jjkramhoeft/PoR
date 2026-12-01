import { type Looks, defaultLooks } from "../art/looks";
import type { Rng } from "../core/rng";
import { ABILITY_IDS, type Abilities, type AbilityId } from "./abilities";
import { type Character, hitPointBonus } from "./character";
import { type AlignmentId, CLASSES, type ClassId } from "./classes";
import { type Gender, RACES, type RaceId, adjustAbilities } from "./races";

/**
 * Rolling up a new character, in the order of the C64 game: race, gender,
 * ability scores, then a class the scores qualify for, alignment and name.
 */

/** How many times 3d6 is rolled for a score; the best roll counts. */
export const ROLLS_PER_ABILITY = 6;

/**
 * One raw ability score: the best of six rolls of 3d6. [C64], inferred from
 * about 2,700 scores read off the roll screen: they average 14.2 and show 18
 * one time in forty, which this method gives and "best three of six dice"
 * does not.
 */
export function rollAbility(rng: Rng): number {
  let best = 0;
  for (let i = 0; i < ROLLS_PER_ABILITY; i++) best = Math.max(best, rng.roll(3, 6));
  return best;
}

/** The six scores of the roll screen, with age and race already counted in. */
export function rollAbilities(race: RaceId, gender: Gender, rng: Rng): Abilities {
  const rolled = {} as Abilities;
  for (const id of ABILITY_IDS) rolled[id] = rollAbility(rng);
  return adjustAbilities(rolled, race, gender);
}

function qualifies(abilities: Abilities, classId: ClassId): boolean {
  const mins = CLASSES[classId].minimums;
  return (Object.keys(mins) as AbilityId[]).every((id) => abilities[id] >= mins[id]!);
}

/** The class combinations a race offers for these scores, in menu order. */
export function classOptions(race: RaceId, abilities: Abilities): ClassId[][] {
  return RACES[race].classes.filter((combo) => combo.every((c) => qualifies(abilities, c))).map((combo) => [...combo]);
}

/**
 * Exceptional strength for a fighter with 18: a d100 held to the race's and
 * gender's limit. Anyone else gets 0.
 */
export function rollStrengthPercent(race: RaceId, gender: Gender, classes: readonly ClassId[], str: number, rng: Rng): number {
  const max = RACES[race].maxPercent[gender];
  if (str !== 18 || max === 0 || !classes.includes("fighter")) return 0;
  return Math.min(max, rng.int(1, 100));
}

/**
 * One first-level hit die. [C64]: no new character rolled low: fighters'
 * dice came up 9 or 10, clerics' 7 or 8, thieves' 5 or 6 and magic-users'
 * always 4, so a roll is raised to one below the die's top, and never
 * below 4.
 */
export function rollFirstHitDie(sides: number, rng: Rng): number {
  return Math.max(rng.int(1, sides), sides - 1, 4);
}

/**
 * Hit points of a new character: each class rolls its die and adds its
 * constitution bonus; a multi-class character gets the average, rounded
 * down. The averaging is [M]; the C64's cleric/fighters came out a point or
 * two lower than this, which is not understood yet.
 */
export function rollHitPoints(classes: readonly ClassId[], con: number, rng: Rng): number {
  let total = 0;
  for (const c of classes) total += rollFirstHitDie(CLASSES[c].hitDie, rng) + hitPointBonus(con, c);
  return Math.max(1, Math.floor(total / classes.length));
}

/**
 * Starting gold: the dice of the richest class, times ten. Which class a
 * multi-class character rolls as was not established; the richest fits
 * every figure seen.
 */
export function rollGold(classes: readonly ClassId[], rng: Rng): number {
  const dice = classes
    .map((c) => CLASSES[c].gold)
    .reduce((best, d) => (d.count * d.sides > best.count * best.sides ? d : best));
  return rng.roll(dice.count, dice.sides) * 10;
}

/** The choices made on the creation screens. */
export interface Draft {
  race: RaceId;
  gender: Gender;
  abilities: Abilities;
  classes: ClassId[];
  alignment: AlignmentId;
  name: string;
}

/** Turn a finished draft into a level-1 character. `taken` are the looks of the characters it should differ from. */
export function createCharacter(draft: Draft, rng: Rng, taken: readonly Looks[] = []): Character {
  const hp = rollHitPoints(draft.classes, draft.abilities.con, rng);
  const looks = defaultLooks(draft.race, draft.gender, draft.classes, taken);
  return {
    name: draft.name,
    race: draft.race,
    gender: draft.gender,
    age: RACES[draft.race].age,
    alignment: draft.alignment,
    classes: [...draft.classes],
    levels: draft.classes.map(() => 1),
    exp: 0,
    abilities: { ...draft.abilities },
    strPercent: rollStrengthPercent(draft.race, draft.gender, draft.classes, draft.abilities.str, rng),
    hp,
    hpMax: hp,
    gold: rollGold(draft.classes, rng),
    status: "okay",
    portrait: looks.portrait,
    icon: looks.icon,
  };
}
