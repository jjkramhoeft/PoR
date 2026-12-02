import { dexterityReaction, strengthBonus } from "../rules/abilities";
import {
  type Character,
  armourClassRear,
  damageBonus,
  effectiveStrength,
  levelIn,
  movement,
  thac0,
  usesShield,
  weaponOf,
} from "../rules/character";
import { classThac0 as thac0At } from "../rules/levels";
import { dexterityArmour } from "../rules/abilities";
import type { Dice } from "../rules/dice";
import { ARMOURS, MISSILES, type MissileDef } from "../rules/items";
import { type Moral, type MonsterDef, isPerson } from "../rules/monsters";
import { type SaveKind, SAVE_KINDS, type Saves, characterSaves, charmResistance, raceSaveBonus } from "../rules/saves";
import { SPELLS, type SpellDef, type SpellId, canCast, casterLevel } from "../rules/spells";
import type { UndeadKind } from "../rules/turning";
import type { Dir8, Point } from "./battlefield";

export type Side = "party" | "monsters";

/**
 * Where a combatant stands in the fight. Only `active` ones are on the map;
 * the others have left it and cannot be attacked.
 */
export type CombatantState = "active" | "unconscious" | "dying" | "dead" | "fled" | "surrendered";

/** Who gives a combatant its orders. */
export type Control = "player" | "computer";

/**
 * Magic at work on a combatant: what it is, how many rounds are left, the
 * level it was cast at and a number some kinds carry (images left, the
 * strength Enlarge gives).
 */
export interface Effect {
  kind: string;
  rounds: number;
  level: number;
  n?: number;
}

/** A spell that has been begun and goes off when the caster's turn comes round again. */
export interface Casting {
  spell: SpellDef;
  /** The square aimed at, for spells that are aimed at a place. */
  at?: Point;
  /** The creatures picked, for spells that are aimed at creatures. */
  targets?: Combatant[];
}

/**
 * One figure in a fight: a party member or a monster, with the numbers the
 * combat rules need worked out once at the start.
 */
export interface Combatant {
  readonly id: number;
  readonly name: string;
  /** The side it fights for now; a charm changes it. */
  side: Side;
  /** The side it started on. */
  readonly home: Side;
  readonly character?: Character;
  readonly monster?: MonsterDef;
  control: Control;

  x: number;
  y: number;
  facing: Dir8;
  hp: number;
  readonly hpMax: number;
  state: CombatantState;
  /** Set by hand in tests; sleep, hold and nausea make a combatant helpless through its effects. */
  helpless: boolean;

  /** THAC0 with the hand weapon. */
  readonly thac0: number;
  /** Armour class from armour and shield, before dexterity. */
  readonly acBase: number;
  /** What dexterity adds to the armour class (negative is better). */
  readonly dexAc: number;
  /** Armour class as the panel shows it. */
  readonly ac: number;
  /** Armour class against a blow from behind. */
  readonly acRear: number;
  damage: Dice;
  damageLarge: Dice;
  readonly damageBonus: number;
  /** True if the hand weapon bashes rather than cuts. */
  blunt: boolean;
  /** Attacks in a round, times two. */
  readonly halfAttacks: number;
  /** Squares moved in a round, before haste and slow. */
  readonly movement: number;
  /** Added to the initiative roll. */
  readonly reaction: number;
  readonly large: boolean;
  readonly hitDice: number;
  readonly fighterLevel: number;
  readonly thiefLevel: number;
  readonly clericLevel: number;
  /** The level spells are cast at, by class. */
  readonly casterLevels: { cleric: number; "magic-user": number };
  /** True for a thief whose weapon and armour allow a backstab. */
  readonly canBackstab: boolean;
  /** Experience for defeating it. */
  readonly exp: number;
  /** Name of the readied weapon; empty for bare hands. */
  weapon: string;

  /** What it shoots or throws. */
  readonly missile?: MissileDef;
  ammo: number;
  /** THAC0 with the missile weapon, before the range is counted. */
  readonly missileThac0: number;

  readonly saves: Saves;
  /** What its race adds to each kind of saving throw. */
  readonly saveBonus: readonly number[];
  /** Chance in a hundred that sleep and charm do nothing to it. */
  readonly charmResistance: number;
  readonly int: number;
  readonly moral: Moral;
  /** True for what Hold Person and Charm Person take hold of. */
  readonly person: boolean;
  readonly undead?: UndeadKind;
  /** Strength, for what Enlarge adds. */
  readonly str: number;
  readonly strPercent: number;

  /** Spells in memory; one entry per casting. */
  spells: SpellId[];
  effects: Effect[];
  casting?: Casting;

