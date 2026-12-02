import type { ClassId } from "../rules/classes";
import type { Dice } from "../rules/dice";
import type { Coins, ItemId } from "../rules/money";
import type { MonsterId } from "../rules/monsters";
import type { Dir } from "../world/area";

/**
 * Event scripts as data. An event is a list of steps; the runner
 * (`runner.ts`) goes through them and asks the screen for whatever needs
 * the player. The steps cover what the original's script instructions do
 * ([FAQ 12.3.3]); the list of which step stands for which instruction is
 * in `docs/spec/events.md`.
 */

/**
 * A number in a script: a plain one, a flag's value, a dice roll, or a
 * share of the party's strength, by which the original scales its
 * encounters. [FAQ 7.14]
 */
export type Num =
  | number
  | { flag: string }
  | { roll: Dice }
  /** Party Strength times `times` and divided by `over`, rounded down, plus `plus`; at least `min`. */
  | { partyStrength: true; times?: number; over?: number; plus?: number; min?: number };

/** A test a script can branch on. */
export type Test =
  | { flag: string; is?: number; not?: number; atLeast?: number; below?: number }
  /** True `chance` times in `outOf`. */
  | { chance: Num; outOf?: number }
  | { searching: true }
  /** True from sunrise at 0:00 to sunset at 14:00, when shops and City Hall are open. [FAQ 7.3] */
  | { daytime: true }
  | { facing: Dir }
  /** True if anyone in the party is of the race or class named. */
  | { partyHas: string }
  /** True if the party carries the item. */
  | { carrying: ItemId }
  | { all: Test[] }
  | { any: Test[] }
  | { not: Test };

/** Monsters of one kind in an encounter. */
export interface MonsterGroup {
  monster: MonsterId;
  count: Num;
}

/** What the monsters do when the party picks a command on the encounter menu. [FAQ 12.3.3] */
export type Response = "combat" | "same" | "flee" | "advance" | "parlay";

export const ATTITUDES = ["haughty", "sly", "nice", "meek", "abusive"] as const;
export type Attitude = (typeof ATTITUDES)[number];

/** Money and things lying about, or carried by monsters beyond their own gear. */
export interface Treasure {
  coins?: Partial<Record<keyof Coins, Num>>;
  items?: ItemId[];
}

export interface EncounterStep {
  do: "encounter";
  /** What the monsters are called in the text: `GOBLINS`. */
  name: string;
  monsters: MonsterGroup[];
  /** The picture shown; the first monster's own if left out. */
  picture?: string;
  /** Squares between the party and the monsters when they are met: 0, 1 or 2. */
  distance?: number;
  /** The line under the picture, or one for each distance from 0 upwards. */
  text?: string | string[];
  /**
   * Added to each side's chance of surprising the other, or `false` for
   * no surprise roll at all. [FAQ 7.11.2]
   */
  surprise?: { party?: number; monsters?: number } | false;
  /** What the monsters do in answer to each command; see `defaultResponse`. */
  responses?: Partial<Record<"combat" | "wait" | "flee" | "advance" | "parlay", Response>>;
  /** The party gets away if its slowest member moves at least this; the monsters' own movement if left out. */
  fleeMovement?: number;
  /** The monsters' morale in a fight, 0 to 100. */
  morale?: number;
  /** What each way of speaking leads to. Without it, talking leads to a fight. */
  parlay?: Partial<Record<Attitude, Step[]>>;
  /**
   * For monsters met at random: how ready they are to talk and what each
   * way of speaking is worth to them. A way of speaking with no steps of
   * its own is then scored by the FAQ's sum. [FAQ 6.13.2]
   */
  talk?: { receptive: number; modifiers: Record<Attitude, number> };
  /** Treasure besides what the monsters carry. */
  treasure?: Treasure;
  /** Steps after a fight is won. */
  won?: Step[];
  /** Steps after the party has got away, from the menu or from the fight. */
  fled?: Step[];
  /** Steps after the monsters have gone without a fight. */
  left?: Step[];
}

