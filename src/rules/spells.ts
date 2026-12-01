import type { Character } from "./character";
import type { ClassId } from "./classes";

/**
 * The spells of the game: cleric and magic-user spells of levels 1 to 3,
 * the highest the level caps allow. [FAQ 8.2], [FAQ 8.3], [FAQ 8.4]
 *
 * A row holds what casting needs to know: where it may be cast, how far,
 * what it is aimed at, how long it lasts and how keen the computer is on
 * it. What a spell does is in `combat/magic.ts` (in a fight) and
 * `rules/campMagic.ts` (in camp), keyed by `effect`.
 */

export type SpellClass = "cleric" | "magic-user";

/** What a spell is aimed at. */
export type SpellAim =
  /** The caster. */
  | { kind: "self" }
  /** One creature within range. */
  | { kind: "one" }
  /** A blob of 3, 5 or 7 squares across, centred on a square within range. [FAQ 8.1] */
  | { kind: "area"; diameter: 3 | 5 | 7 }
  /** Two by two squares, the aimed-at square at the top left. */
  | { kind: "cloud" }
  /** A line from the aimed-at square, away from the caster. */
  | { kind: "bolt"; length: number }
  /** Up to `max` creatures, picked one by one. */
  | { kind: "several"; max: number }
  /** Everyone the spell applies to, wherever they stand. */
  | { kind: "all" };

/** Whom an area spell touches. */
export type SpellSide = "allies" | "enemies" | "any";

export interface SpellDef {
  id: string;
  name: string;
  cls: SpellClass;
  level: 1 | 2 | 3;
  /** What it does; the cleric's and the magic-user's version of a spell share one. */
  effect: string;
  /** Range in combat squares for a caster level; 0 for the caster alone. */
  range: (level: number) => number;
  aim: SpellAim;
  side: SpellSide;
  /** Minutes (combat rounds) it lasts for a caster level; 0 if it is over at once. */
  duration: (level: number) => number;
  /** Casting time in the tabletop game's segments; a third of it, rounded down, delays the spell. */
  castingTime: number;
  /** How much the computer likes the spell, 0 (never) to 7 (always). */
  ai: number;
  combat: boolean;
  camp: boolean;
  /** True if the caster has to land a blow for the spell to work. */
  touch?: boolean;
}

/** Lasts until dispelled or the fight ends. */
export const INDEFINITE = 9999;

const fixed = (n: number) => () => n;
const perLevel = (base: number, per: number) => (level: number) => base + per * level;

type Row = Omit<SpellDef, "id" | "cls" | "level" | "combat" | "camp" | "side"> & {
  combat?: boolean;
  camp?: boolean;
  side?: SpellSide;
};

const ONE: SpellAim = { kind: "one" };
const SELF: SpellAim = { kind: "self" };

function rows<K extends string>(cls: SpellClass, level: 1 | 2 | 3, table: Record<K, Row>): Record<K, SpellDef> {
  const out = {} as Record<K, SpellDef>;
  for (const id of Object.keys(table) as K[]) {
    const row = table[id];
    out[id] = { combat: true, camp: false, side: "any", ...row, id, cls, level };
  }
  return out;
}

const cleric1 = rows("cleric", 1, {
  "c-bless": { name: "BLESS", effect: "bless", range: fixed(6), aim: { kind: "area", diameter: 5 }, side: "allies", duration: fixed(6), castingTime: 10, ai: 2, camp: true },
  "c-curse": { name: "CURSE", effect: "curse", range: fixed(6), aim: { kind: "area", diameter: 5 }, side: "enemies", duration: fixed(6), castingTime: 10, ai: 3 },
  "c-cure-light-wounds": { name: "CURE LIGHT WOUNDS", effect: "cure-light", range: fixed(1), aim: ONE, side: "allies", duration: fixed(0), castingTime: 5, ai: 1, camp: true },
  "c-cause-light-wounds": { name: "CAUSE LIGHT WOUNDS", effect: "cause-light", range: fixed(1), aim: ONE, side: "enemies", duration: fixed(0), castingTime: 5, ai: 2, touch: true },
  "c-detect-magic": { name: "DETECT MAGIC", effect: "detect-magic", range: fixed(0), aim: SELF, duration: fixed(10), castingTime: 1, ai: 0, camp: true },
  "c-protection-from-evil": { name: "PROTECTION FROM EVIL", effect: "prot-evil", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 3), castingTime: 4, ai: 1, camp: true },
  "c-protection-from-good": { name: "PROTECTION FROM GOOD", effect: "prot-good", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 3), castingTime: 4, ai: 2, camp: true },
  "c-resist-cold": { name: "RESIST COLD", effect: "resist-cold", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 10), castingTime: 10, ai: 0, camp: true },
});