  /** This round's initiative; 0 once its actions for the round are over. */
  initiative: number;
  /** Movement left this round, in half squares. */
  moveLeft: number;
  attacksLeft: number;
  /** Missiles left to loose this round. */
  shotsLeft: number;
  guarding: boolean;
  /** True once it has tried to turn undead in this fight. */
  hasTurned: boolean;
  /** Running for the edge: turned by a cleric, or its side's morale broke. */
  fleeing: boolean;
  /** Blinked out since it last acted: nothing can be aimed at it. */
  blinkedOut: boolean;
  /** True if it went down while fighting for the party's side, which is worth nothing. */
  downAsAlly: boolean;
  /** Ids of the different enemies that have attacked it this round, in order. */
  attackersThisRound: number[];
  /** Ids of the different enemies that have attacked it since it last acted. */
  attackersSinceActed: number[];
}

type Figures = Omit<
  Combatant,
  | "id"
  | "x"
  | "y"
  | "facing"
  | "state"
  | "helpless"
  | "initiative"
  | "moveLeft"
  | "attacksLeft"
  | "shotsLeft"
  | "guarding"
  | "hasTurned"
  | "fleeing"
  | "blinkedOut"
  | "downAsAlly"
  | "attackersThisRound"
  | "attackersSinceActed"
  | "casting"
  | "home"
>;

function combatant(id: number, f: Figures): Combatant {
  return {
    id,
    ...f,
    home: f.side,
    x: 0,
    y: 0,
    facing: 0,
    state: "active",
    helpless: false,
    initiative: 0,
    moveLeft: 0,
    attacksLeft: 0,
    shotsLeft: 0,
    guarding: false,
    hasTurned: false,
    fleeing: false,
    blinkedOut: false,
    downAsAlly: false,
    attackersThisRound: [],
    attackersSinceActed: [],
  };
}

function moralOf(alignment: string): Moral {
  if (alignment.endsWith("good")) return "good";
  if (alignment.endsWith("evil")) return "evil";
  return "neutral";
}

/** A party member as it enters a fight. Only characters who are OK take part. */
export function fromCharacter(id: number, ch: Character): Combatant {
  const weapon = weaponOf(ch);
  const fighter = levelIn(ch, "fighter");
  const thief = levelIn(ch, "thief");
  const armour = ch.gear?.armour;
  const missile = ch.gear?.missile ? MISSILES[ch.gear.missile] : undefined;
  const dexAc = dexterityArmour(ch.abilities.dex);
  const acBase = 10 - (armour ? ARMOURS[armour].ac : 0) - (usesShield(ch) ? 1 : 0);
  // An elf is one better with a short or long sword and with any bow. [FAQ 7.6]
  const elf = ch.race === "elf";
  const elfBlade = elf && (ch.gear?.weapon === "short-sword" || ch.gear?.weapon === "long-sword");
  const elfBow = elf && (ch.gear?.missile ?? "").endsWith("bow");
  const classThac0 = Math.min(...ch.classes.map((c, i) => thac0At(c, ch.levels[i] ?? 1)));
  return combatant(id, {
    name: ch.name,
    side: "party",
    character: ch,
    // Hirelings are the computer's to play. [FAQ 4.2]
    control: ch.npc ? "computer" : "player",
    hp: ch.hp,
    hpMax: ch.hpMax,
    thac0: thac0(ch) - (elfBlade ? 1 : 0),
    acBase,
    dexAc,
    ac: acBase + dexAc,
    acRear: armourClassRear(ch),
    damage: weapon.damage,
    damageLarge: weapon.damageLarge,
    damageBonus: damageBonus(ch),
    blunt: weapon.blunt === true || weapon.name === "",
    // A fighter of level 7 or more gets two attacks every other round. [FAQ 7.7.2]
    halfAttacks: fighter >= 7 ? 3 : 2,
    movement: movement(ch),
    reaction: dexterityReaction(ch.abilities.dex),
    large: false,
    hitDice: Math.max(...ch.levels),
    fighterLevel: fighter,
    thiefLevel: thief,
    clericLevel: levelIn(ch, "cleric"),
    casterLevels: { cleric: casterLevel(ch, "cleric"), "magic-user": casterLevel(ch, "magic-user") },
    canBackstab: thief > 0 && weapon.backstab === true && (!armour || ARMOURS[armour].light === true),
    exp: 0,
    weapon: weapon.name,
    missile,
    ammo: missile ? (ch.gear?.ammo ?? 0) : 0,
    // Dexterity helps with launchers and javelins, strength with neither. [FAQ 7.8.1]
    missileThac0: classThac0 - (missile?.aimed ? dexterityReaction(ch.abilities.dex) : 0) - (elfBow ? 1 : 0),
    saves: characterSaves(ch),
    saveBonus: SAVE_KINDS.map((k) => raceSaveBonus(ch, k)),
    charmResistance: charmResistance(ch),
    int: ch.abilities.int,
    moral: moralOf(ch.alignment),
    person: true,
    // Strength as it stands, so magic already at work is not counted twice.
    str: effectiveStrength(ch).str,
    strPercent: effectiveStrength(ch).percent,
    spells: (ch.memorised ?? []).filter((id) => SPELLS[id] && canCast(ch, SPELLS[id])),
    effects: (ch.effects ?? []).map((e) => ({ kind: e.kind, rounds: e.minutes, level: e.level, n: e.n })),
  });
}

