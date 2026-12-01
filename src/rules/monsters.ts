import { type Dice, dice } from "./dice";

/**
 * A kind of monster, as the bestiary gives it. [FAQ 10.2] The figures are
 * the ones in play: THAC0, armour class and damage already count the gear
 * the monster carries.
 */
export interface MonsterDef {
  id: string;
  name: string;
  /** Whole hit dice; 0 for the weakest, which a fighter can sweep. */
  hitDice: number;
  hp: number;
  /** Squares moved in a round. */
  movement: number;
  /** Large monsters take a weapon's "large" damage. */
  large: boolean;
  dex: number;
  thac0: number;
  ac: number;
  /** Armour class against an attack from behind. */
  acRear: number;
  /** Physical attacks in a round. */
  attacks: number;
  damage: Dice;
  /** Experience for defeating it. */
  exp: number;
  /** The readied weapon the panel names, if it carries one. */
  weapon?: string;
  /** Which figure stands for it on the combat map (`art/monsterIcons.ts`). */
  icon: string;
}

/**
 * The monsters the test fights use. The whole bestiary is filled in with the
 * game's areas.
 */
const monsters = {
  kobold: {
    id: "kobold", name: "KOBOLD", hitDice: 0, hp: 3, movement: 6, large: false, dex: 10,
    thac0: 21, ac: 7, acRear: 9, attacks: 1, damage: dice(1, 6), exp: 8, weapon: "SHORT SWORD", icon: "kobold",
  },
  goblin: {
    // Movement 9 as counted on the C64; the FAQ's bestiary gives 6.
    id: "goblin", name: "GOBLIN GUARD", hitDice: 0, hp: 4, movement: 9, large: false, dex: 10,
    thac0: 19, ac: 6, acRear: 9, attacks: 1, damage: dice(1, 6), exp: 14, weapon: "SHORT SWORD", icon: "goblin",
  },
  orc: {
    id: "orc", name: "ORC", hitDice: 1, hp: 5, movement: 9, large: false, dex: 10,
    thac0: 19, ac: 6, acRear: 8, attacks: 1, damage: dice(1, 8), exp: 16, icon: "orc",
  },
} as const satisfies Record<string, MonsterDef>;
export type MonsterId = keyof typeof monsters;
export const MONSTERS: Readonly<Record<MonsterId, MonsterDef>> = monsters;