const cleric2 = rows("cleric", 2, {
  "c-find-traps": { name: "FIND TRAPS", effect: "find-traps", range: fixed(0), aim: SELF, duration: fixed(30), castingTime: 0, ai: 0, combat: false, camp: true },
  "c-hold-person": { name: "HOLD PERSON", effect: "hold", range: fixed(6), aim: { kind: "several", max: 3 }, side: "enemies", duration: perLevel(4, 1), castingTime: 5, ai: 7 },
  "c-resist-fire": { name: "RESIST FIRE", effect: "resist-fire", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 10), castingTime: 5, ai: 2, camp: true },
  "c-silence": { name: "SILENCE 15' RADIUS", effect: "silence", range: fixed(12), aim: ONE, side: "enemies", duration: perLevel(0, 2), castingTime: 5, ai: 4 },
  "c-slow-poison": { name: "SLOW POISON", effect: "slow-poison", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 60), castingTime: 1, ai: 0, camp: true },
  "c-snake-charm": { name: "SNAKE CHARM", effect: "snake-charm", range: fixed(3), aim: { kind: "all" }, side: "enemies", duration: fixed(6), castingTime: 5, ai: 0 },
  "c-spiritual-hammer": { name: "SPIRITUAL HAMMER", effect: "spiritual-hammer", range: fixed(0), aim: SELF, duration: perLevel(0, 1), castingTime: 5, ai: 1 },
});

const cleric3 = rows("cleric", 3, {
  "c-animate-dead": { name: "ANIMATE DEAD", effect: "animate-dead", range: fixed(0), aim: { kind: "all" }, duration: fixed(INDEFINITE), castingTime: 10, ai: 2, camp: true },
  "c-cure-blindness": { name: "CURE BLINDNESS", effect: "cure-blindness", range: fixed(1), aim: ONE, side: "allies", duration: fixed(0), castingTime: 10, ai: 0, camp: true },
  "c-cause-blindness": { name: "CAUSE BLINDNESS", effect: "cause-blindness", range: fixed(1), aim: ONE, side: "enemies", duration: fixed(INDEFINITE), castingTime: 10, ai: 3, touch: true },
  "c-cure-disease": { name: "CURE DISEASE", effect: "cure-disease", range: fixed(1), aim: ONE, side: "allies", duration: fixed(0), castingTime: 0, ai: 0, combat: false, camp: true },
  "c-cause-disease": { name: "CAUSE DISEASE", effect: "cause-disease", range: fixed(1), aim: ONE, side: "enemies", duration: fixed(INDEFINITE), castingTime: 100, ai: 4, touch: true },
  "c-dispel-magic": { name: "DISPEL MAGIC", effect: "dispel", range: fixed(6), aim: { kind: "area", diameter: 3 }, duration: fixed(0), castingTime: 4, ai: 5, camp: true },
  "c-prayer": { name: "PRAYER", effect: "prayer", range: fixed(0), aim: { kind: "all" }, duration: perLevel(0, 1), castingTime: 6, ai: 5 },
  "c-remove-curse": { name: "REMOVE CURSE", effect: "remove-curse", range: fixed(1), aim: ONE, side: "allies", duration: fixed(0), castingTime: 6, ai: 0, camp: true },
  "c-bestow-curse": { name: "BESTOW CURSE", effect: "bestow-curse", range: fixed(1), aim: ONE, side: "enemies", duration: perLevel(0, 10), castingTime: 6, ai: 4, touch: true },
});

const mage1 = rows("magic-user", 1, {
  "m-burning-hands": { name: "BURNING HANDS", effect: "burning-hands", range: fixed(1), aim: ONE, side: "enemies", duration: fixed(0), castingTime: 1, ai: 4 },
  "m-charm-person": { name: "CHARM PERSON", effect: "charm", range: fixed(12), aim: ONE, side: "enemies", duration: fixed(INDEFINITE), castingTime: 1, ai: 6 },
  "m-detect-magic": { name: "DETECT MAGIC", effect: "detect-magic", range: fixed(0), aim: SELF, duration: perLevel(0, 2), castingTime: 1, ai: 0, camp: true },
  "m-enlarge": { name: "ENLARGE", effect: "enlarge", range: perLevel(0, 2), aim: ONE, side: "allies", duration: perLevel(0, 10), castingTime: 1, ai: 0, camp: true },
  "m-reduce": { name: "REDUCE", effect: "reduce", range: perLevel(0, 2), aim: ONE, side: "enemies", duration: fixed(0), castingTime: 1, ai: 0, camp: true },
  "m-friends": { name: "FRIENDS", effect: "friends", range: fixed(0), aim: SELF, duration: perLevel(0, 1), castingTime: 1, ai: 0, camp: true },
  "m-magic-missile": { name: "MAGIC MISSILE", effect: "magic-missile", range: perLevel(6, 4), aim: ONE, side: "enemies", duration: fixed(0), castingTime: 1, ai: 6 },
  "m-protection-from-evil": { name: "PROTECTION FROM EVIL", effect: "prot-evil", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 2), castingTime: 1, ai: 1, camp: true },
  "m-protection-from-good": { name: "PROTECTION FROM GOOD", effect: "prot-good", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 2), castingTime: 1, ai: 2, camp: true },
  "m-read-magic": { name: "READ MAGIC", effect: "read-magic", range: fixed(0), aim: SELF, duration: perLevel(0, 2), castingTime: 0, ai: 0, combat: false, camp: true },
  "m-shield": { name: "SHIELD", effect: "shield", range: fixed(0), aim: SELF, duration: perLevel(0, 5), castingTime: 1, ai: 3 },
  "m-shocking-grasp": { name: "SHOCKING GRASP", effect: "shocking-grasp", range: fixed(1), aim: ONE, side: "enemies", duration: fixed(0), castingTime: 1, ai: 4, touch: true },
  "m-sleep": { name: "SLEEP", effect: "sleep", range: perLevel(3, 4), aim: { kind: "area", diameter: 3 }, duration: perLevel(0, 5), castingTime: 1, ai: 7 },
});