export function fromMonster(id: number, def: MonsterDef): Combatant {
  const missile = def.missile ? MISSILES[def.missile] : undefined;
  const level = def.casterLevel ?? 0;
  const cleric = (def.spells ?? []).some((s) => SPELLS[s].cls === "cleric");
  const mage = (def.spells ?? []).some((s) => SPELLS[s].cls === "magic-user");
  return combatant(id, {
    name: def.name,
    side: "monsters",
    monster: def,
    control: "computer",
    hp: def.hp,
    hpMax: def.hp,
    thac0: def.thac0,
    acBase: def.ac,
    dexAc: 0,
    ac: def.ac,
    acRear: def.acRear,
    damage: def.damage,
    damageLarge: def.damage,
    damageBonus: 0,
    blunt: true,
    halfAttacks: def.attacks * 2,
    movement: def.movement,
    reaction: dexterityReaction(def.dex),
    large: def.large,
    hitDice: def.hitDice,
    fighterLevel: 0,
    thiefLevel: 0,
    clericLevel: cleric ? level : 0,
    casterLevels: { cleric: cleric ? level : 0, "magic-user": mage ? level : 0 },
    canBackstab: false,
    exp: def.exp,
    weapon: def.weapon ?? "",
    missile,
    ammo: missile ? (def.ammo ?? 0) : 0,
    missileThac0: def.thac0,
    saves: def.saves,
    saveBonus: [0, 0, 0, 0, 0],
    charmResistance: 0,
    int: def.int,
    moral: def.moral,
    person: isPerson(def) && !def.large,
    undead: def.undead,
    str: 10,
    strPercent: 0,
    spells: [...(def.spells ?? [])],
    effects: [],
  });
}

// ------------------------------------------------------------------ effects

export function effect(c: Combatant, kind: string): Effect | undefined {
  return c.effects.find((e) => e.kind === kind);
}

export function has(c: Combatant, kind: string): boolean {
  return c.effects.some((e) => e.kind === kind);
}

export function removeEffect(c: Combatant, kind: string): boolean {
  const before = c.effects.length;
  c.effects = c.effects.filter((e) => e.kind !== kind);
  return c.effects.length < before;
}

/** The kinds of magic that leave a combatant unable to act or defend itself. */
export const HELPLESS_KINDS = ["asleep", "held", "nauseous"] as const;

/** Asleep, held or choking: any blow lands and fells it. [FAQ 7.2] */
export function isHelpless(c: Combatant): boolean {
  return c.helpless || HELPLESS_KINDS.some((k) => has(c, k));
}

/** Squares moved in a round: doubled by haste, halved by slow. [FAQ 8.3.3] */
export function movementOf(c: Combatant): number {
  if (has(c, "haste")) return c.movement * 2;
  if (has(c, "slow")) return Math.floor(c.movement / 2);
  return c.movement;
}

/** The level a combatant casts a spell at. */
export function levelFor(c: Combatant, spell: SpellDef): number {
  return Math.max(1, c.casterLevels[spell.cls]);
}

/** What strength adds to hitting and damage under Enlarge, over what it adds anyway. */
export function enlargeBonus(c: Combatant): { hit: number; damage: number } {
  const e = effect(c, "enlarge");
  if (!e) return { hit: 0, damage: 0 };
  const own = strengthBonus(c.str, c.strPercent);
  // The strength is carried as score times 1000 plus the percentage: 18(51) is 18051.
  const n = e.n ?? 18000;
  const grown = strengthBonus(Math.floor(n / 1000), n % 1000);
  return { hit: Math.max(0, grown.hit - own.hit), damage: Math.max(0, grown.damage - own.damage) };
}

/** Added to a saving throw roll by magic at work on the one saving. [FAQ 7.9.3] */
export function saveModifier(c: Combatant, kind: SaveKind, fire = false): number {
  let mod = c.saveBonus[SAVE_KINDS.indexOf(kind)] ?? 0;
  if (has(c, "shield")) mod += 1;
  if (has(c, "prayer")) mod += 1;
  if (has(c, "unprayer")) mod -= 1;
  if (has(c, "bestow-curse")) mod -= 4;
  if (has(c, "blind")) mod -= 4;
  if (fire && has(c, "resist-fire")) mod += 3;
  return mod;
}

export function saveBase(c: Combatant, kind: SaveKind): number {
  return c.saves[SAVE_KINDS.indexOf(kind)]!;
}
