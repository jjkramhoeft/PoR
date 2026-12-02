import type { KeyValueStorage } from "../party/roster";
import type { Character } from "../rules/character";
import type { Position } from "../world/area";

/**
 * A saved game: one JSON document with the party, the clock, where the
 * party stands and what has changed in the world. [FAQ 12.5] lists what
 * the original keeps; this holds the same things in the remake's own
 * shape. Ten slots, lettered A to J. [Manual] They live in the browser's
 * storage and can be taken out and put back as files. [Decision]
 */

export const SAVE_VERSION = 1;
export const SAVE_SLOTS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"] as const;
export type SaveSlot = (typeof SAVE_SLOTS)[number];

/** The settings ALTER changes. They travel with a saved game. */
export interface Settings {
  /** Message speed in a fight, 0 (fastest) to 9. [C64] */
  speed: number;
  /** Whether portraits and monster pictures are shown. [C64] */
  picsCharacters: boolean;
  picsMonsters: boolean;
}

export function defaultSettings(): Settings {
  return { speed: 2, picsCharacters: true, picsMonsters: true };
}

export interface SavedGame {
  version: number;
  /** When it was saved, as milliseconds since 1970; for the list of slots. */
  savedAt: number;
  party: Character[];
  /** Game minutes since the adventure began. */
  minutes: number;
  areaId: string;
  position: Position;
  searching: boolean;
  /** Where the party was before it last changed areas, for coming out of a lair onto the map again. */
  cameFrom?: { areaId: string; position: Position };
  /** Door tables of the areas visited, as they stand now: doors forced open stay open. */
  doors: Record<string, number[]>;
  /** Progress flags and counters set by events. */
  flags: Record<string, number>;
  settings: Settings;
  /** The state of the dice. */
  seed: number;
}

/** True if a value read from storage or a file has the shape of a saved game. */
export function isSavedGame(value: unknown): value is SavedGame {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Partial<SavedGame>;
  return (
    s.version === SAVE_VERSION &&
    Array.isArray(s.party) &&
    s.party.length > 0 &&
    s.party.every((ch) => typeof ch?.name === "string" && Array.isArray(ch.classes)) &&
    typeof s.minutes === "number" &&
    typeof s.areaId === "string" &&
    typeof s.position === "object" &&
    s.position !== null &&
    typeof s.doors === "object" &&
    typeof s.flags === "object" &&
    typeof s.settings === "object"
  );
}

/** A saved game as the text of a file. */
export function exportSave(save: SavedGame): string {
  return JSON.stringify(save);
}

/** Read a saved game from the text of a file; undefined if it is not one. */
export function importSave(text: string): SavedGame | undefined {
  try {
    const parsed: unknown = JSON.parse(text);
    return isSavedGame(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/** One line about a saved game for the list of slots: who leads, how many, and the game's day and time. */
export function describeSave(save: SavedGame): string {
  const leader = save.party[0]?.name ?? "";
  const others = save.party.length > 1 ? ` +${save.party.length - 1}` : "";
  const day = Math.floor(save.minutes / 1440) + 1;
  const hour = Math.floor((save.minutes % 1440) / 60);
  const minute = String(save.minutes % 60).padStart(2, "0");
  return `${leader}${others}  DAY ${day} ${hour}:${minute}`;
}

/** A storage that forgets everything when the page closes; used in tests and when the browser's is switched off. */
export class MemoryStorage implements KeyValueStorage {
  private readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

/** The ten slots. */
export class SaveStore {
  constructor(
    private readonly storage: KeyValueStorage = new MemoryStorage(),
    private readonly prefix = "gold-box.save.",
  ) {}

  /** Write a game to a slot. Returns false if the storage refused it. */
  save(slot: SaveSlot, game: SavedGame): boolean {
    try {
      this.storage.setItem(this.prefix + slot, exportSave(game));
      return true;
    } catch {
      return false;
    }
  }

  /** The game in a slot, as a fresh copy; undefined if the slot is empty or unreadable. */
  load(slot: SaveSlot): SavedGame | undefined {
    try {
      const raw = this.storage.getItem(this.prefix + slot);
      return raw ? importSave(raw) : undefined;
    } catch {
      return undefined;
    }
  }

  /** Every slot with what it holds. */
  list(): { slot: SaveSlot; game: SavedGame | undefined }[] {
    return SAVE_SLOTS.map((slot) => ({ slot, game: this.load(slot) }));
  }
}
