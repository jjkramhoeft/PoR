import type { Looks } from "../art/looks";
import type { Character } from "../rules/character";

/** Most characters that can adventure together. Two more places are kept for NPCs later. */
export const PARTY_MAX = 6;

/** Where saved characters are kept between sessions. */
export interface CharacterStore {
  load(): Character[];
  save(characters: readonly Character[]): void;
}

/** A store that forgets everything when the page closes; used in tests. */
export class MemoryStore implements CharacterStore {
  private data: Character[];

  constructor(characters: readonly Character[] = []) {
    this.data = characters.map(copy);
  }

  load(): Character[] {
    return this.data.map(copy);
  }

  save(characters: readonly Character[]): void {
    this.data = characters.map(copy);
  }
}

/** The part of `window.localStorage` the game uses. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const STORE_VERSION = 1;

function copy(ch: Character): Character {
  return JSON.parse(JSON.stringify(ch)) as Character;
}

/** True if a value read from storage has the fields the game relies on. */
function looksLikeCharacter(value: unknown): value is Character {
  if (typeof value !== "object" || value === null) return false;
  const ch = value as Partial<Character>;
  return (
    typeof ch.name === "string" &&
    typeof ch.race === "string" &&
    Array.isArray(ch.classes) &&
    Array.isArray(ch.levels) &&
    typeof ch.abilities === "object" &&
    typeof ch.hp === "number" &&
    typeof ch.portrait === "object" &&
    typeof ch.icon === "object"
  );
}

/** Saved characters in the browser's local storage. Unreadable data counts as no characters. */
export class LocalStore implements CharacterStore {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = "gold-box.characters",
  ) {}

  load(): Character[] {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as { version?: number; characters?: unknown[] };
      if (parsed.version !== STORE_VERSION || !Array.isArray(parsed.characters)) return [];
      return parsed.characters.filter(looksLikeCharacter);
    } catch {
      return [];
    }
  }

  save(characters: readonly Character[]): void {
    try {
      this.storage.setItem(this.key, JSON.stringify({ version: STORE_VERSION, characters }));
    } catch {
      // Storage full or switched off: the characters live on for this session only.
    }
  }
}

/**
 * The saved characters and the party picked from them. As in the C64 game, a
 * new character is saved at once but joins the party only when added.
 */
export class Roster {
  /** Every saved character, oldest first. */
  readonly saved: Character[];
  /** The adventuring party, in marching order. Its members are entries of `saved`. */
  readonly party: Character[] = [];

  constructor(private readonly store: CharacterStore = new MemoryStore()) {
    this.saved = store.load();
  }

  /** Saved characters that are not in the party. */
  get waiting(): Character[] {
    return this.saved.filter((ch) => !this.party.includes(ch));
  }

  get partyFull(): boolean {
    return this.party.length >= PARTY_MAX;
  }

  nameTaken(name: string): boolean {
    return this.saved.some((ch) => ch.name === name);
  }

  /** Looks already in use, for giving a new character its own. */
  get looks(): Looks[] {
    return this.saved.map((ch) => ({ portrait: ch.portrait, icon: ch.icon }));
  }

  /** Save a new character. It does not join the party. */
  keep(ch: Character): void {
    this.saved.push(ch);
    this.persist();
  }

  /** Put a saved character in the party. Returns false if it is full or the character is already in. */
  add(ch: Character): boolean {
    if (this.partyFull || this.party.includes(ch) || !this.saved.includes(ch)) return false;
    this.party.push(ch);
    return true;
  }

  /** Take a character out of the party; it stays saved. */
  remove(ch: Character): void {
    const at = this.party.indexOf(ch);
    if (at >= 0) this.party.splice(at, 1);
  }

  /** Erase a character for good. */
  drop(ch: Character): void {
    this.remove(ch);
    const at = this.saved.indexOf(ch);
    if (at >= 0) this.saved.splice(at, 1);
    this.persist();
  }

  /** Write the saved characters out after one of them was changed. */
  persist(): void {
    this.store.save(this.saved);
  }
}
