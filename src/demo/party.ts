import { C } from "../gfx/palette";

/**
 * Placeholder characters for the milestone-1 screens. The real character
 * model arrives with character creation; these only fill the layouts.
 */
export interface DemoCharacter {
  name: string;
  race: string;
  sex: string;
  age: number;
  alignment: string;
  classes: string;
  level: string;
  exp: number;
  abilities: { str: string; int: number; wis: number; dex: number; con: number; cha: number };
  ac: number;
  hp: number;
  hpMax: number;
  thac0: number;
  damage: string;
  movement: number;
  weapon: string;
  armour: string;
  caster: boolean;
  /** Combat icon colours: body, skin, weapon, legs. */
  icon: [number, number, number, number];
}

export const DEMO_PARTY: DemoCharacter[] = [
  {
    name: "ALDRIC", race: "HUMAN", sex: "MALE", age: 24, alignment: "LAWFUL GOOD",
    classes: "FIGHTER", level: "1", exp: 0,
    abilities: { str: "18(42)", int: 10, wis: 11, dex: 15, con: 16, cha: 12 },
    ac: 4, hp: 11, hpMax: 11, thac0: 20, damage: "1D8+3", movement: 9,
    weapon: "LONG SWORD", armour: "CHAIN MAIL", caster: false,
    icon: [C.Blue, C.LightRed, C.LightGrey, C.Brown],
  },
  {
    name: "BRENNA", race: "HUMAN", sex: "FEMALE", age: 27, alignment: "NEUTRAL GOOD",
    classes: "CLERIC", level: "1", exp: 0,
    abilities: { str: "14", int: 11, wis: 17, dex: 12, con: 15, cha: 14 },
    ac: 5, hp: 8, hpMax: 8, thac0: 20, damage: "1D6+1", movement: 9,
    weapon: "MACE", armour: "CHAIN MAIL", caster: true,
    icon: [C.White, C.LightRed, C.Grey, C.LightBlue],
  },
  {
    name: "CORWIN", race: "ELF", sex: "MALE", age: 131, alignment: "CHAOTIC GOOD",
    classes: "FIGHTER/MAGIC-USER", level: "1/1", exp: 0,
    abilities: { str: "16", int: 17, wis: 9, dex: 17, con: 13, cha: 11 },
    ac: 6, hp: 6, hpMax: 6, thac0: 20, damage: "1D8+1", movement: 12,
    weapon: "LONG BOW", armour: "LEATHER", caster: true,
    icon: [C.Green, C.LightRed, C.Yellow, C.DarkGrey],
  },
  {
    name: "DESSA", race: "DWARF", sex: "FEMALE", age: 62, alignment: "TRUE NEUTRAL",
    classes: "FIGHTER/THIEF", level: "1/1", exp: 0,
    abilities: { str: "17", int: 10, wis: 10, dex: 16, con: 18, cha: 8 },
    ac: 7, hp: 9, hpMax: 9, thac0: 20, damage: "1D6+1", movement: 12,
    weapon: "SHORT SWORD", armour: "LEATHER", caster: false,
    icon: [C.Orange, C.LightRed, C.LightGrey, C.Brown],
  },
  {
    name: "EMRYS", race: "HUMAN", sex: "MALE", age: 33, alignment: "LAWFUL NEUTRAL",
    classes: "MAGIC-USER", level: "1", exp: 0,
    abilities: { str: "9", int: 18, wis: 13, dex: 14, con: 12, cha: 10 },
    ac: 10, hp: 4, hpMax: 4, thac0: 20, damage: "1D4", movement: 12,
    weapon: "DAGGER", armour: "NONE", caster: true,
    icon: [C.Purple, C.LightRed, C.Cyan, C.Purple],
  },
  {
    name: "FAYE", race: "HALF-ELF", sex: "FEMALE", age: 29, alignment: "NEUTRAL GOOD",
    classes: "CLERIC/FIGHTER", level: "1/1", exp: 0,
    abilities: { str: "16", int: 12, wis: 16, dex: 13, con: 15, cha: 15 },
    ac: 4, hp: 7, hpMax: 9, thac0: 20, damage: "1D6+2", movement: 9,
    weapon: "FLAIL", armour: "CHAIN MAIL", caster: true,
    icon: [C.Cyan, C.LightRed, C.Grey, C.Blue],
  },
];
