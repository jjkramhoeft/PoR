import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import type { Character } from "../rules/character";
import type { ClassId } from "../rules/classes";
import { MONSTERS, type MonsterId } from "../rules/monsters";
import { fieldFromText } from "./battlefield";
import { Combat, type CombatEvent, type CombatOptions } from "./combat";
import { type Combatant, fromCharacter, fromMonster } from "./combatant";

/** Helpers for tests of fights: dice that come up as told, and a fight laid out by hand. */

/** Dice that come up as told; once the script runs out they fall back to a seeded generator. */
export class Scripted extends Rng {
  private queue: number[] = [];

  constructor(...rolls: number[]) {
    super(1);
    this.queue = rolls;
  }

  push(...rolls: number[]): void {
    this.queue.push(...rolls);
  }

  get left(): number {
    return this.queue.length;
  }

  override int(min: number, max: number): number {
    const next = this.queue.shift();
    if (next === undefined) return super.int(min, max);
    if (next < min || next > max) throw new Error(`scripted roll ${next} is outside ${min}-${max}`);
    return next;
  }
}

/** A level 1 character with average scores, so no bonus gets in the way unless asked for. */
export function hero(name: string, classes: ClassId[] = ["fighter"], over: Partial<Character> = {}): Character {
  return {
    ...demoParty()[0]!,
    name,
    classes,
    levels: classes.map(() => 1),
    abilities: { str: 10, int: 10, wis: 10, dex: 10, con: 10, cha: 10 },
    strPercent: 0,
    hp: 10,
    hpMax: 10,
    exp: 0,
    status: "okay",
    gear: undefined,
    ...over,
  };
}

export const OPEN = ["..........", "..........", "..........", "..........", ".........."];

export interface Setup {
  fight: Combat;
  rng: Scripted;
  all: Combatant[];
}

export type Entry = [who: Character | MonsterId, x: number, y: number];

/** A fight on a small field with everyone put where the test wants them. */
export function fight(entries: Entry[], rolls: number[] = [], options: CombatOptions = {}, rows = OPEN): Setup {
  const rng = new Scripted(...rolls);
  const all = entries.map(([who, x, y], i) => {
    const c = typeof who === "string" ? fromMonster(i + 1, MONSTERS[who]) : fromCharacter(i + 1, who);
    c.x = x;
    c.y = y;
    return c;
  });
  return { fight: new Combat(fieldFromText(rows), all, rng, options), rng, all };
}

export function eventsOf<T extends CombatEvent["type"]>(events: CombatEvent[], type: T): Extract<CombatEvent, { type: T }>[] {
  return events.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === type);
}

/** The words of every note about a combatant. */
export function notesOn(events: CombatEvent[], who: Combatant): string[] {
  return eventsOf(events, "note")
    .filter((e) => e.who === who)
    .map((e) => e.words.join(" "));
}
