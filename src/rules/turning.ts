/**
 * Turning undead. [FAQ 7.12] A cleric rolls 1d20 once against the table;
 * the same roll counts against every kind of undead on the field, weakest
 * first. `T` turns without a roll and `D` destroys.
 */

/** The kinds of undead, weakest first. The game's table stops at the vampire. */
export const UNDEAD_KINDS = [
  "skeleton",
  "zombie",
  "ghoul",
  "shadow",
  "wight",
  "ghast",
  "wraith",
  "mummy",
  "spectre",
  "vampire",
] as const;
export type UndeadKind = (typeof UNDEAD_KINDS)[number];

type Cell = number | "T" | "D" | "D*" | undefined;
const _ = undefined;

/** Columns: cleric level 1 to 8, 9-13, 14 and over. */
const TABLE: Readonly<Record<UndeadKind, readonly Cell[]>> = {
  skeleton: [10, 7, 4, "T", "T", "D", "D", "D*", "D*", "D*"],
  zombie: [13, 10, 7, "T", "T", "D", "D", "D", "D*", "D*"],
  ghoul: [16, 13, 10, 4, "T", "T", "D", "D", "D", "D*"],
  shadow: [19, 16, 13, 7, 4, "T", "T", "D", "D", "D*"],
  wight: [20, 19, 16, 10, 7, 4, "T", "T", "D", "D"],
  ghast: [_, 20, 19, 13, 10, 7, 4, "T", "T", "D"],
  wraith: [_, _, 20, 16, 13, 10, 7, 4, "T", "D"],
  mummy: [_, _, _, 20, 16, 13, 10, 7, 4, "T"],
  spectre: [_, _, _, _, 20, 16, 13, 10, 7, "T"],
  vampire: [_, _, _, _, _, 20, 16, 13, 10, 4],
};

export type TurnOutcome = "none" | "turned" | "destroyed";

function cell(kind: UndeadKind, clericLevel: number): Cell {
  const col = clericLevel >= 14 ? 9 : clericLevel >= 9 ? 8 : Math.max(1, clericLevel) - 1;
  return TABLE[kind][col];
}

/** What a turning roll does to one kind of undead. */
export function turnOutcome(kind: UndeadKind, clericLevel: number, roll: number): TurnOutcome {
  const c = cell(kind, clericLevel);
  if (c === undefined) return "none";
  if (c === "T") return "turned";
  if (c === "D" || c === "D*") return "destroyed";
  return roll >= c ? "turned" : "none";
}

/** True where the table says 6+1d6 undead are affected instead of 1d12. */
export function turnsMany(kind: UndeadKind, clericLevel: number): boolean {
  return cell(kind, clericLevel) === "D*";
}
