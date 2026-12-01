import type { AbilityId } from "./abilities";

/** The four classes, in the order the class menu lists them. */
export const CLASS_IDS = ["cleric", "fighter", "magic-user", "thief"] as const;
export type ClassId = (typeof CLASS_IDS)[number];

/** The nine alignments, in the order the alignment menu lists them. [C64] */
export const ALIGNMENT_IDS = [
  "lawful good",
  "lawful neutral",
  "lawful evil",
  "neutral good",
  "true neutral",
  "neutral evil",
  "chaotic good",
  "chaotic neutral",
  "chaotic evil",
] as const;
export type AlignmentId = (typeof ALIGNMENT_IDS)[number];

export interface ClassDef {
  name: string;
  /** Sides of the hit die. */
  hitDie: number;
  /** THAC0 at level 1, before strength. [C64]: 20 for clerics and fighters, 21 for magic-users and thieves. */
  thac0: number;
  /** Starting gold: `count` dice of `sides`, times ten. [AD&D]; every C64 figure seen fits. */
  gold: { count: number; sides: number };
  /**
   * Lowest scores the class accepts. A roll below them hides the class.
   * [FAQ 7.7]: 9 in the prime score and nothing else; the tabletop game's
   * other minimums are not enforced.
   */
  minimums: Partial<Record<AbilityId, number>>;
  /** Alignments the class may not take. [C64] */
  barred: readonly AlignmentId[];
  /** True if the class casts spells. */
  caster: boolean;
}

export const CLASSES: Readonly<Record<ClassId, ClassDef>> = {
  cleric: {
    name: "CLERIC",
    hitDie: 8,
    thac0: 20,
    gold: { count: 3, sides: 6 },
    minimums: { wis: 9 },
    barred: ["true neutral"],
    caster: true,
  },
  fighter: {
    name: "FIGHTER",
    hitDie: 10,
    thac0: 20,
    gold: { count: 5, sides: 4 },
    minimums: { str: 9 },
    barred: [],
    caster: false,
  },
  "magic-user": {
    name: "MAGIC-USER",
    hitDie: 4,
    thac0: 21,
    gold: { count: 2, sides: 4 },
    minimums: { int: 9 },
    barred: [],
    caster: true,
  },
  thief: {
    name: "THIEF",
    hitDie: 6,
    thac0: 21,
    gold: { count: 2, sides: 6 },
    minimums: { dex: 9 },
    barred: ["lawful good", "chaotic good"],
    caster: false,
  },
};

/** "FIGHTER/MAGIC-USER" for a multi-class character. */
export function classLabel(classes: readonly ClassId[]): string {
  return classes.map((c) => CLASSES[c].name).join("/");
}

/** The alignments open to a class combination: those none of its classes bars. */
export function alignmentOptions(classes: readonly ClassId[]): AlignmentId[] {
  return ALIGNMENT_IDS.filter((a) => classes.every((c) => !CLASSES[c].barred.includes(a)));
}
