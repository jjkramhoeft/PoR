import { type Dice, dice } from "./dice";
import type { MissileId } from "./items";
import type { Coins, ItemId } from "./money";
import type { Saves } from "./saves";
import type { SpellId } from "./spells";
import type { UndeadKind } from "./turning";

/**
 * What a monster is, as the bestiary's heading names it. It decides which
 * spells take hold: Hold Person and Charm Person work on people, Animate
 * Dead on people who are not "monstrous humanoids". [FAQ 8.2.2], [FAQ 8.2.3]
 */
export type MonsterRace =
  | "human"
  | "dwarf"
  | "half-orc"
  | "monster"
  | "monstrous humanoid"
  | "generic monster"
  | "undead"
  | "giant"
  | "reptile"
  | "snake"
  | "insect"
  | "quadruped"
  | "avian"
  | "other";

export type Moral = "good" | "neutral" | "evil";

/**
 * A kind of monster, as the bestiary gives it. [FAQ 10.2] The figures are
 * the ones in play: THAC0, armour class and damage already count the gear
 * the monster carries.
 */
export interface MonsterDef {
  id: string;
  name: string;
  race: MonsterRace;
  moral: Moral;
  /** Whole hit dice; 0 for the weakest, which a fighter can sweep. */
  hitDice: number;
  hp: number;
  /** Squares moved in a round. */
  movement: number;
  /** Large monsters take a weapon's "large" damage. */
  large: boolean;
  /** Intelligence: 6 or more can surrender. [FAQ 7.13] */
  int: number;
  dex: number;
  thac0: number;
  ac: number;
  /** Armour class against an attack from behind. */
  acRear: number;
  /** Physical attacks in a round. */
  attacks: number;
  damage: Dice;
  /** Saving throws: death, wand, petrification, breath, spell. */
  saves: Saves;
  /** Experience for defeating it. */
  exp: number;
  /** The readied weapon the panel names, if it carries one. */
  weapon?: string;
  /** What it shoots, and how many shots it carries. */
  missile?: MissileId;
  ammo?: number;
  /** The undead it counts as when a cleric turns. */
  undead?: UndeadKind;
  /** Takes half damage from piercing and slashing weapons, as skeletons do. */
  halfFromEdged?: boolean;
  /** Spells in memory and the level they are cast at. */
  spells?: readonly SpellId[];
  casterLevel?: number;
  /** Money it carries, and the gear it leaves behind. [FAQ 10.2] */
  coins?: Partial<Coins>;
  items?: readonly ItemId[];
  /** Which figure stands for it on the combat map (`art/monsterIcons.ts`). */
  icon: string;
}

/** True for what Hold Person and Charm Person take hold of. [FAQ 8.2.2] */
export function isPerson(def: MonsterDef): boolean {
  return ["human", "dwarf", "half-orc", "monster", "monstrous humanoid"].includes(def.race);
}

/** True for the fallen that Animate Dead can raise. [FAQ 8.2.3] */
export function canBeAnimated(def: MonsterDef): boolean {
  return isPerson(def) && def.race !== "monstrous humanoid";
}

const WEAK: Saves = [16, 17, 18, 20, 19];
const FIGHTER_1: Saves = [14, 15, 16, 17, 17];
const FIGHTER_5: Saves = [11, 12, 13, 13, 14];
const MAGE_LOW: Saves = [14, 13, 11, 15, 12];
const CLERIC_LOW: Saves = [10, 13, 14, 16, 15];

/**
 * The monsters the practice fights use, from the bestiary. The whole
 * bestiary is filled in with the game's areas.
 */