export type Step =
  /** Text in the window under the picture. It is paged; `clear` empties the window first. */
  | { do: "text"; text: string; clear?: boolean }
  /** Wait for Return before going on. */
  | { do: "pause" }
  /** Show a picture in the picture window; `null` gives the view of the map back. */
  | { do: "picture"; picture: string | null }
  /** A choice along the command line, or as a list in the text window. */
  | { do: "menu"; prompt?: string; vertical?: boolean; options: { label: string; then: Step[]; when?: Test }[] }
  /** `YES NO` on the command line. */
  | { do: "ask"; prompt: string; yes: Step[]; no?: Step[] }
  | { do: "set"; flag: string; to: Num }
  | { do: "add"; flag: string; by: Num }
  | { do: "if"; test: Test; then: Step[]; else?: Step[] }
  | EncounterStep
  /** A fight with no menu before it. */
  | {
      do: "combat";
      monsters: MonsterGroup[];
      morale?: number;
      distance?: number;
      surprised?: "party" | "monsters";
      treasure?: Treasure;
      won?: Step[];
      fled?: Step[];
    }
  /** The treasure screen. */
  | ({ do: "treasure" } & Treasure)
  /**
   * Hurt the party: everyone, the chosen character, or one at random. A
   * saving throw against `save` halves it.
   */
  | { do: "damage"; dice: Dice; who: "all" | "leader" | "random"; save?: "death" | "petrify" | "wand" | "breath" | "spell" }
  /** Give experience to everyone who is OK. */
  | { do: "experience"; each: Num }
  /** Refer the player to an entry of the Adventurer's Journal. */
  | { do: "journal"; entry: number; tale?: boolean }
  /** Put the party somewhere else, in this area or another. */
  | { do: "move"; area?: string; x: number; y: number; facing?: Dir }
  /** Step the party back to the square it came from. */
  | { do: "back" }
  /** Go back to where the party was before it last changed areas: out of a lair, back onto the map. */
  | { do: "return" }
  /** A shop: arms and armour, or general goods. */
  | { do: "shop"; stock: "arms" | "general" }
  /** A temple and its cures. */
  | { do: "temple" }
  /** A training hall for the classes named, with the hirelings on offer there, by id. */
  | { do: "training"; classes: ClassId[]; hirelings?: string[] }
  /** A camp nothing disturbs: the room of an inn. */
  | { do: "inn" }
  /** Ask `WHO WILL PAY?` and take a price in gold from the one picked. */
  | { do: "pay"; gold: number; paid: Step[]; refused?: Step[] }
  /** Theft: everyone loses a share of their money, and things by their weight. [FAQ 12.3.3] */
  | { do: "rob"; percent: number; itemChance: number }
  /** A wager: the leader stakes gold, loses it `lose` times in a hundred and wins as much again `win` times. [FAQ 6.2.2] */
  | { do: "wager"; lose: number; win: number; lost?: Step[]; won?: Step[]; kept?: Step[] }
  /** A tavern tale: one of the journal's, by the dice. */
  | { do: "tale"; of: number }
  /** Inside an encounter's parlay: fight the monsters met after all. */
  | { do: "fight" }
  /** Inside an encounter's parlay: the monsters go their way. */
  | { do: "leave" }
  /** Run another event of the area. */
  | { do: "call"; event: string }
  /** End the event. */
  | { do: "stop" };

/** What triggers an event on a square. */
export type Trigger = "enter" | "search";

/** An event tied to a square of the map. */
export interface SquareEvent {
  x: number;
  y: number;
  /** A rectangle of squares if given, from x,y to x2,y2. */
  x2?: number;
  y2?: number;
  /** `enter` runs on stepping in; `search` on LOOK and on stepping in with SEARCH on. [C64], [FAQ 12.3.1] */
  on: Trigger;
  event: string;
}

/** Random encounters of an area. [FAQ 6] gives each area's own figures. */
export interface RandomEncounters {
  /** The chance at each step: `chance` in `outOf`, with `searching` added while SEARCH is on. */
  chance: number;
  searching?: number;
  outOf: number;
  /** The event run when one comes up; it usually picks among several encounters itself. */
  event: string;
  /** While this flag has reached `quota` the area is cleared and nothing more is met. */
  counter?: string;
  quota?: number;
}

/** Everything an area's script holds. */
export interface AreaEvents {
  scripts: Record<string, Step[]>;
  squares?: SquareEvent[];
  random?: RandomEncounters;
  /** Run when the area is entered or a game is loaded into it. */
  entry?: string;
  /** Run when a rest is interrupted; the random encounter's event if left out. */
  restInterrupted?: string;
}
