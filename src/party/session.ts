import { Rng } from "../core/rng";
import { type CharacterStore, MemoryStore, Roster } from "./roster";

/** What a run of the game shares between its screens: the characters and the dice. */
export class Session {
  readonly roster: Roster;
  readonly rng: Rng;

  constructor(options: { store?: CharacterStore; rng?: Rng } = {}) {
    this.roster = new Roster(options.store ?? new MemoryStore());
    this.rng = options.rng ?? new Rng(Date.now());
  }
}