const mage2 = rows("magic-user", 2, {
  "m-detect-invisibility": { name: "DETECT INVISIBILITY", effect: "detect-invisible", range: fixed(0), aim: SELF, duration: perLevel(0, 5), castingTime: 2, ai: 1, camp: true },
  "m-invisibility": { name: "INVISIBILITY", effect: "invisible", range: fixed(1), aim: ONE, side: "allies", duration: fixed(INDEFINITE), castingTime: 2, ai: 2, camp: true },
  "m-knock": { name: "KNOCK", effect: "knock", range: fixed(0), aim: SELF, duration: fixed(0), castingTime: 0, ai: 0, combat: false },
  "m-mirror-image": { name: "MIRROR IMAGE", effect: "mirror-image", range: fixed(0), aim: SELF, duration: perLevel(0, 2), castingTime: 2, ai: 3 },
  "m-ray-of-enfeeblement": { name: "RAY OF ENFEEBLEMENT", effect: "enfeeble", range: perLevel(1, 1), aim: ONE, side: "enemies", duration: perLevel(0, 1), castingTime: 2, ai: 2 },
  "m-stinking-cloud": { name: "STINKING CLOUD", effect: "stinking-cloud", range: fixed(3), aim: { kind: "cloud" }, duration: perLevel(0, 1), castingTime: 2, ai: 7 },
  "m-strength": { name: "STRENGTH", effect: "strength", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 60), castingTime: 0, ai: 0, combat: false, camp: true },
});

const mage3 = rows("magic-user", 3, {
  "m-blink": { name: "BLINK", effect: "blink", range: fixed(0), aim: SELF, duration: perLevel(0, 1), castingTime: 1, ai: 2 },
  "m-dispel-magic": { name: "DISPEL MAGIC", effect: "dispel", range: fixed(12), aim: { kind: "area", diameter: 3 }, duration: fixed(0), castingTime: 3, ai: 2, camp: true },
  // Five squares across outdoors and seven indoors; the fight says which.
  "m-fireball": { name: "FIREBALL", effect: "fireball", range: perLevel(10, 1), aim: { kind: "area", diameter: 5 }, duration: fixed(0), castingTime: 3, ai: 7 },
  "m-haste": { name: "HASTE", effect: "haste", range: fixed(6), aim: { kind: "area", diameter: 5 }, side: "allies", duration: perLevel(3, 1), castingTime: 3, ai: 3, camp: true },
  "m-hold-person": { name: "HOLD PERSON", effect: "hold", range: fixed(12), aim: { kind: "several", max: 4 }, side: "enemies", duration: perLevel(0, 2), castingTime: 3, ai: 6 },
  "m-invisibility-10": { name: "INVISIBILITY 10' RADIUS", effect: "invisible", range: fixed(1), aim: { kind: "area", diameter: 3 }, duration: fixed(INDEFINITE), castingTime: 3, ai: 1, camp: true },
  "m-lightning-bolt": { name: "LIGHTNING BOLT", effect: "lightning-bolt", range: perLevel(4, 1), aim: { kind: "bolt", length: 8 }, duration: fixed(0), castingTime: 3, ai: 7 },
  "m-protection-from-evil-10": { name: "PROT. FROM EVIL 10' RADIUS", effect: "prot-evil-10", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 2), castingTime: 3, ai: 1, camp: true },
  "m-protection-from-good-10": { name: "PROT. FROM GOOD 10' RADIUS", effect: "prot-good-10", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 2), castingTime: 3, ai: 2, camp: true },
  "m-protection-from-normal-missiles": { name: "PROT. FROM NORMAL MISSILES", effect: "prot-missiles", range: fixed(1), aim: ONE, side: "allies", duration: perLevel(0, 10), castingTime: 3, ai: 3, camp: true },
  "m-slow": { name: "SLOW", effect: "slow", range: perLevel(9, 1), aim: { kind: "area", diameter: 5 }, side: "enemies", duration: perLevel(3, 1), castingTime: 3, ai: 5 },
});

