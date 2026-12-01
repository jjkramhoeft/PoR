import type { Character } from "./character";
import type { ClassId } from "./classes";

/**
 * Saving throws. [FAQ 7.9.3] Roll 1d20: a 1 always fails and a 20 always
 * succeeds; otherwise the roll, with its modifiers, has to reach the base
 * number for the class and level.
 */

/** The five columns of the table, in the order monsters store them. */
export const SAVE_KINDS = ["death", "wand", "petrify", "breath", "spell"] as const;
export type SaveKind = (typeof SAVE_KINDS)[number];
/** Base numbers for paralysis/poison/death, rod/staff/wand, petrification, breath and spell. */
export type Saves = readonly [number, number, number, number, number];

/** Rows of [highest level of the band, death, petrify, wand, breath, spell], as the table is printed. */
const TABLE: Readonly<Record<ClassId, readonly (readonly number[])[]>> = {
  cleric: [
    [3, 10, 13, 14, 16, 15],
    [6, 9, 12, 13, 15, 14],
    [9, 7, 10, 11, 13, 12],
    [99, 6, 9, 10, 12, 11],
  ],
  fighter: [
    [0, 16, 17, 18, 20, 19],
    [2, 14, 15, 16, 17, 17],
    [4, 13, 14, 15, 16, 16],
    [6, 11, 12, 13, 13, 14],
    [8, 10, 11, 12, 12, 13],
    [99, 8, 9, 10, 9, 11],
  ],
  "magic-user": [
    [5, 14, 13, 11, 15, 12],
    [99, 13, 11, 9, 13, 10],
  ],
  thief: [
    [4, 13, 12, 14, 16, 15],
    [8, 12, 11, 12, 15, 13],
    [99, 11, 10, 10, 14, 11],
  ],
};

/** The base saving throws of a class at a level. */
export function classSaves(cls: ClassId, level: number): Saves {
  const row = TABLE[cls].find((r) => level <= r[0]!)!;
  // The table prints petrification before wands; monsters store wands first.
  return [row[1]!, row[3]!, row[2]!, row[4]!, row[5]!];
}

/** A character's base saving throws: the best of its classes in each column. */
export function characterSaves(ch: Character): Saves {
  const all = ch.classes.map((c, i) => classSaves(c, ch.levels[i] ?? 1));
  return [0, 1, 2, 3, 4].map((k) => Math.min(...all.map((s) => s[k]!))) as unknown as Saves;
}

/**
 * What a character's race adds to a saving throw: dwarves, gnomes and
 * halflings gain a point per 3.5 of constitution against wands and spells,
 * dwarves and halflings also against poison (which covers the whole of
 * that column, as in the original). [FAQ 7.9.3]
 */
export function raceSaveBonus(ch: Character, kind: SaveKind): number {
  const hardy = ch.race === "dwarf" || ch.race === "gnome" || ch.race === "halfling";
  if (!hardy) return 0;
  const bonus = Math.floor(ch.abilities.con / 3.5);
  if (kind === "wand" || kind === "spell") return bonus;
  if (kind === "death" && ch.race !== "gnome") return bonus;
  return 0;
}

/** Whether a saving throw succeeds. */
export function savePasses(roll: number, base: number, modifier = 0): boolean {
  if (roll <= 1) return false;
  if (roll >= 20) return true;
  return roll + modifier >= base;
}

/**
 * The chance, in hundredths, that sleep and charm slide off a character:
 * 90 for elves and 30 for half-elves. [FAQ 7.6]
 */
export function charmResistance(ch: Character): number {
  if (ch.race === "elf") return 90;
  if (ch.race === "half-elf") return 30;
  return 0;
}