const monsters = {
  kobold: {
    id: "kobold", name: "KOBOLD", race: "monstrous humanoid", moral: "evil", hitDice: 0, hp: 3, movement: 6, large: false,
    int: 6, dex: 10, thac0: 21, ac: 7, acRear: 9, attacks: 1, damage: dice(1, 6), saves: WEAK, exp: 8,
    weapon: "SHORT SWORD", coins: { copper: 16 }, items: ["short-sword"], icon: "kobold",
  },
  "kobold-leader": {
    id: "kobold-leader", name: "KOBOLD LEADER", race: "monstrous humanoid", moral: "evil", hitDice: 0, hp: 4, movement: 6,
    large: false, int: 10, dex: 12, thac0: 19, ac: 6, acRear: 9, attacks: 1, damage: dice(1, 6), saves: FIGHTER_1, exp: 16,
    weapon: "SHORT SWORD", missile: "short-bow", ammo: 20, coins: { copper: 32, silver: 2 },
    items: ["short-bow", "short-sword", "shield", "studded-leather"], icon: "kobold-archer",
  },
  goblin: {
    // Movement 9 as counted on the C64; the FAQ's bestiary gives 6.
    id: "goblin", name: "GOBLIN GUARD", race: "monstrous humanoid", moral: "evil", hitDice: 0, hp: 4, movement: 9, large: false,
    int: 10, dex: 10, thac0: 19, ac: 6, acRear: 9, attacks: 1, damage: dice(1, 6), saves: FIGHTER_1, exp: 14,
    weapon: "SHORT SWORD", coins: { silver: 18 }, items: ["short-sword", "shield", "studded-leather"], icon: "goblin",
  },
  orc: {
    id: "orc", name: "ORC", race: "monstrous humanoid", moral: "evil", hitDice: 1, hp: 5, movement: 9, large: false,
    int: 10, dex: 10, thac0: 19, ac: 6, acRear: 8, attacks: 1, damage: dice(1, 8), saves: FIGHTER_1, exp: 16, icon: "orc",
  },
  hobgoblin: {
    id: "hobgoblin", name: "HOBGOBLIN", race: "monster", moral: "evil", hitDice: 2, hp: 6, movement: 9, large: false,
    int: 10, dex: 10, thac0: 18, ac: 5, acRear: 7, attacks: 1, damage: dice(1, 8), saves: FIGHTER_1, exp: 32,
    weapon: "LONG SWORD", coins: { copper: 18, gold: 7 }, items: ["long-sword"], icon: "hobgoblin",
  },
  ogre: {
    id: "ogre", name: "OGRE", race: "monstrous humanoid", moral: "evil", hitDice: 5, hp: 21, movement: 9, large: true,
    int: 6, dex: 10, thac0: 15, ac: 5, acRear: 7, attacks: 1, damage: dice(1, 10), saves: FIGHTER_5, exp: 195, coins: { gold: 5 }, icon: "ogre",
  },
  skeleton: {
    id: "skeleton", name: "SKELETON", race: "undead", moral: "neutral", hitDice: 1, hp: 5, movement: 12, large: false,
    int: 10, dex: 10, thac0: 19, ac: 7, acRear: 9, attacks: 1, damage: dice(1, 6), saves: FIGHTER_1, exp: 19,
    undead: "skeleton", halfFromEdged: true, icon: "skeleton",
  },
  zombie: {
    id: "zombie", name: "ZOMBIE", race: "undead", moral: "neutral", hitDice: 2, hp: 10, movement: 6, large: false,
    int: 10, dex: 0, thac0: 16, ac: 8, acRear: 10, attacks: 1, damage: dice(1, 8), saves: FIGHTER_1, exp: 40,
    undead: "zombie", icon: "zombie",
  },
  "mage-3": {
    id: "mage-3", name: "LEVEL 3 MU", race: "human", moral: "neutral", hitDice: 3, hp: 9, movement: 12, large: false,
    int: 15, dex: 10, thac0: 20, ac: 9, acRear: 11, attacks: 1, damage: dice(1, 4, 2), saves: MAGE_LOW, exp: 77,
    spells: ["m-magic-missile", "m-sleep", "m-stinking-cloud"], casterLevel: 3, icon: "mage",
  },
  "cleric-1": {
    id: "cleric-1", name: "1ST LVL CLERIC", race: "monster", moral: "good", hitDice: 1, hp: 8, movement: 12, large: false,
    int: 10, dex: 10, thac0: 20, ac: 5, acRear: 7, attacks: 1, damage: dice(1, 6, 1), saves: CLERIC_LOW, exp: 18,
    weapon: "MACE", spells: ["c-bless"], casterLevel: 1, icon: "cleric",
  },
} as const satisfies Record<string, MonsterDef>;
export type MonsterId = keyof typeof monsters;
export const MONSTERS: Readonly<Record<MonsterId, MonsterDef>> = monsters;