const spells = { ...cleric1, ...cleric2, ...cleric3, ...mage1, ...mage2, ...mage3 };
export type SpellId = keyof typeof spells;
export const SPELLS: Readonly<Record<SpellId, SpellDef>> = spells;
export const SPELL_IDS = Object.keys(spells) as SpellId[];

/** The spells of a class and level, in the order the game lists them. */
export function spellsOf(cls: SpellClass, level: number): SpellDef[] {
  return SPELL_IDS.map((id) => SPELLS[id]).filter((s) => s.cls === cls && s.level === level);
}

/** Spells a cleric holds per spell level (1 to 3), by cleric level. [FAQ 7.7.1] */
const CLERIC_SLOTS: readonly (readonly number[])[] = [
  [0, 0, 0],
  [1, 0, 0],
  [2, 0, 0],
  [2, 1, 0],
  [3, 2, 0],
  [3, 3, 1],
  [3, 3, 2],
];

/** Spells a magic-user holds per spell level, by magic-user level. [FAQ 7.7.3] */
const MAGE_SLOTS: readonly (readonly number[])[] = [
  [0, 0, 0],
  [1, 0, 0],
  [2, 0, 0],
  [2, 1, 0],
  [3, 2, 0],
  [4, 2, 1],
  [4, 2, 2],
];

function classLevel(ch: Character, id: ClassId): number {
  const at = ch.classes.indexOf(id);
  return at < 0 ? 0 : (ch.levels[at] ?? 0);
}

/** The level a character casts a class's spells at; 0 if it cannot. */
export function casterLevel(ch: Character, cls: SpellClass): number {
  return classLevel(ch, cls);
}

/**
 * How many spells of each spell level (1 to 3) a character can hold for a
 * class. A cleric with wisdom 13 gains a first-level spell, another at 14,
 * a second-level one at 15 and 16 and a third-level one at 17, each only if
 * spells of that level can be cast at all. [FAQ 7.5.3]
 */
export function spellSlots(ch: Character, cls: SpellClass): number[] {
  const level = Math.min(6, casterLevel(ch, cls));
  const base = [...(cls === "cleric" ? CLERIC_SLOTS : MAGE_SLOTS)[level]!];
  if (cls === "cleric") {
    const wis = ch.abilities.wis;
    const bonus = [(wis >= 13 ? 1 : 0) + (wis >= 14 ? 1 : 0), (wis >= 15 ? 1 : 0) + (wis >= 16 ? 1 : 0), wis >= 17 ? 1 : 0];
    for (let i = 0; i < 3; i++) if (base[i]! > 0) base[i] = base[i]! + bonus[i]!;
  }
  return base;
}

/** The spells a new magic-user has in its book. [FAQ 7.7.3] */
export const STARTING_BOOK: readonly SpellId[] = ["m-detect-magic", "m-read-magic", "m-shield", "m-sleep"];

/**
 * The spells a character may memorise: a cleric knows every spell of the
 * levels it can cast; a magic-user knows what is in its book. [FAQ 7.7.1]
 */
export function knownSpells(ch: Character): SpellDef[] {
  const out: SpellDef[] = [];
  const cleric = spellSlots(ch, "cleric");
  for (const id of SPELL_IDS) {
    const s = SPELLS[id];
    if (s.cls === "cleric" && cleric[s.level - 1]! > 0) out.push(s);
  }
  if (casterLevel(ch, "magic-user") > 0) {
    for (const id of ch.book ?? STARTING_BOOK) if (SPELLS[id]) out.push(SPELLS[id]);
  }
  return out;
}

/** True if the character is able to cast the spell as it stands: a single-class magic-user cannot in armour. [FAQ 7.7.3] */
export function canCast(ch: Character, spell: SpellDef): boolean {
  if (casterLevel(ch, spell.cls) <= 0) return false;
  if (spell.cls === "magic-user" && ch.classes.length === 1 && ch.gear?.armour) return false;
  return true;
}

/** Squares a spell reaches for a caster. */
export function spellRange(spell: SpellDef, level: number): number {
  return spell.range(Math.max(1, level));
}

/**
 * Initiative segments a spell takes to go off: a third of the tabletop
 * casting time, rounded down. [FAQ 8.1]
 */
export function castingDelay(spell: SpellDef): number {
  return Math.floor(spell.castingTime / 3);
}
