import { Rng } from "../core/rng";
import { SaveStore, type Settings, defaultSettings } from "../save/saveGame";
import { type CharacterStore, MemoryStore, Roster } from "./roster";

/** Reading and writing files, where the surroundings allow it: the browser does, a test does not. */
export interface FileAccess {
  /** Hand the player a file to keep. */
  download(name: string, text: string): void;
  /** Ask the player for a file and give its text, or undefined if none was picked. */
  pick(): Promise<string | undefined>;
}

/**
 * What a run of the game shares between its screens: the characters, the
 * dice, the saved games and the settings.
 */
export class Session {
  readonly roster: Roster;
  readonly rng: Rng;
  readonly saves: SaveStore;
  readonly files: FileAccess | undefined;
  settings: Settings = defaultSettings();

  constructor(options: { store?: CharacterStore; rng?: Rng; saves?: SaveStore; files?: FileAccess } = {}) {
    this.roster = new Roster(options.store ?? new MemoryStore());
    this.rng = options.rng ?? new Rng(Date.now());
    this.saves = options.saves ?? new SaveStore();
    this.files = options.files;
  }
}
